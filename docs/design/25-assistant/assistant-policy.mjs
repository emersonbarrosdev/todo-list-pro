// Experimental pure rules, no real auth, provider, SQL, or persistence.
export const LIMITS=Object.freeze({inputTokens:2000,outputTokens:500,reserveNeurons:50,dayNeurons:8000,dayActions:2,monthActions:10,contextItems:20,contextChars:6000});
export const TYPES={checklist:"checklist_item",priorities:"priority_suggestion",summary:"summary_text",rewrite:"rewrite_text",plan:"plan_step",explain:"explanation",ideas:"task_draft"};
const fail=code=>({ok:false,code}), exact=(o,ks)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
const safe=(s,n)=>typeof s==="string"&&s.trim().length>0&&[...s].length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(s)&&![...s].some(c=>c.codePointAt(0)>=0xd800&&c.codePointAt(0)<=0xdfff);
const civil=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
export function entitled(owner,e,now){return !!owner&&e?.owner===owner&&e.plan==="pro"&&["active","canceled_until_expiry","grace"].includes(e.state)&&Number.isFinite(now)&&Number.isFinite(e.validUntil)&&e.validUntil>now}
export function priorityPlan(rows,owner,today){
 if(!owner||!civil(today)||!Array.isArray(rows))return [];
 const w={low:0,normal:1,high:2};
 return rows.filter(t=>t.owner===owner&&!t.archived&&!t.deletedAt&&["todo","in_progress","in_review"].includes(t.status)&&typeof t.id==="string"&&Object.hasOwn(w,t.priority)).map(t=>{
 const overdue=civil(t.dueDate)&&t.dueDate<today,due=civil(t.dueDate)&&t.dueDate===today;
 return {id:t.id,revision:t.revision,blocked:t.blocked===true,score:(overdue?8:due?5:0)+w[t.priority]+(t.status==="in_progress"?1:0),reason:overdue?"OVERDUE":due?"DUE_TODAY":t.priority==="high"?"HIGH_PRIORITY":"NORMAL_ORDER"};
 }).sort((a,b)=>Number(a.blocked)-Number(b.blocked)||b.score-a.score||a.id.localeCompare(b.id));
}
const templates={"pt-BR":["Confirmar objetivo e critérios de aceitação","Identificar dependências e impedimentos","Executar a atividade","Validar o resultado"],en:["Confirm objective and acceptance criteria","Identify dependencies and blockers","Perform the task","Validate the result"],es:["Confirmar objetivo y criterios de aceptación","Identificar dependencias y bloqueos","Realizar la actividad","Validar el resultado"]};
export function localChecklist(existing,locale){const norm=s=>s.normalize("NFC").trim().toLowerCase();const seen=new Set(existing.filter(s=>typeof s==="string").map(norm));return (templates[locale]??templates["pt-BR"]).filter(s=>!seen.has(norm(s))).map(text=>({type:"checklist_item",text}))}
export function contextPlan({owner,records,selection,action}){
 if(!owner||!Object.hasOwn(TYPES,action)||!Array.isArray(records)||!Array.isArray(selection)||!selection.length||selection.length>LIMITS.contextItems)return fail("INVALID_CONTEXT");
 const seen=new Set(),out=[];let chars=0;
 for(const s of selection){
  if(!exact(s,["id","kind","revision","field","start","end"])||!["task","note"].includes(s.kind)||!["title","description","text","code"].includes(s.field)||(s.kind==="task"&&!["title","description"].includes(s.field))||(s.kind==="note"&&s.field==="description")||(s.field==="code"&&action!=="explain"))return fail("INVALID_SELECTION");
  const key=JSON.stringify([s.kind,s.id,s.field,s.start,s.end]);if(seen.has(key))return fail("DUPLICATE_SELECTION");seen.add(key);
  const r=records.find(x=>x.owner===owner&&x.id===s.id&&x.kind===s.kind&&!x.archived&&!x.deletedAt);
  if(!r)return fail("NOT_FOUND");if(r.revision!==s.revision)return fail("REVISION_CONFLICT");
  const field=r.fields?.[s.field];if(typeof field!=="string"||!Number.isInteger(s.start)||!Number.isInteger(s.end)||s.start<0||s.end<=s.start||s.end>field.length)return fail("INVALID_RANGE");
  const text=field.slice(s.start,s.end);if(!safe(text,LIMITS.contextChars))return fail("INVALID_RANGE");
  chars+=[...text].length;if(chars>LIMITS.contextChars)return fail("CONTEXT_LIMIT");
  out.push({ref:"c"+(out.length+1),text,kind:s.kind,field:s.field});
 }return {ok:true,context:out,chars};
}
const secret=s=>/-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:\bBearer\s+\S+|\b(?:password|senha|api[_-]?key|secret)\s*[:=]\s*\S+|\bsk-[A-Za-z0-9_-]{8,}|\bAKIA[A-Z0-9]{16})/i.test(s);
export function remoteGate(c){
 if(!entitled(c.owner,c.entitlement,c.now))return fail("PRO_REQUIRED");
 if(!c.online)return fail("OFFLINE");
 if(!["workers_ai","groq"].includes(c.provider)||!c.enabled||!c.homologated||!c.freeOnly)return fail("PROVIDER_DISABLED");
 if(!c.confirmed||!c.noticeMatches||!c.contextMatches)return fail("CONFIRM_REQUIRED");
 if(!c.context?.ok||c.context.context.some(x=>secret(x.text)))return fail("REVIEW_SENSITIVE_CONTEXT");
 if(!Number.isInteger(c.inputTokens)||c.inputTokens<1||c.inputTokens>LIMITS.inputTokens||!Number.isInteger(c.maxOutput)||c.maxOutput<1||c.maxOutput>LIMITS.outputTokens)return fail("TOKEN_LIMIT");
 return {ok:true,provider:c.provider};
}
export function validateOutput(action,value,refs){
 if(!Object.hasOwn(TYPES,action)||!exact(value,["version","items"])||value.version!==1||!Array.isArray(value.items)||!value.items.length||value.items.length>10)return fail("INVALID_OUTPUT");
 const seen=new Set();
 for(const i of value.items){
  if(!exact(i,["type","text","refs"])||i.type!==TYPES[action]||!safe(i.text,action==="checklist"||action==="ideas"?150:2000)||/[<>]/.test(i.text)||!Array.isArray(i.refs)||i.refs.length>20||new Set(i.refs).size!==i.refs.length||i.refs.some(r=>!refs.includes(r)))return fail("INVALID_OUTPUT");
  const key=i.text.normalize("NFC").trim().toLowerCase();if(seen.has(key))return fail("DUPLICATE_OUTPUT");seen.add(key);
 }
 if(value.items.reduce((n,i)=>n+[...i.text].length,0)>6000)return fail("OUTPUT_LIMIT");
 return {ok:true,items:value.items.map(i=>({...i,refs:[...i.refs]}))};
}
export function applySuggestion({owner,activeOwner,entitlement,now,action,validated,selected,confirmed,sourceVersion,currentVersion,quotaOK}){
 if(owner!==activeOwner||!entitled(owner,entitlement,now))return fail("PRO_REQUIRED");
 if(!confirmed||!validated?.ok||!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(i=>!Number.isInteger(i)||i<0||i>=validated.items.length))return fail("CONFIRM_REQUIRED");
 if(sourceVersion!==currentVersion)return fail("STALE_CONTEXT");if(!quotaOK)return fail("QUOTA_EXCEEDED");
 const items=selected.map(i=>validated.items[i]);if(items.some(i=>i.type!==TYPES[action]))return fail("INVALID_OUTPUT");
 return {ok:true,mode:["checklist","ideas","rewrite"].includes(action)?"draft":"read_only",items,sync:false,execute:false};
}
export function reserve(ledger,r){
 if(!r.owner||!r.id||!r.digest||!r.authorized||!r.enabled||!civil(r.day)||r.month!==r.day.slice(0,7)||!["workers_ai","groq"].includes(r.provider)||!Number.isInteger(r.tokens)||r.tokens<1||r.tokens>2500)return fail("INVALID_RESERVATION");
 const old=ledger.find(x=>x.owner===r.owner&&x.id===r.id);
 if(old)return old.digest===r.digest&&old.provider===r.provider&&old.tokens===r.tokens?{ok:true,dispatch:false,ledger}:fail("IDEMPOTENCY_MISMATCH");
 const active=ledger.filter(x=>x.state!=="released"),mine=active.filter(x=>x.owner===r.owner);
 if(mine.filter(x=>x.day===r.day).length>=LIMITS.dayActions||mine.filter(x=>x.month===r.month).length>=LIMITS.monthActions)return fail("ACCOUNT_QUOTA");
 if(active.some(x=>x.owner===r.owner&&x.state==="reserved"))return fail("IN_FLIGHT");
 const daily=active.filter(x=>x.day===r.day&&x.provider===r.provider);
 if(r.provider==="workers_ai"&&daily.reduce((n,x)=>n+x.units,0)+LIMITS.reserveNeurons>LIMITS.dayNeurons)return fail("GLOBAL_QUOTA");
 if(r.provider==="groq"&&(daily.reduce((n,x)=>n+x.tokens,0)+r.tokens>160000||daily.length>=800))return fail("GLOBAL_QUOTA");
 return {ok:true,dispatch:true,ledger:[...ledger,{...r,units:r.provider==="workers_ai"?LIMITS.reserveNeurons:0,state:"reserved"}]};
}
export function settle(ledger,owner,id,outcome){
 const row=ledger.find(x=>x.owner===owner&&x.id===id);if(!row||row.state!=="reserved"||!["completed","uncertain","not_sent"].includes(outcome))return fail("INVALID_SETTLEMENT");
 return {ok:true,ledger:ledger.map(x=>x===row?{...x,state:outcome==="not_sent"?"released":outcome}:x)};
}
export function capacity(users,actions=10,days=30,neurons=50){
 if(![users,actions,days,neurons].every(Number.isSafeInteger)||users<0||actions<0||days<1||days>31||neurons<1)return null;
 const perDay=Math.floor(8000/neurons),total=users*actions;return {perDay,monthly:perDay*days,demand:total,withinAverage:total<=perDay*days,peakAll:users*2<=perDay};
}
