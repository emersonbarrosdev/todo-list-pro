import { generateKeyPairSync, sign } from 'node:crypto';
import { describe, it, expect, beforeEach } from 'vitest';
import worker, { authenticateRequest, Env } from './index';

function base64UrlEncode(str: string): string {
  const base64 = Buffer.from(str).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
const issuer = 'https://fixture.example.invalid';
const azp = 'http://localhost:8787';
const trust = { CLERK_JWT_KEY: keys.publicKey.export({type:'spki',format:'pem'}).toString(), CLERK_JWT_KID:'fixture-key', CLERK_ISSUER:issuer, CLERK_AUTHORIZED_PARTIES:azp };
function signedToken(sub: string, overrides: Record<string, unknown> = {}, headerOverrides: Record<string, unknown> = {}, signingKey = keys.privateKey) {
  const now = Math.floor(Date.now()/1000);
  const header = base64UrlEncode(JSON.stringify({alg:'RS256',typ:'JWT',kid:'fixture-key',...headerOverrides}));
  const payload = base64UrlEncode(JSON.stringify({sub,sid:'sess_fixture',iss:issuer,azp,iat:now-1,nbf:now-1,exp:now+120,fva:[0,-1],...overrides}));
  const data = header+'.'+payload;
  return data+'.'+sign('RSA-SHA256',Buffer.from(data),signingKey).toString('base64url');
}

describe('Worker Security & Cryptographic JWT Validation', () => {
  let mockDbStorage: {
    projects: any[];
    tasks: any[];
    profiles: any[];
  };

  const createMockDb = () => {
    mockDbStorage = {
      projects: [],
      tasks: [],
      profiles: [],
    };

    return {
      prepare: (query: string) => {
        let boundArgs: any[] = [];
        return {
          bind: (...args: any[]) => {
            boundArgs = args;
            return {
              first: async <T>() => {
                if (query.includes('FROM profiles WHERE clerk_user_id = ?')) {
                  return (mockDbStorage.profiles.find((p) => p.clerk_user_id === boundArgs[0]) || null) as T;
                }
                if (query.includes('FROM projects WHERE id = ? AND user_id = ?')) {
                  return (mockDbStorage.projects.find((p) => p.id === boundArgs[0] && p.user_id === boundArgs[1]) || null) as T;
                }
                if (query.includes('FROM projects WHERE user_id = ? AND archived = 0')) {
                  return (mockDbStorage.projects.find((p) => p.user_id === boundArgs[0] && !p.archived) || null) as T;
                }
                if (query.includes('FROM tasks WHERE id = ? AND user_id = ?')) {
                  const task = mockDbStorage.tasks.find((t) => t.id === boundArgs[0] && t.user_id === boundArgs[1]);
                  return (task || null) as T;
                }
                return null as T;
              },
              all: async <T>() => {
                if (query.includes('FROM projects WHERE user_id = ?')) {
                  const includeArchived = !query.includes('AND archived = 0');
                  const list = mockDbStorage.projects.filter(
                    (p) => p.user_id === boundArgs[0] && (includeArchived ? true : !p.archived)
                  );
                  return { results: list as T[] };
                }
                if (query.includes('FROM tasks')) {
                  let list = mockDbStorage.tasks.filter((t) => t.user_id === boundArgs[0]);
                  if (boundArgs.length > 1 && boundArgs[1]) {
                    list = list.filter((t) => t.project_id === boundArgs[1]);
                  }
                  return { results: list as T[] };
                }
                return { results: [] as T[] };
              },
              run: async () => {
                if (query.includes('INSERT INTO projects')) {
                  mockDbStorage.projects.push({
                    id: boundArgs[0],
                    user_id: boundArgs[1],
                    name: boundArgs[2],
                    description: boundArgs[3],
                    archived: boundArgs[4],
                    created_at: boundArgs[5],
                    updated_at: boundArgs[6],
                  });
                }
                if (query.includes('INSERT INTO tasks')) {
                  mockDbStorage.tasks.push({
                    id: boundArgs[0],
                    project: boundArgs[2],
                    user_id: boundArgs[1],
                    title: boundArgs[3],
                    description: boundArgs[4],
                    status: boundArgs[5],
                    priority: boundArgs[6],
                    due_at: boundArgs[7],
                    qa_checklist: boundArgs[8],
                    qa_result: boundArgs[9],
                    qa_notes: boundArgs[10],
                    images: boundArgs[11],
                    completed_at: boundArgs[12],
                    created_at: boundArgs[13],
                    updated_at: boundArgs[14],
                  });
                }
                if (query.includes('DELETE FROM tasks WHERE id = ? AND user_id = ?')) {
                  mockDbStorage.tasks = mockDbStorage.tasks.filter(
                    (t) => !(t.id === boundArgs[0] && t.user_id === boundArgs[1])
                  );
                }
                return { success: true };
              },
            };
          },
        };
      },
    };
  };

  const dummyEnv: Env = {
    ASSETS: { fetch: async () => new Response('Asset') },
    DB: createMockDb() as any,
    ...trust,
    M01_ACCOUNT_LIMIT: {limit:async()=>({success:true})},
    M01_ENTITLEMENTS_JSON: JSON.stringify({user_a:{state:'beta',betaAuthorized:true},user_b:{state:'beta',betaAuthorized:true}}),
    M01_CAPACITY_APPROVED:'true',
  };

  beforeEach(() => {
    dummyEnv.DB = createMockDb() as any;
  });

  it('should reject request with 401 when no token is provided', async () => {
    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {
      method: 'GET',
    });

    const res = await worker.fetch(req, dummyEnv);
    expect(res.status).toBe(401);
    const data = (await res.json()) as any;
    expect(data.error).toContain('Não autorizado');
  });

  it('should STRICTLY reject mock_token_ in production with 401', async () => {
    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {
      method: 'GET',
      headers: {
        Authorization: 'Bearer mock_token_attacker',
      },
    });

    const res = await worker.fetch(req, dummyEnv);
    expect(res.status).toBe(401);
    const data = (await res.json()) as any;
    expect(data.error).toContain('Não autorizado');
  });

  it('should reject request with 401 when token is malformed', async () => {
    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {
      method: 'GET',
      headers: {
        Authorization: 'Bearer not-a-jwt-token',
      },
    });

    const res = await worker.fetch(req, dummyEnv);
    expect(res.status).toBe(401);
  });

  it('should reject request with 401 when token has expired', async () => {
    const pastExp = Math.floor(Date.now() / 1000) - 3600; // 1 hour in the past
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64UrlEncode(
      JSON.stringify({ sub: 'user_valid', exp: pastExp, iss: 'https://clerk.accounts.dev' })
    );
    const fakeSig = base64UrlEncode('fake_signature_bytes');

    const expiredJwt = `${header}.${payload}.${fakeSig}`;

    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/profile', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${expiredJwt}`,
      },
    });

    const res = await worker.fetch(req, dummyEnv);
    expect(res.status).toBe(401);
  });

  it('should reject request with 401 when token has valid sub and future exp but forged/fake signature', async () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64UrlEncode(
      JSON.stringify({
        sub: 'user_target_victim',
        exp: futureExp,
        iss: 'https://expert-wombat-5938.clerk.accounts.dev',
      })
    );
    const forgedSig = base64UrlEncode('forged_unauthorized_signature');
    const forgedJwt = `${header}.${payload}.${forgedSig}`;

    const reqTasks = new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${forgedJwt}`,
      },
    });

    const resTasks = await worker.fetch(reqTasks, dummyEnv);
    expect(resTasks.status).toBe(401);
  });

  it('should reject request with 401 when token payload has been tampered with', async () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const tamperedPayload = base64UrlEncode(JSON.stringify({ sub: 'admin', exp: futureExp }));
    const randomSig = base64UrlEncode('random_signature');
    const tamperedJwt = `${header}.${tamperedPayload}.${randomSig}`;

    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {
      headers: {
        Authorization: `Bearer ${tamperedJwt}`,
      },
    });

    const res = await worker.fetch(req, dummyEnv);
    expect(res.status).toBe(401);
  });

  it('should enforce user isolation: User B cannot access or modify User A task or project', async () => {
    const devEnv: Env = {
      ...dummyEnv,
      ENVIRONMENT: 'test',

    };

    // User A creates a project and task
    const createProjReq = new Request('http://localhost:8787/api/projects', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer '+signedToken('user_a'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Projeto Secreto A' }),
    });
    const projRes = await worker.fetch(createProjReq, devEnv);
    expect(projRes.status).toBe(201);
    const projData = (await projRes.json()) as any;
    const projAId = projData.id;

    const createTaskReq = new Request('http://localhost:8787/api/tasks', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer '+signedToken('user_a'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project_id: projAId,
        title: 'Tarefa confidencial de A',
        status: 'backlog',
      }),
    });
    const taskRes = await worker.fetch(createTaskReq, devEnv);
    expect(taskRes.status).toBe(201);
    const taskData = (await taskRes.json()) as any;
    const taskAId = taskData.id;

    const owner = await worker.fetch(new Request('http://localhost:8787/api/tasks/'+taskAId,{headers:{Authorization:'Bearer '+signedToken('user_a')}}),devEnv);
    expect(owner.status).toBe(200);
    // User B tries to read User A's task directly
    const accessReq = new Request(`http://localhost:8787/api/tasks/${taskAId}`, {
      method: 'GET',
      headers: {
        Authorization: 'Bearer '+signedToken('user_b'),
      },
    });
    const accessRes = await worker.fetch(accessReq, devEnv);
    expect(accessRes.status).toBe(404);

    // User B tries to modify User A's task
    const updateReq = new Request(`http://localhost:8787/api/tasks/${taskAId}`, {
      method: 'PUT',
      headers: {
        Authorization: 'Bearer '+signedToken('user_b'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'Hacked by B' }),
    });
    const updateRes = await worker.fetch(updateReq, devEnv);
    expect(updateRes.status).toBe(404);

    // User B tries to read User A's project
    const projAccessReq = new Request(`http://localhost:8787/api/projects/${projAId}`, {
      method: 'GET',
      headers: {
        Authorization: 'Bearer '+signedToken('user_b'),
      },
    });
    const projAccessRes = await worker.fetch(projAccessReq, devEnv);
    expect(projAccessRes.status).toBe(404);
  });

  it('accepts signed session and rejects signed invalid claims and wrong key id', async () => {
    const check = (token:string,env:Env=dummyEnv) => authenticateRequest(new Request('http://localhost:8787/api/tasks',{headers:{Authorization:'Bearer '+token}}),env);
    expect(await check(signedToken('user_a'))).toMatchObject({userId:'user_a'});
    const now = Math.floor(Date.now()/1000);
    for(const claims of [{iss:'https://wrong.example.invalid'},{azp:'https://wrong.example.invalid'},{azp:null},{exp:now-1},{nbf:now+100},{iat:now+100},{sid:null},{sub:''}]) {
      expect(await check(signedToken('user_a',claims))).toBeNull();
    }
    expect(await check(signedToken('user_a',{}, {kid:'wrong'}))).toBeNull();
    expect(await check(signedToken('user_a'),{...dummyEnv,CLERK_JWT_KEY:undefined})).toBeNull();
    expect(await check('mock_token_user_a')).toBeNull();
    expect(await check(signedToken('user_a'),{...dummyEnv,CLERK_AUDIENCE:'expected'})).toBeNull();
  });

  it('rejects malformed and mass-assignment payloads at all five write routes', async () => {
    for (const [method,path] of [['PUT','profile'],['POST','tasks'],['PUT','tasks/fixture'],['POST','projects'],['PATCH','projects/fixture']]) {
      for (const body of ['{','null','[]',JSON.stringify({user_id:'another'}),JSON.stringify({title:42,name:42,display_name:42})]) {
        const res=await worker.fetch(new Request('http://localhost:8787/api/'+path,{method,headers:{Authorization:'Bearer '+signedToken('user_a'),'Content-Type':'application/json'},body}),dummyEnv);
        expect(res.status).toBe(400);
        expect(await res.json()).toMatchObject({code:'INVALID_PAYLOAD'});
      }
    }
  });

  it('enforces server-only admission, denies unknown growth and preserves expired reads', async()=>{
    const req=(path:string,method='GET',sub='user_a',body?:string)=>new Request('http://localhost:8787/api/'+path,{method,headers:{Authorization:'Bearer '+signedToken(sub,{capacityApproved:true,state:'active'})},...(body?{body}:{})});
    const absent={...dummyEnv,M01_ENTITLEMENTS_JSON:undefined};
    expect((await worker.fetch(req('tasks','POST','user_a','{"title":"test"}'),absent)).status).toBe(403);
    expect((await worker.fetch(req('tasks','GET','unknown'),dummyEnv)).status).toBe(403);
    const expired={...dummyEnv,M01_ENTITLEMENTS_JSON:JSON.stringify({user_a:{state:'expired'}})};
    expect((await worker.fetch(req('tasks'),expired)).status).toBe(200);
    expect((await worker.fetch(req('tasks','POST','user_a','{"title":"test"}'),expired)).status).toBe(403);
    const noCapacity={...dummyEnv,M01_CAPACITY_APPROVED:undefined};
    expect((await worker.fetch(req('tasks','POST','user_a','{"title":"test"}'),noCapacity)).status).toBe(403);
    const me=await worker.fetch(req('v1/me'),expired);
    expect(await me.json()).toMatchObject({userId:'user_a',entitlement:{read:true,export:true,growth:false,salesEnabled:false}});
  });

  it('supports overlapping trusted key rotation and denies retired or malformed trust', async()=>{
    const next=generateKeyPairSync('rsa',{modulusLength:2048});
    const pem=next.publicKey.export({type:'spki',format:'pem'}).toString();
    const oldToken=signedToken('user_a');
    const nextToken=signedToken('user_a',{}, {kid:'next-key'},next.privateKey);
    const check=(token:string,env:Env)=>authenticateRequest(new Request('http://localhost:8787/api/tasks',{headers:{Authorization:'Bearer '+token}}),env);
    const overlap={...dummyEnv,CLERK_JWT_KEYS_JSON:JSON.stringify({'fixture-key':trust.CLERK_JWT_KEY,'next-key':pem})};
    expect(await check(oldToken,overlap)).toMatchObject({userId:'user_a'});
    expect(await check(nextToken,overlap)).toMatchObject({userId:'user_a'});
    const retired={...overlap,CLERK_JWT_KEYS_JSON:JSON.stringify({'next-key':pem})};
    expect(await check(oldToken,retired)).toBeNull();
    expect(await check(nextToken,retired)).toMatchObject({userId:'user_a'});
    expect(await check(oldToken,{...overlap,CLERK_JWT_KEYS_JSON:'{'})).toBeNull();
    expect(await check(oldToken,{...overlap,CLERK_JWT_KEYS_JSON:'{}'})).toBeNull();
    expect(await check(signedToken('user_a',{}, {kid:'next-key'}),overlap)).toBeNull();
  });

  it('enforces account limiter and verified recent factor before database operations',async()=>{
    const req=(method='GET',claims:Record<string,unknown>={})=>new Request('http://localhost:8787/api/tasks/fixture',{method,headers:{Authorization:'Bearer '+signedToken('user_a',claims)}});
    let observed='';
    const limited={...dummyEnv,M01_ACCOUNT_LIMIT:{limit:async({key}:{key:string})=>{observed=key;return {success:false};}}};
    expect((await worker.fetch(req(),limited)).status).toBe(429);
    expect(observed).toBe('user_a');
    expect((await worker.fetch(req(),{...dummyEnv,M01_ACCOUNT_LIMIT:undefined})).status).toBe(503);
    expect((await worker.fetch(req(),{...dummyEnv,M01_ACCOUNT_LIMIT:{limit:async()=>{throw Error('private');}}})).status).toBe(503);
    for(const fva of [undefined,null,[-1,-1],[10,-1],['0',-1],[0]]){
      const response=await worker.fetch(req('DELETE',{fva}),dummyEnv);
      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({code:'REAUTH_REQUIRED'});
    }
    mockDbStorage.tasks.push({id:'fixture',user_id:'user_a'});
    expect((await worker.fetch(req('DELETE',{fva:[0,-1]}),dummyEnv)).status).toBe(200);
  });

  it('keeps profile reads free of DDL and writes for expired accounts',async()=>{
    const queries:string[]=[];
    const db={prepare:(sql:string)=>{queries.push(sql);return {bind:()=>({first:async()=>null})};}};
    const env={...dummyEnv,DB:db as any,M01_ENTITLEMENTS_JSON:JSON.stringify({user_a:{state:'expired'}})};
    const res=await worker.fetch(new Request('http://localhost:8787/api/profile',{headers:{Authorization:'Bearer '+signedToken('user_a')}}),env);
    expect(res.status).toBe(200);
    expect(queries).toHaveLength(1);
    expect(queries[0]).toMatch(/^SELECT/);
  });
  it('denies new images while preserving existing legacy values',async()=>{
    const req=(path:string,method:string,body:unknown)=>new Request('http://localhost:8787/api/'+path,{method,headers:{Authorization:'Bearer '+signedToken('user_a')},body:JSON.stringify(body)});
    expect((await worker.fetch(req('tasks','POST',{title:'Task',images:['new']}),dummyEnv)).status).toBe(403);
    mockDbStorage.tasks.push({id:'legacy',user_id:'user_a',title:'Task',images:'["old"]',qa_checklist:'[]',status:'backlog'});
    expect((await worker.fetch(req('tasks/legacy','PUT',{images:['old','new']}),dummyEnv)).status).toBe(403);
    expect((await worker.fetch(req('tasks/legacy','PUT',{images:['old','old']}),dummyEnv)).status).toBe(403);
    expect((await worker.fetch(req('tasks/legacy','PUT',{images:['old']}),dummyEnv)).status).toBe(200);
  });
  it('never acknowledges rejected or unsuccessful writes',async()=>{
    for(const run of [async()=>({success:false}),async()=>{throw Error('private SQL details');}]){
      const env={...dummyEnv,DB:{prepare:()=>({bind:()=>({run,first:async()=>null})})} as any};
      for(const [path,method,body] of [['projects','POST',{name:'Project'}],['profile','PUT',{display_name:'Name'}],['tasks','POST',{title:'Task'}]] as const){
        const response=await worker.fetch(new Request('http://localhost:8787/api/'+path,{method,headers:{Authorization:'Bearer '+signedToken('user_a')},body:JSON.stringify(body)}),env);
        expect(response.status).toBe(500);
        expect(await response.json()).toEqual({error:'Erro interno ao processar a requisição.',code:'INTERNAL_ERROR'});
      }
    }
  });

  it('does not acknowledge cross-owner deletion and preserves the owned task',async()=>{
    mockDbStorage.tasks.push({id:'owned',user_id:'user_a'});
    const req=(sub:string)=>new Request('http://localhost:8787/api/tasks/owned',{method:'DELETE',headers:{Authorization:'Bearer '+signedToken(sub)}});
    expect((await worker.fetch(req('user_b'),dummyEnv)).status).toBe(404);
    expect(mockDbStorage.tasks).toHaveLength(1);
    expect((await worker.fetch(req('user_a'),dummyEnv)).status).toBe(200);
    expect(mockDbStorage.tasks).toHaveLength(0);
  });

  it('should return CORS headers without wildcard in production', async () => {
    const req = new Request('https://todo-pro.botanstudio.workers.dev/api/health', {
      headers: { Origin: 'https://todo-pro.botanstudio.workers.dev' },
    });
    const res = await worker.fetch(req, dummyEnv);
    const allowOrigin = res.headers.get('Access-Control-Allow-Origin');
    expect(allowOrigin).toBe('https://todo-pro.botanstudio.workers.dev');
    expect(allowOrigin).not.toBe('*');
  });
  // Characterize the unchanged live-compatible contract; new origin remains inactive.
  it('preserves the legacy service identifier and origin for existing clients', async () => {
    const origin = 'https://todo-pro.botanstudio.workers.dev';
    const response = await worker.fetch(new Request(origin + '/api/health', {headers:{Origin:origin}}), dummyEnv);
    expect(response.status).toBe(200);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin);
    expect(await response.json()).toMatchObject({status:'ok',service:'todo-pro'});
  });

  it('does not grant CORS access to the candidate origin before activation', async () => {
    const origin = 'https://nottiva.botanstudio.workers.dev';
    for (const method of ['GET','OPTIONS']) {
      const response = await worker.fetch(new Request('https://todo-pro.botanstudio.workers.dev/api/health', {method,headers:{Origin:origin}}), dummyEnv);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe('https://todo-pro.botanstudio.workers.dev');
      expect(response.headers.get('Access-Control-Allow-Origin')).not.toBe(origin);
    }
  });

  it('does not turn CORS into authentication on the existing Worker', async () => {
    const response = await worker.fetch(new Request('https://todo-pro.botanstudio.workers.dev/api/tasks', {headers:{Origin:'https://todo-pro.botanstudio.workers.dev'}}), dummyEnv);
    expect(response.status).toBe(401);
  });
});
