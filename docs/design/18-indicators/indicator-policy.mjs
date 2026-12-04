// Pure reference: only derives indicators from authorized summaries and local sync state.
// No I/O, real authentication, persistence or notification side effects.
export const STATES=Object.freeze({todo:["neutral","circle"],in_progress:["info","play-circle"],in_review:["warning","clipboard-check"],done:["success","check-circle"]});
export const SEALS=Object.freeze({excellent_work:"award",goal_achieved:"target",outstanding_delivery:"medal"});
export const SYNC=Object.freeze({draft:"neutral",saving:"info",pending:"info",syncing:"info",offline:"warning",conflict:"danger",rejected:"danger",error:"danger",synced:"success"});
const own=(x,k)=>Object.hasOwn(x,k);
export function civil(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s}
export function dueIndicator(task,today){
 if(!civil(today)||!civil(task.dueDate)||task.status==="done"||task.archived||task.deletedAt)return null;
 const delta=(Date.parse(task.dueDate+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000;
 return delta<0?{id:"overdue",tone:"danger",days:delta}:delta===0?{id:"due_today",tone:"warning",days:0}:delta<=3?{id:"due_soon",tone:"warning",days:delta}:null;
}
export function indicators(task,today,sync="synced"){
 if(!task||task.deletedAt||task.archived||!own(STATES,task.status))return {critical:[],secondary:[],state:null,seal:null};
 const critical=[],secondary=[];
 if(sync==="conflict"||sync==="error"||sync==="rejected")critical.push({id:"sync_"+sync,tone:"danger"});
 if(task.blocked===true)critical.push({id:"blocked",tone:"danger",needsReason:typeof task.blockReason!=="string"||!task.blockReason.trim()});
 const due=dueIndicator(task,today);
 if(due?.id==="overdue")critical.push(due);else if(due)secondary.push(due);
 if(task.mode==="professional"){
  const qa={not_started:"neutral",pending:"warning",approved:"success",rejected:"danger"};
  if(own(qa,task.qaResult)){
   const item={id:"qa_"+task.qaResult,tone:qa[task.qaResult],stale:task.reviewStale===true};
   if(task.qaResult==="rejected")critical.push(item);else secondary.push(item);
  }
 }
 if(task.priority==="high"||task.priority==="low")secondary.push({id:"priority_"+task.priority,tone:task.priority==="high"?"danger":"neutral"});
 if(["pending","syncing","offline","saving","draft"].includes(sync))secondary.push({id:"sync_"+sync,tone:SYNC[sync]});
 if(task.favorite===true)secondary.push({id:"favorite",tone:"accent"});
 if(task.pinned===true)secondary.push({id:"pinned",tone:"accent"});
 return {state:{id:task.status,tone:STATES[task.status][0],icon:STATES[task.status][1]},critical,secondary,seal:task.status==="done"&&own(SEALS,task.seal)?{id:task.seal,icon:SEALS[task.seal]}:null};
}
// No critical condition may be hidden behind overflow.
export function cardProjection(task,today,sync,secondaryLimit=2){
 const v=indicators(task,today,sync),limit=Number.isSafeInteger(secondaryLimit)?Math.max(0,Math.min(secondaryLimit,6)):2;
 return {...v,visibleSecondary:v.secondary.slice(0,limit),overflow:v.secondary.slice(limit)};
}
export function setSeal(task,{owner,seal,baseRevision}){
 if(!task||!owner||task.owner!==owner||task.archived||task.deletedAt)return {ok:false,code:"NOT_FOUND"};
 if(task.revision!==baseRevision)return {ok:false,code:"REVISION_CONFLICT"};
 if(seal!==null&&!own(SEALS,seal))return {ok:false,code:"INVALID_SEAL"};
 if(seal!==null&&task.status!=="done")return {ok:false,code:"SEAL_REQUIRES_DONE"};
 if((task.seal??null)===seal)return {ok:true,task,noChange:true};
 return {ok:true,task:{...task,seal,revision:task.revision+1}};
}
export function globalSync({connected,loaded,pending=0,syncing=0,conflicts=0,rejected=0,errors=0}){
 if(conflicts>0)return "conflict";
 if(errors>0||rejected>0)return "error";
 if(!connected)return "offline";
 if(syncing>0)return "syncing";
 if(pending>0)return "pending";
 return loaded?"synced":"unknown";
}
// The caller must produce this event only after atomic local commit of an explicit move.
// A durable operation-id receipt or local deduplication ledger is required in production.
export function completionFeedback(event,settings,seen){
 if(!event||event.origin!=="local_user"||event.localCommitted!==true||event.from==="done"||event.to!=="done"||typeof event.operationId!=="string"||!event.operationId||seen.includes(event.operationId))return {announce:false,animate:false};
 return {announce:true,animate:settings.celebrate===true&&!settings.systemReduce&&!settings.manualReduce};
}
export function reviewFreshness({reviewedWorkRevision,workRevision,qaResult}){
 if(!["approved","rejected","pending"].includes(qaResult))return "not_reviewed";
 if(!Number.isSafeInteger(reviewedWorkRevision)||!Number.isSafeInteger(workRevision)||reviewedWorkRevision<0||workRevision<reviewedWorkRevision)return "unknown";
 return reviewedWorkRevision===workRevision?"current":"stale";
}
export function contrast(a,b){
 const lum=h=>{const c=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
}
