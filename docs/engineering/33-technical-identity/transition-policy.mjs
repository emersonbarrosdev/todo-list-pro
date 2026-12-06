// T33.9.3 reference contract only. Not imported by Worker or Angular; no deployment or auth.
export const LEGACY_ORIGIN = 'https://todo-pro.botanstudio.workers.dev';
export const CANDIDATE_ORIGIN = 'https://nottiva.botanstudio.workers.dev';
const LOCAL = new Set(['http://localhost:4200','http://localhost:8787','http://127.0.0.1:4200','http://127.0.0.1:8787']);
const METHODS = new Set(['GET','POST','PUT','PATCH','DELETE']);
const HEADERS = new Set(['content-type','authorization']);
export const phases = Object.freeze(['legacy','dual','candidate']);
export function isAllowedOrigin(origin, phase='legacy', local=false) {
  if(!phases.includes(phase) || typeof origin!=='string') return false;
  if(local===true && LOCAL.has(origin)) return true;
  return (origin===LEGACY_ORIGIN && phase!=='candidate') || (origin===CANDIDATE_ORIGIN && phase!=='legacy');
}
export function proposedCors({origin, phase='legacy', local=false, preflight=false, method, requestedHeaders=[]}={}) {
  const headers={'Vary':preflight?'Origin, Access-Control-Request-Method, Access-Control-Request-Headers':'Origin'};
  if(!isAllowedOrigin(origin,phase,local)) return {allowed:false,status:preflight?403:null,headers};
  if(preflight && (!METHODS.has(method) || !Array.isArray(requestedHeaders) || requestedHeaders.some(h=>typeof h!=='string'||!HEADERS.has(h.trim().toLowerCase())))) return {allowed:false,status:403,headers};
  headers['Access-Control-Allow-Origin']=origin;
  if(preflight){
    headers['Access-Control-Allow-Methods']=[...METHODS].join(', ');
    headers['Access-Control-Allow-Headers']=[...HEADERS].join(', ');
    headers['Access-Control-Max-Age']='300';
  }
  return {allowed:true,status:preflight?204:null,headers};
}
// Candidate Wrangler is a data-only preview, never written to disk or passed to Wrangler.
export function proposedWrangler(config) {
  if(config?.name!=='todo-pro'||config?.assets?.directory!=='./dist/nottiva/browser') throw Error('Unexpected baseline Worker/assets');
  const d=config.d1_databases;
  if(!Array.isArray(d)||d.length!==1||d[0].binding!=='DB'||d[0].database_name!=='todo-pro-db'||d[0].database_id!=='334ac098-ef06-4fe5-9abd-090a878bacf6') throw Error('D1 baseline mismatch');
  return {...structuredClone(config),name:'nottiva'};
}
