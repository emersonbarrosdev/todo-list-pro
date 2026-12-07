import { resolveEntitlements } from '../packages/domain/market-entitlements.mjs';
import { validPayload, payloadKind } from '../packages/contracts/legacy-payload';
import { verifyToken } from '@clerk/backend';
/**
 * TODO PRO - Cloudflare Worker API & Static Assets Handler
 * Service: todo-pro
 * Database: todo-pro-db (Cloudflare D1)
 *
 * Security & Free-tier Hardening:
 * - Cryptographic RS256 JWT signature verification (Clerk SDK)
 * - Strict rejection of mock tokens in all environments (401 Unauthorized)
 * - Networkless local token verification (0 Clerk backend calls per API request)
 * - Strict CORS allowlist (No wildcard '*' in production)
 * - Existing D1 schema required; no runtime DDL
 * - User isolation enforced across all tasks
 * - Cloudflare Static Assets for SPA routes
 */

export interface D1Result<T = unknown> {
  results?: T[];
  success?: boolean;
  error?: string;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = any>(): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = any>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface ProfileRow {
  id: string;
  clerk_user_id: string;
  display_name: string;
  created_at: string;
  updated_at: string;
}

export interface TaskRow {
  id: string;
  user_id: string;
  project: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  due_at: string | null;
  qa_checklist: string;
  qa_result: string;
  qa_notes: string;
  images: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  DB: D1Database;
  CLERK_SECRET_KEY?: string;
  CLERK_PUBLISHABLE_KEY?: string;
  CLERK_JWT_KEY?: string;
  ENVIRONMENT?: string;
  CLERK_JWT_KID?: string;
  CLERK_JWT_KEYS_JSON?: string;
  CLERK_ISSUER?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
  CLERK_AUDIENCE?: string;
  // Server-only provisional admission configuration; no client input or production activation.
  M01_ENTITLEMENTS_JSON?: string;
  M01_CAPACITY_APPROVED?: string;
  M01_ACCOUNT_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

// Configuration is controlled by the Worker operator. Absence/malformed entries deny growth.
function accountEntitlements(env: Env, userId: string) {
  let account: Record<string, unknown> = {};
  try {
    const records = JSON.parse(env.M01_ENTITLEMENTS_JSON || '{}');
    if (records && typeof records === 'object' && !Array.isArray(records) && Object.hasOwn(records,userId)) {
      const entry = records[userId];
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) account = entry;
    }
  } catch { /* unknown state */ }
  return resolveEntitlements({
    state: account['state'],
    paidUntil: account['paidUntil'],
    betaAuthorized: account['betaAuthorized'] === true,
    legacyAccount: account['legacyAccount'] === true,
    verifiedSession: true,
    capacityApproved: env.M01_CAPACITY_APPROVED === 'true',
  });
}

// Allowed CORS origins: production Worker URL and standard local development origins
const ALLOWED_ORIGINS = [
  'https://todo-pro.botanstudio.workers.dev',
  'http://localhost:4200',
  'http://localhost:8787',
  'http://127.0.0.1:4200',
  'http://127.0.0.1:8787',
];

function getCorsOrigin(request?: Request): string {
  if (!request) return 'https://todo-pro.botanstudio.workers.dev';
  const origin = request.headers.get('Origin');
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    return origin;
  }
  return 'https://todo-pro.botanstudio.workers.dev';
}

function json(data: unknown, status = 200, request?: Request): Response {
  const origin = getCorsOrigin(request);
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

// Trust configuration is explicit; never select a key or issuer from an untrusted token.
export async function authenticateRequest(request: Request, env: Env): Promise<{ userId: string; recentFactor: boolean } | null> {
  const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(request.headers.get('Authorization') || '');
  if (!match || !env.CLERK_ISSUER || !env.CLERK_AUTHORIZED_PARTIES) return null;
  const parties = env.CLERK_AUTHORIZED_PARTIES.split(',').map(s => s.trim()).filter(Boolean);
  if (!parties.length) return null;
  try {
    const header = JSON.parse(atob(match[1].split('.')[0].replace(/-/g, '+').replace(/_/g, '/')));
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid || header.typ !== 'JWT') return null;
    let key: unknown;
    if (env.CLERK_JWT_KEYS_JSON !== undefined) {
      const keys = JSON.parse(env.CLERK_JWT_KEYS_JSON);
      if (!keys || typeof keys !== 'object' || Array.isArray(keys) || !Object.hasOwn(keys, header.kid)) return null;
      key = keys[header.kid];
    } else if (header.kid === env.CLERK_JWT_KID) {
      key = env.CLERK_JWT_KEY;
    }
    if (typeof key !== 'string' || !key.startsWith('-----BEGIN PUBLIC KEY-----')) return null;
    const claims = await verifyToken(match[1], {
      jwtKey: key,
      authorizedParties: parties,
      clockSkewInMs: 0,
      ...(env.CLERK_AUDIENCE ? { audience: env.CLERK_AUDIENCE } : {}),
    });
    if (env.CLERK_AUDIENCE && !(claims.aud === env.CLERK_AUDIENCE || (Array.isArray(claims.aud) && claims.aud.includes(env.CLERK_AUDIENCE)))) return null;
    const now = Math.floor(Date.now()/1000);
    if (claims.iss !== env.CLERK_ISSUER || typeof claims.azp !== 'string' || !parties.includes(claims.azp)) return null;
    if (typeof claims.sub !== 'string' || !claims.sub.trim() || typeof claims.sid !== 'string' || !claims.sid.trim()) return null;
    if (!Number.isSafeInteger(claims.exp) || claims.exp <= now || !Number.isSafeInteger(claims.nbf) || claims.nbf > now || !Number.isSafeInteger(claims.iat) || claims.iat > now) return null;
    const fva: unknown = claims['fva'];
    const recentFactor = Array.isArray(fva) && fva.length === 2 && Number.isSafeInteger(fva[0]) && fva[0] >= 0 && fva[0] * 60 + (now - claims.iat) <= 240;
    return { userId: claims.sub, recentFactor };
  } catch {
    return null;
  }
}

// Runtime must not mutate schema. Existing schema is a deployment prerequisite.
async function checkedWrite(statement: D1PreparedStatement): Promise<void> {
  const result = await statement.run();
  if (result?.success !== true) throw new Error('Persistence failed');
}
function legacyImagesAllowed(existing: unknown, proposed: unknown): boolean {
  if (!Array.isArray(existing) || !Array.isArray(proposed)) return false;
  const remaining = [...existing];
  for (const item of proposed) {
    const index = remaining.indexOf(item);
    if (index < 0) return false;
    remaining.splice(index,1);
  }
  return true;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      const origin = getCorsOrigin(request);
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    // 1. Health check (public)
    if (url.pathname === '/api/health') {
      return json(
        {
          status: 'ok',
          service: 'todo-pro',
          timestamp: new Date().toISOString(),
        },
        200,
        request
      );
    }

    // 2. All /api/* routes require cryptographic authentication
    if (url.pathname.startsWith('/api/')) {
      try {
        const auth = await authenticateRequest(request, env);
        if (!auth) {
          return json(
            { error: 'Não autorizado ou sessão expirada. Faça login novamente.' },
            401,
            request
          );
        }

        const { userId } = auth;
        try {
          if (!env.M01_ACCOUNT_LIMIT) throw new Error('missing binding');
          const limit = await env.M01_ACCOUNT_LIMIT.limit({key: userId});
          if (limit.success === false) return json({error:'Limite de requisições atingido.',code:'RATE_LIMITED'},429,request);
          if (limit.success !== true) throw new Error('invalid limiter response');
        } catch { return json({error:'Proteção temporariamente indisponível.',code:'RATE_LIMIT_UNAVAILABLE'},503,request); }
        if ((request.method === 'DELETE' || (request.method === 'PUT' && url.pathname === '/api/profile')) && !auth.recentFactor) {
          return json({error:'Confirme sua autenticação novamente.',code:'REAUTH_REQUIRED'},403,request);
        }

        const entitlement = accountEntitlements(env,userId);
        if (url.pathname === '/api/v1/me' && request.method === 'GET') {
          return json({userId,entitlement},200,request);
        }
        if (request.method === 'GET' && !entitlement.read) return json({error:'Acesso indisponível.',code:'ENTITLEMENT_REQUIRED'},403,request);
        if (['POST','PUT','PATCH','DELETE'].includes(request.method) && !entitlement.growth) return json({error:'Alteração indisponível.',code:'GROWTH_NOT_AUTHORIZED'},403,request);

        if (!env.DB) {
          return json(
            { error: 'Banco de dados D1 indisponível momentaneamente.' },
            503,
            request
          );
        }

        const kind = payloadKind(request.method, url.pathname.slice(4));
        let validatedBody: any;
        if (kind) {
          try { validatedBody = await request.json(); } catch { return json({error:'Payload inválido.',code:'INVALID_PAYLOAD'},400,request); }
          if (!validPayload(kind,validatedBody)) return json({error:'Payload inválido.',code:'INVALID_PAYLOAD'},400,request);
        }


        // --- Profile Routes: /api/profile ---
        if (url.pathname === '/api/profile') {
          if (request.method === 'GET') {
            const profile = await env.DB.prepare(
              'SELECT * FROM profiles WHERE clerk_user_id = ?'
            )
              .bind(userId)
              .first<ProfileRow>();

            if (!profile) {
              // Virtual default only; persisted profile creation is explicit PUT.
              return json({id:userId,clerk_user_id:userId,display_name:'Usuário'},200,request);
            }

            return json(profile, 200, request);
          }

          if (request.method === 'PUT') {
            const body: any = validatedBody;
            const now = new Date().toISOString();

            const existing = await env.DB.prepare(
              'SELECT * FROM profiles WHERE clerk_user_id = ?'
            )
              .bind(userId)
              .first<ProfileRow>();

            const displayName =
              body.display_name !== undefined
                ? body.display_name
                : existing?.display_name || 'Usuário';


            if (existing) {
              await checkedWrite(env.DB.prepare(
                'UPDATE profiles SET display_name = ?, updated_at = ? WHERE clerk_user_id = ?'
              )
                .bind(displayName, now, userId));
            } else {
              await checkedWrite(env.DB.prepare(
                'INSERT INTO profiles (id, clerk_user_id, display_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
              )
                .bind('prof_' + crypto.randomUUID().slice(0, 12), userId, displayName, now, now));
            }

            return json(
              {
                id: existing?.id || userId,
                display_name: displayName,
                updated_at: now,
              },
              200,
              request
            );
          }

          return json({ error: 'Método não permitido.' }, 405, request);
        }

        // --- Tasks Collection Routes: /api/tasks ---
        if (url.pathname === '/api/tasks') {
          if (request.method === 'GET') {
            const { results } = await env.DB.prepare(
              'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC'
            )
              .bind(userId)
              .all<TaskRow>();

            const tasks = (results || []).map((row) => ({
              ...row,
              qa_checklist:
                typeof row.qa_checklist === 'string'
                  ? JSON.parse(row.qa_checklist || '[]')
                  : row.qa_checklist || [],
              images:
                typeof row.images === 'string'
                  ? JSON.parse(row.images || '[]')
                  : row.images || [],
            }));

            return json(tasks, 200, request);
          }

          if (request.method === 'POST') {
            const body: any = validatedBody;
            const title = (body.title || '').trim();
            if (!title) {
              return json({ error: 'O título da tarefa é obrigatório.' }, 400, request);
            }

            const now = new Date().toISOString();
            const id = 'task_' + crypto.randomUUID();
            const project = (body.project || body.project_id || '').trim();
            const description = body.description || '';
            const status = body.status || 'backlog';
            const priority = body.priority || 'normal';
            const due_at = body.due_at || null;
            const qa_checklist = JSON.stringify(body.qa_checklist || []);
            const qa_result = body.qa_result || 'not_started';
            const qa_notes = body.qa_notes || '';
            if (body.images?.length) return json({error:'Novos anexos indisponíveis.',code:'NEW_IMAGES_DISABLED'},403,request);
            const images = JSON.stringify(body.images || []);
            const completed_at = status === 'done' ? now : null;

            await checkedWrite(env.DB.prepare(
              `INSERT INTO tasks (
                id, user_id, project, title, description, status, priority,
                due_at, qa_checklist, qa_result, qa_notes, images, completed_at,
                created_at, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
              .bind(
                id,
                userId,
                project,
                title,
                description,
                status,
                priority,
                due_at,
                qa_checklist,
                qa_result,
                qa_notes,
                images,
                completed_at,
                now,
                now
              ));

            return json(
              {
                id,
                user_id: userId,
                project,
                title,
                description,
                status,
                priority,
                due_at,
                qa_checklist: body.qa_checklist || [],
                qa_result,
                qa_notes,
                images: body.images || [],
                completed_at,
                created_at: now,
                updated_at: now,
              },
              201,
              request
            );
          }

          return json({ error: 'Método não permitido.' }, 405, request);
        }

        // --- Task Item Routes: /api/tasks/:id ---
        const taskItemMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
        if (taskItemMatch) {
          const taskId = taskItemMatch[1];

          if (request.method === 'GET') {
            const row = await env.DB.prepare(
              'SELECT * FROM tasks WHERE id = ? AND user_id = ?'
            )
              .bind(taskId, userId)
              .first<TaskRow>();

            if (!row) {
              return json({ error: 'Tarefa não encontrada.' }, 404, request);
            }

            return json(
              {
                ...row,
                qa_checklist:
                  typeof row.qa_checklist === 'string'
                    ? JSON.parse(row.qa_checklist || '[]')
                    : row.qa_checklist || [],
                images:
                  typeof row.images === 'string'
                    ? JSON.parse(row.images || '[]')
                    : row.images || [],
              },
              200,
              request
            );
          }

          if (request.method === 'PUT' || request.method === 'PATCH') {
            const body: any = validatedBody;
            const now = new Date().toISOString();

            const existing = await env.DB.prepare(
              'SELECT * FROM tasks WHERE id = ? AND user_id = ?'
            )
              .bind(taskId, userId)
              .first<TaskRow>();

            if (!existing) {
              return json({ error: 'Tarefa não encontrada ou permissão negada.' }, 404, request);
            }

            const title = body.title !== undefined ? body.title.trim() : existing.title;
            const project = body.project !== undefined ? body.project.trim() : (existing.project || '');
            const description =
              body.description !== undefined ? body.description : existing.description;
            const status = body.status !== undefined ? body.status : existing.status;
            const priority = body.priority !== undefined ? body.priority : existing.priority;
            const due_at = body.due_at !== undefined ? body.due_at : existing.due_at;
            const qa_checklist =
              body.qa_checklist !== undefined
                ? JSON.stringify(body.qa_checklist)
                : existing.qa_checklist;
            const qa_result = body.qa_result !== undefined ? body.qa_result : existing.qa_result;
            const qa_notes = body.qa_notes !== undefined ? body.qa_notes : existing.qa_notes;
            const oldImages = JSON.parse(existing.images || '[]');
            if (body.images !== undefined && !legacyImagesAllowed(oldImages,body.images)) return json({error:'Novos anexos indisponíveis.',code:'NEW_IMAGES_DISABLED'},403,request);
            const images =
              body.images !== undefined ? JSON.stringify(body.images) : (existing.images || '[]');

            let completed_at = existing.completed_at;
            if (status === 'done' && !existing.completed_at) {
              completed_at = now;
            } else if (status !== 'done') {
              completed_at = null;
            }

            await checkedWrite(env.DB.prepare(
              `UPDATE tasks SET
                project = ?, title = ?, description = ?, status = ?, priority = ?,
                due_at = ?, qa_checklist = ?, qa_result = ?, qa_notes = ?,
                images = ?, completed_at = ?, updated_at = ?
              WHERE id = ? AND user_id = ?`
            )
              .bind(
                project,
                title,
                description,
                status,
                priority,
                due_at,
                qa_checklist,
                qa_result,
                qa_notes,
                images,
                completed_at,
                now,
                taskId,
                userId
              ));

            return json(
              {
                id: taskId,
                user_id: userId,
                project,
                title,
                description,
                status,
                priority,
                due_at,
                qa_checklist:
                  typeof qa_checklist === 'string' ? JSON.parse(qa_checklist) : qa_checklist,
                qa_result,
                qa_notes,
                images: typeof images === 'string' ? JSON.parse(images) : images,
                completed_at,
                created_at: existing.created_at,
                updated_at: now,
              },
              200,
              request
            );
          }

          if (request.method === 'DELETE') {
            const owned = await env.DB.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').bind(taskId,userId).first<TaskRow>();
            if (!owned) return json({error:'Tarefa não encontrada.',code:'NOT_FOUND'},404,request);
            await checkedWrite(env.DB.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
              .bind(taskId, userId));

            return json({ success: true, message: 'Tarefa removida com sucesso.' }, 200, request);
          }

          return json({ error: 'Método não permitido.' }, 405, request);
        }

        // --- Backward compatible project endpoints ---
        if (url.pathname === '/api/projects') {
          if (request.method === 'GET') {
            const { results } = await env.DB.prepare(
              'SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC'
            )
              .bind(userId)
              .all<any>();
            return json(results || [], 200, request);
          }

          if (request.method === 'POST') {
            const body: any = validatedBody;
            const now = new Date().toISOString();
            const newProj = {
              id: 'proj_' + crypto.randomUUID().slice(0, 8),
              user_id: userId,
              name: (body?.name || 'Projeto').trim(),
              description: body?.description || '',
              archived: 0,
              created_at: now,
              updated_at: now,
            };

            await checkedWrite(env.DB.prepare(
              'INSERT INTO projects (id, user_id, name, description, archived, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
            )
              .bind(newProj.id, userId, newProj.name, newProj.description, 0, now, now));

            return json(newProj, 201, request);
          }
          return json({ error: 'Método não permitido.' }, 405, request);
        }

        const projectItemMatch = url.pathname.match(/^\/api\/projects\/([^/]+)$/);
        if (projectItemMatch) {
          const projId = projectItemMatch[1];
          if (request.method === 'GET') {
            const row = await env.DB.prepare(
              'SELECT * FROM projects WHERE id = ? AND user_id = ?'
            )
              .bind(projId, userId)
              .first<any>();

            if (!row) {
              return json({ error: 'Projeto não encontrado.' }, 404, request);
            }
            return json(row, 200, request);
          }

          if (request.method === 'PUT' || request.method === 'PATCH') {
            const body: any = validatedBody;
            const existing = await env.DB.prepare(
              'SELECT * FROM projects WHERE id = ? AND user_id = ?'
            )
              .bind(projId, userId)
              .first<any>();

            if (!existing) {
              return json({ error: 'Projeto não encontrado.' }, 404, request);
            }
            const name = body.name !== undefined ? body.name.trim() : existing.name;
            const description = body.description !== undefined ? body.description : existing.description;
            const archived = body.archived !== undefined ? (body.archived ? 1 : 0) : existing.archived;
            const now = new Date().toISOString();

            await checkedWrite(env.DB.prepare(
              'UPDATE projects SET name = ?, description = ?, archived = ?, updated_at = ? WHERE id = ? AND user_id = ?'
            )
              .bind(name, description, archived, now, projId, userId));

            return json({ ...existing, name, description, archived, updated_at: now }, 200, request);
          }

          return json({ success: true }, 200, request);
        }

        return json({ error: 'Endpoint não encontrado.' }, 404, request);
      } catch (err: any) {
        console.error('API request failed');
        return json({ error: 'Erro interno ao processar a requisição.', code: 'INTERNAL_ERROR' }, 500, request);
      }
    }

    // 3. Fallback to Cloudflare Static Assets for SPA
    return env.ASSETS.fetch(request);
  },
};
