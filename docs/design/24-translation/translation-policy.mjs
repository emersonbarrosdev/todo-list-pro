// Reference only: no real translator, authenticated entitlement, tokenizer or durable quota.
export const LANGS=["pt","en","es"], LOCAL_MAX=20000, REMOTE_MAX=5000, SEGMENT_MAX=1000, GLOBAL_MONTH=450000, ACCOUNT_MONTH=5000, GLOBAL_DAY=15000;
const fail=code=>({ok:false,code});
export const chars=s=>[...s].length;
const valid=s=>typeof s==="string"&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(s)&&![...s].some(c=>c.codePointAt(0)>=0xd800&&c.codePointAt(0)<=0xdfff);
export function language(manual,detected){
 if(manual!=null&&manual!=="auto")return LANGS.includes(manual)?{ok:true,language:manual}:fail("UNSUPPORTED_LANGUAGE");
 const lang=typeof detected?.language==="string"?detected.language.toLowerCase().split("-")[0]:null;
 return LANGS.includes(lang)&&Number.isFinite(detected.confidence)&&detected.confidence>=0.8&&detected.confidence<=1?{ok:true,language:lang}:fail("SELECT_SOURCE_LANGUAGE");
}
export function providerChoice(c){
 if(!c.owner||c.entitlement?.owner!==c.owner||c.entitlement?.plan!=="pro"||!["active","canceled_until_expiry","grace"].includes(c.entitlement.state)||!Number.isFinite(c.now)||!Number.isFinite(c.entitlement.validUntil)||c.entitlement.validUntil<=c.now)return fail("PRO_REQUIRED");
 if(!LANGS.includes(c.source)||!LANGS.includes(c.target)||c.source===c.target)return fail("INVALID_PAIR");
 if(c.requested==="cloud"){
  if(!c.cloudEnabled||!c.cloudHomologated||!c.billingApproved)return fail("REMOTE_DISABLED");
  if(!c.online)return fail("OFFLINE");
  if(!c.confirmed)return fail("REMOTE_CONFIRM_REQUIRED");
  return {ok:true,provider:"cloud"};
 }
 if(c.requested!=="local")return fail("INVALID_PROVIDER");
 const provider=c.platform==="android"?"mlkit":c.platform==="web"?"browser":null;
 if(!provider||c.capability==="unavailable")return fail("LOCAL_UNAVAILABLE");
 if(c.capability==="available")return {ok:true,provider};
 if(c.capability==="downloadable"||c.capability==="downloading")return fail(c.online?"MODEL_REQUIRED":"MODEL_OFFLINE");
 return fail("LOCAL_UNAVAILABLE");
}
// Only trusted editor adapter classifications + explicit selection of prose.
// No automatic parsing of arbitrary Markdown/source code. Reject suspicious fragments for review.
const suspicious=s=>/https?:\/\/|(?:www\.|mailto:|data:)|[<>{}\x60]|(?:\b[A-Za-z_$][\w$]*[._][\w$]+\b)|(?:\b[A-Za-z]+[A-Z][A-Za-z]*\b)|(?:\b[A-Z][A-Z0-9_]{1,}\b)|(?:\b(?:Bearer|sk-|AKIA|password\s*[:=]|api[_-]?key\s*[:=])\b)|(?:\b(?:const|let|function|import|class|SELECT)\s+\w+)/i.test(s);
// Case-insensitive regex above would match ordinary words via camelCase; separate checks.
const risky=s=>/https?:\/\/|www\.|mailto:|data:|[<>{}\x60]|(?:\b[A-Za-z_$][\w$]*[._][\w$]+\b)|\b(?:Bearer\s+\S+|sk-[A-Za-z0-9_-]+|AKIA[A-Z0-9]+|password\s*[:=]|api[_-]?key\s*[:=])/i.test(s)||/\b[a-z]+[A-Z][A-Za-z]*\b|\b[A-Z][A-Z0-9_]{1,}\b|\b(?:const|let|function|import|class|SELECT)\s+\w+/.test(s);
export function planSegments(doc,selectedIds,channel){
 if(!doc||!["rich","plain","code"].includes(doc.mode)||!Array.isArray(doc.segments)||doc.segments.length>20000||!Array.isArray(selectedIds)||!selectedIds.length||new Set(selectedIds).size!==selectedIds.length)return fail("INVALID_SELECTION");
 if(!["local","cloud"].includes(channel))return fail("INVALID_PROVIDER");
 if(doc.mode==="code")return fail("CODE_MODE_PROTECTED");
 const ids=new Set(), chosen=new Set(selectedIds), jobs=[];
 for(const s of doc.segments){
  if(!s||typeof s.id!=="string"||ids.has(s.id)||!valid(s.text)||!["prose","protected","unknown"].includes(s.kind))return fail("INVALID_SEGMENTS");ids.add(s.id);
  if(!chosen.has(s.id))continue;
  if(s.kind!=="prose"||risky(s.text)||/[\r\n]/.test(s.text))return fail("REVIEW_SELECTION");
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s.text),text=m[2];
  if(!text||chars(text)>SEGMENT_MAX)return fail("SEGMENT_LIMIT");
  jobs.push({id:s.id,text,prefix:m[1],suffix:m[3]});
 }
 if(jobs.length!==chosen.size)return fail("INVALID_SELECTION");
 const total=jobs.reduce((n,j)=>n+chars(j.text),0);
 if(total>(channel==="cloud"?REMOTE_MAX:LOCAL_MAX))return fail("REQUEST_LIMIT");
 return {ok:true,jobs,total};
}
// Response never controls structure, marks, IDs, ranges, or destination. All replacements atomic in draft.
export function makePreview(doc,plan,results){
 if(!plan?.ok||!Array.isArray(results)||results.length!==plan.jobs.length)return fail("INVALID_OUTPUT");
 const out=new Map();
 for(const r of results){
  const j=plan.jobs.find(x=>x.id===r?.id);
  if(!j||out.has(r.id)||!valid(r.text)||!r.text.trim()||/[\r\n]/.test(r.text)||chars(r.text)>Math.max(100,chars(j.text)*4)||/[<>{}\x60]/.test(r.text))return fail("INVALID_OUTPUT");
  out.set(r.id,j.prefix+r.text.trim()+j.suffix);
 }
 if(plan.jobs.some(j=>!out.has(j.id)))return fail("INVALID_OUTPUT");
 return {ok:true,segments:doc.segments.map(s=>out.has(s.id)?{...s,text:out.get(s.id)}:{...s}),sourceSnapshot:JSON.stringify(doc)};
}
export function applyPreview({doc,preview,owner,activeOwner,confirmed,entitled,quotaOK}){
 if(!owner||owner!==activeOwner)return fail("NOT_FOUND");
 if(!entitled)return fail("PRO_REQUIRED");
 if(!confirmed)return fail("CONFIRM_REQUIRED");
 if(!preview?.ok||JSON.stringify(doc)!==preview.sourceSnapshot)return fail("STALE_SELECTION");
 if(!quotaOK)return fail("OUTPUT_LIMIT");
 return {ok:true,draft:{...doc,segments:preview.segments.map(s=>({...s}))},sync:false};
}
// Server ledger reference. Caller serializes transaction; no retry of uncertain provider call.
export function reserve(ledger,{owner,id,digest,units,month,day,authorized,enabled}){
 if(!authorized||!enabled||!owner||!id||!digest||!/^\d{4}-\d{2}$/.test(month)||!day.startsWith(month+"-")||!Number.isSafeInteger(units)||units<1||units>REMOTE_MAX)return fail("INVALID_RESERVATION");
 const old=ledger.find(r=>r.owner===owner&&r.id===id);
 if(old)return old.digest===digest&&old.units===units?{ok:true,dispatch:false,ledger,state:old.state}:fail("IDEMPOTENCY_MISMATCH");
 const counted=ledger.filter(r=>r.state!=="released"),sum=f=>counted.filter(f).reduce((n,r)=>n+r.units,0);
 if(sum(r=>r.month===month&&r.owner===owner)+units>ACCOUNT_MONTH||sum(r=>r.month===month)+units>GLOBAL_MONTH||sum(r=>r.day===day)+units>GLOBAL_DAY)return fail("QUOTA_EXCEEDED");
 return {ok:true,dispatch:true,ledger:[...ledger,{owner,id,digest,units,month,day,state:"reserved"}]};
}
export function settle(ledger,owner,id,outcome){
 const row=ledger.find(r=>r.owner===owner&&r.id===id);
 if(!row||row.state!=="reserved"||!["completed","uncertain","not_sent"].includes(outcome))return fail("INVALID_SETTLEMENT");
 return {ok:true,ledger:ledger.map(r=>r===row?{...r,state:outcome==="not_sent"?"released":outcome}:r)};
}
export function costProjection(users,perUser=5000){
 if(!Number.isSafeInteger(users)||users<0||!Number.isSafeInteger(perUser)||perUser<0)return null;
 const units=users*perUser;if(!Number.isSafeInteger(units))return null;
 return {units,withinPlanning:units<=GLOBAL_MONTH,usdWithoutBlock:Math.max(0,units-500000)*20/1000000};
}
