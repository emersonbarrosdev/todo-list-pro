// Pure policy reference. Not a repository, auth guard or durable storage implementation.
export const LIMITS=Object.freeze({title:150,titleBytes:600,description:10000,descriptionBytes:40000,tagName:40,tagBytes:160,tagsPerTask:10,checklist:50,checkText:240,checkBytes:960,filterName:80,filterBytes:320,query:120,freeTags:30,proTags:200,proFilters:20});
export const STATES=Object.freeze(["todo","in_progress","in_review","done"]);
export const PRIORITIES=Object.freeze(["low","normal","high"]);
export const COLORS=Object.freeze(["neutral","purple","blue","green","amber","pink"]);
const own=(o,k)=>Object.hasOwn(o,k);
const err=(code,field)=>({ok:false,code,field});
const chars=s=>[...s].length;
export function bytes(s){let n=0;for(const c of s){const x=c.codePointAt(0);if(x>=0xd800&&x<=0xdfff)return Infinity;n+=x<=127?1:x<=2047?2:x<=65535?3:4}return n}
export function fold(s){return s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()}
const textOK=(s,max,maxBytes,required=false)=>typeof s==="string"&&(!required||s.trim().length>0)&&chars(s)<=max&&bytes(s)<=maxBytes&&!s.includes("\u0000");
const idOK=s=>typeof s==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(s);
export function civilDate(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s}
export function defaults(context={}){return {title:"",description:"",projectId:context.projectId??null,status:STATES.includes(context.status)?context.status:"todo",priority:"normal",dueDate:null,mode:"general",tagIds:[],checklist:[]}}
const fields=["title","description","projectId","priority","dueDate","mode","tagIds","checklist"];
// Only explicitly changed fields are validated on patch; unchanged legacy content is retained.
export function validateFields(input,{owner,projects=[],tags=[],create=false}={}){
 if(!owner||!input||typeof input!=="object"||Array.isArray(input))return err("VALIDATION_ERROR","payload");
 const allowed=create?[...fields,"status"]:fields;
 for(const k of Object.keys(input))if(!allowed.includes(k))return err("FIELD_NOT_ALLOWED",k);
 const v=create?{...defaults(),...input}:{...input};
 if(own(v,"title")&&!textOK(v.title,LIMITS.title,LIMITS.titleBytes,true))return err("FIELD_LIMIT","title");
 if(own(v,"description")&&!textOK(v.description,LIMITS.description,LIMITS.descriptionBytes))return err("FIELD_LIMIT","description");
 if(own(v,"projectId")&&v.projectId!==null&&(!idOK(v.projectId)||!projects.some(p=>p.id===v.projectId&&p.owner===owner&&!p.archived&&!p.deletedAt)))return err("INVALID_PROJECT","projectId");
 if(own(v,"status")&&!STATES.includes(v.status))return err("INVALID_STATE","status");
 if(own(v,"priority")&&!PRIORITIES.includes(v.priority))return err("VALIDATION_ERROR","priority");
 if(own(v,"dueDate")&&v.dueDate!==null&&!civilDate(v.dueDate))return err("INVALID_DATE","dueDate");
 if(own(v,"mode")&&!["general","professional"].includes(v.mode))return err("VALIDATION_ERROR","mode");
 if(own(v,"tagIds")&&(!Array.isArray(v.tagIds)||v.tagIds.length>LIMITS.tagsPerTask||new Set(v.tagIds).size!==v.tagIds.length||v.tagIds.some(id=>!idOK(id)||!tags.some(t=>t.id===id&&t.owner===owner&&!t.deletedAt))))return err("INVALID_TAGS","tagIds");
 if(own(v,"checklist")){
  if(!Array.isArray(v.checklist)||v.checklist.length>LIMITS.checklist)return err("FIELD_LIMIT","checklist");
  const ids=new Set();for(const item of v.checklist){if(!item||typeof item!=="object"||Object.keys(item).some(k=>!["id","text","completed"].includes(k))||!idOK(item.id)||ids.has(item.id)||!textOK(item.text,LIMITS.checkText,LIMITS.checkBytes,true)||typeof item.completed!=="boolean")return err("INVALID_CHECKLIST","checklist");ids.add(item.id)}
 }
 if(own(v,"title"))v.title=v.title.trim();
 return {ok:true,value:v};
}
export function patchTask(task,patch,ctx,baseRevision){
 if(!task||task.owner!==ctx.owner||task.deletedAt||task.archived)return err("NOT_FOUND","task");
 if(task.revision!==baseRevision)return err("REVISION_CONFLICT","revision");
 const r=validateFields(patch,ctx);if(!r.ok)return r;
 // Professional data and legacy attachments remain untouched. Status is a T16 operation.
 return {ok:true,value:{...task,...r.value,revision:task.revision+1}};
}
export function validateTag(input,existing,owner,plan){
 if(!owner||!input||!textOK(input.name,LIMITS.tagName,LIMITS.tagBytes,true)||!COLORS.includes(input.color))return err("VALIDATION_ERROR","tag");
 const active=existing.filter(t=>t.owner===owner&&!t.deletedAt);
 if(active.some(t=>fold(t.name.trim())===fold(input.name.trim())))return err("TAG_NAME_EXISTS","name");
 if(active.length>=(plan==="pro"?LIMITS.proTags:LIMITS.freeTags))return err("QUOTA_EXCEEDED","tags");
 return {ok:true,value:{name:input.name.trim(),color:input.color}};
}
export const emptyFilters=()=>({query:"",projects:[],states:[],priorities:[],tags:[],due:[],favorite:false,blocked:false});
export function validateFilters(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw)||Object.keys(raw).some(k=>!own(emptyFilters(),k)))return err("INVALID_FILTER","filters");
 const f={...emptyFilters(),...raw};
 if(!textOK(f.query,LIMITS.query,480)||typeof f.favorite!=="boolean"||typeof f.blocked!=="boolean")return err("INVALID_FILTER","filters");
 for(const [k,valid] of [["projects",x=>x===null||idOK(x)],["states",x=>STATES.includes(x)],["priorities",x=>PRIORITIES.includes(x)],["tags",idOK],["due",x=>["overdue","today","next7","none"].includes(x)]]){
  if(!Array.isArray(f[k])||f[k].length>200||!f[k].every(valid))return err("INVALID_FILTER",k);
  f[k]=[...new Set(f[k])];
 }
 return {ok:true,value:f};
}
function plusDays(d,n){const x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
export function filterTasks(rows,raw,owner,today){
 const v=validateFilters(raw);if(!v.ok||!owner||!civilDate(today))return [];
 const f=v.value,q=fold(f.query.trim()),end=plusDays(today,7);
 const match=(arr,val)=>!arr.length||arr.includes(val);
 const due=(t,k)=>{const d=t.dueDate;return k==="none"?!d:k==="overdue"?!!d&&d<today&&t.status!=="done":k==="today"?d===today:!!d&&d>today&&d<=end};
 return rows.filter(t=>t.owner===owner&&!t.deletedAt&&!t.archived&&
  match(f.projects,t.projectId??null)&&match(f.states,t.status)&&match(f.priorities,t.priority)&&
  (!f.tags.length||f.tags.some(id=>(t.tagIds||[]).includes(id)))&&(!f.due.length||f.due.some(k=>due(t,k)))&&
  (!f.favorite||t.favorite===true)&&(!f.blocked||t.blocked===true)&&
  (!q||[t.title,t.projectName,...(t.tagNames||[])].some(s=>typeof s==="string"&&fold(s).includes(q))));
}
export function savedFilter(input,existing,owner,entitlement){
 if(!owner||entitlement?.owner!==owner||entitlement?.activePro!==true)return err("PRO_REQUIRED","filter");
 if(!input||!textOK(input.name,LIMITS.filterName,LIMITS.filterBytes,true))return err("FIELD_LIMIT","name");
 const f=validateFilters(input.filters);if(!f.ok)return f;
 const active=existing.filter(x=>x.owner===owner&&!x.deletedAt);
 if(active.length>=LIMITS.proFilters)return err("QUOTA_EXCEEDED","filters");
 if(active.some(x=>fold(x.name.trim())===fold(input.name.trim())))return err("FILTER_NAME_EXISTS","name");
 return {ok:true,value:{name:input.name.trim(),filters:f.value,version:1}};
}
export function quotaGrowth(oldValue,newValue,limit){return Number.isSafeInteger(oldValue)&&Number.isSafeInteger(newValue)&&Number.isSafeInteger(limit)&&oldValue>=0&&newValue>=0&&limit>=0&&(newValue<=limit||newValue<=oldValue)}
export function saveState(state,event){
 const table={draft:{save:"saving"},saving:{localCommit:"pending",localFail:"draft"},pending:{send:"syncing"},syncing:{ack:"synced",networkFail:"pending",conflict:"conflict",quota:"rejected"},conflict:{resolve:"draft"},rejected:{revise:"draft"},synced:{edit:"draft"}};
 return table[state]?.[event]??state;
}
