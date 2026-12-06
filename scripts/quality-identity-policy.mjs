import assert from 'node:assert/strict';
export const permanentBlob = p => p==='.gitattributes'||p==='FREE_TIER.md'||p.startsWith('docs/brand/nottiva/v1/')||p.startsWith('third-party/')||/^migrations\/000[12]_/.test(p);
export const legacyPattern=/todo[-_ ]?(?:pro|list)|todopro/ig;
// Exact per-file legacy literals, with maximum counts. No blanket file exemptions.
const exceptions={
 'worker/index.ts':{'TODO PRO - Cloudflare Worker API & Static Assets Handler':1,'Service: todo-pro':1,'Database: todo-pro-db (Cloudflare D1)':1,'https://todo-pro.botanstudio.workers.dev':3,"service: 'todo-pro'":1},
 'src/app/core/auth/clerk.service.ts':{'todo_pro_clerk_mock_user':3,'todo_pro_pending_email':4,'dev@todopro.com':1},
 'src/app/core/services/api-client.service.ts':{'todo_pro_mock_d1_tasks_':1,'todo_pro_mock_d1_profile_':1,'todo_pro_mock_d1_projects_':1},
 'src/environments/environment.ts':{'__TODO_PRO_ENV__':2},
 'src/environments/environment.development.ts':{'__TODO_PRO_ENV__':1}
};
export function unexpectedLegacy(path,content){
 let rest=content;
 for(const [literal,max] of Object.entries(exceptions[path]||{})){
  for(let i=0;i<max;i++){const at=rest.indexOf(literal);if(at<0)break;rest=rest.slice(0,at)+' '.repeat(literal.length)+rest.slice(at+literal.length);}
 }
 return rest.split(/\r?\n/).flatMap((line,i)=>line.match(legacyPattern)?[i+1]:[]);
}
export function validateWrangler(cfg,baseline,buildDir){
 assert.equal(cfg.name,baseline.external.worker);
 assert.equal(cfg.main,'./worker/index.ts');
 assert.equal(cfg.assets.directory.replace(/^\.\//,''),buildDir);
 assert.equal(cfg.assets.binding,'ASSETS');
 assert.equal(cfg.assets.not_found_handling,'single-page-application');
 assert.deepEqual(cfg.assets.run_worker_first,['/api/*']);
 assert.ok(Array.isArray(cfg.d1_databases)&&cfg.d1_databases.length===1);
 const d=cfg.d1_databases[0];assert.equal(d.binding,'DB');assert.equal(d.database_name,'todo-pro-db');assert.equal(d.database_id,'334ac098-ef06-4fe5-9abd-090a878bacf6');
}
export const gateIds=['P0-A01-schema','P0-A02-migration','P0-A03-save-ack','P0-A04-trash','P0-A05-api-errors','P0-A06-validation','P0-A07-jwt','P0-A08-mock-auth','P0-A11-sync','commercial-integration','coverage-80','runtime-unit-components','e2e-web-isolated','d1-concurrency-restore','android-real','billing-sandbox','accessibility-manual','performance-device','sca-licenses','legal-store','support-admin','owner-approval'];
export function validateGates(g,freeze=false){
 assert.equal(typeof g.releaseReady,'boolean');assert.deepEqual(g.gates.map(x=>x.id).sort(),[...gateIds].sort());
 for(const item of g.gates){assert.ok(['pending','passed'].includes(item.status));if(item.status==='passed')assert.ok(typeof item.evidence==='string'&&item.evidence.trim());else assert.equal(item.evidence,null);}
 if(g.releaseReady)assert.ok(g.gates.every(x=>x.status==='passed'));
 if(freeze){assert.equal(g.releaseReady,false);assert.ok(g.gates.every(x=>x.status==='pending'));}
}
