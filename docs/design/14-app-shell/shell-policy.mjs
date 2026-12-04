// Pure shell policy reference; not an Angular router, authentication or data service.
export const SECTIONS = Object.freeze(["today","tasks","notes","calendar","all","projects","trash","settings","pro"]);
export const MOBILE_NAV = Object.freeze(["tasks","notes","calendar","more"]);
export const CREATE_TYPES = Object.freeze(["task","note","project"]);
export const defaults = () => ({version:1,sidebar:"expanded",view:"board",lastSection:"tasks",pinsOpen:true,projectsOpen:true,shortcuts:true});
export function normalize(p) {
  if (!p || p.version!==1) return defaults();
  return {version:1,sidebar:p.sidebar==="rail"?"rail":"expanded",view:p.view==="list"?"list":"board",lastSection:SECTIONS.includes(p.lastSection)?p.lastSection:"tasks",pinsOpen:p.pinsOpen!==false,projectsOpen:p.projectsOpen!==false,shortcuts:p.shortcuts!==false};
}
export function layout(width,prefs,coarse=false) {
  const p=normalize(prefs), w=Number.isFinite(width)&&width>0?width:320;
  if(w<768)return {mode:"mobile",sidebar:"drawer",bottomNav:true,detail:"full",target:48,view:"list"};
  if(w<1200)return {mode:"tablet",sidebar:"rail",bottomNav:false,detail:"modal",target:coarse?48:36,view:p.view};
  return {mode:"desktop",sidebar:p.sidebar,bottomNav:false,detail:"side",target:coarse?48:36,view:p.view};
}
export function initialSection(prefs,explicitRoute,allowed=SECTIONS) {
  if(SECTIONS.includes(explicitRoute)&&allowed.includes(explicitRoute))return explicitRoute;
  return allowed.includes("tasks")?"tasks":null;
}
export function restoreSection(prefs,allowed=SECTIONS) {
  const p=normalize(prefs);return allowed.includes(p.lastSection)?p.lastSection:initialSection(p,null,allowed);
}
export function shortcut(event,context) {
  if(!context.enabled||context.editable||context.overlay||event.defaultPrevented||event.isComposing||event.repeat||event.altKey||event.shiftKey)return null;
  if(Boolean(event.ctrlKey)===Boolean(event.metaKey))return null;
  return String(event.key).toLowerCase()==="k"?"search":null;
}
export function navigationDecision({dirty,saving,choice}) {
  if(saving)return "wait";
  if(!dirty)return "navigate";
  if(choice==="discard")return "navigate-after-discard";
  if(choice==="save")return "save-before-navigate";
  if(choice==="cancel")return "stay";
  return "confirm";
}
const fold=v=>String(v??"").normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("pt-BR");
export function searchSummaries(records,query,owner,limit=20) {
  if(typeof owner!=="string"||!owner.trim()||typeof query!=="string")return [];
  const q=fold(query.trim());if(q.length<2||q.length>120)return [];
  const n=Number.isSafeInteger(limit)?Math.max(1,Math.min(limit,50)):20;
  return records.filter(r=>r.owner===owner&&["task","note","project"].includes(r.type)&&!r.deleted&&!r.archived&&typeof r.title==="string")
    .map(r=>({r,score:fold(r.title).startsWith(q)?2:fold(r.title).includes(q)?1:0}))
    .filter(x=>x.score).sort((a,b)=>b.score-a.score||a.r.title.localeCompare(b.r.title)||String(a.r.id).localeCompare(String(b.r.id)))
    .slice(0,n).map(({r})=>({id:r.id,type:r.type,title:r.title}));
}
export function readPrefs(record,owner,device) {
  if(!record||record.owner!==owner||record.device!==device||!owner||!device)return defaults();
  return normalize(record.value);
}
export function usefulIndicators(state) {
  // Zero is not an alert; never invent counts for data not yet loaded.
  return {overdue:Number.isSafeInteger(state.overdue)&&state.overdue>0?state.overdue:null,
    blocked:Number.isSafeInteger(state.blocked)&&state.blocked>0?state.blocked:null,
    sync:["offline","pending","syncing","conflict","error"].includes(state.sync)?state.sync:null};
}
