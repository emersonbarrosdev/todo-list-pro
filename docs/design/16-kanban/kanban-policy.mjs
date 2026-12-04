// Reference only: pure policies, not durable persistence or server authorization.
export const STATES=Object.freeze(["todo","in_progress","in_review","done"]);
export const STEP=1024;
export const legacyStatus=s=>({backlog:"todo",doing:"in_progress",in_progress:"in_progress",qa:"in_review",ready_for_test:"in_review",done:"done",todo:"todo",in_review:"in_review"})[s]&&Object.hasOwn({backlog:1,doing:1,in_progress:1,qa:1,ready_for_test:1,done:1,todo:1,in_review:1},s)?({backlog:"todo",doing:"in_progress",in_progress:"in_progress",qa:"in_review",ready_for_test:"in_review",done:"done",todo:"todo",in_review:"in_review"})[s]:null;
const validState=s=>STATES.includes(s);
const reject=code=>({ok:false,code});
const active=t=>!t.archived&&!t.deletedAt;
export function nextState(s){const i=STATES.indexOf(s);return i>=0&&i<3?STATES[i+1]:null}
export function setBlock(task,blocked,reason,baseRevision){
 if(!task||!active(task))return reject("NOT_FOUND");
 if(task.revision!==baseRevision)return reject("REVISION_CONFLICT");
 if(typeof blocked!=="boolean")return reject("VALIDATION_ERROR");
 const r=typeof reason==="string"?reason.trim():"";
 if(blocked&&(!r||r.length>500))return reject("BLOCK_REASON_REQUIRED");
 return {ok:true,task:{...task,blocked,blockReason:blocked?r:null,revision:task.revision+1}};
}
export function review(task,result,reason,baseRevision){
 if(!task||!active(task))return reject("NOT_FOUND");
 if(task.revision!==baseRevision)return reject("REVISION_CONFLICT");
 if(task.mode!=="professional"||!["not_started","pending","approved","rejected"].includes(result))return reject("INVALID_REVIEW");
 const r=typeof reason==="string"?reason.trim():"";
 if((["pending","rejected"].includes(result)&&!r)||r.length>2000)return reject("REVIEW_REASON_REQUIRED");
 return {ok:true,task:{...task,qaResult:result,qaNotes:r,revision:task.revision+1}};
}
export function transition(task,{owner,target,source="menu",baseRevision,confirmBlocked=false,confirmReview=false,now}){
 if(!task||task.owner!==owner||!active(task))return reject("NOT_FOUND");
 if(task.revision!==baseRevision)return reject("REVISION_CONFLICT");
 if(!validState(task.status)||!validState(target)||!["advance","menu","drag"].includes(source))return reject("INVALID_STATE");
 if(source==="advance"&&nextState(task.status)!==target)return reject("INVALID_ADVANCE");
 if(task.status===target)return {ok:true,task,noChange:true};
 if(task.blocked&&STATES.indexOf(target)>STATES.indexOf(task.status)&&!confirmBlocked)return reject("CONFIRM_BLOCKED");
 if(target==="done"&&task.mode==="professional"&&task.qaResult!=="approved"&&!confirmReview)return reject("CONFIRM_REVIEW");
 if(typeof now!=="string"||!Number.isFinite(Date.parse(now)))return reject("INVALID_TIMESTAMP");
 return {ok:true,task:{...task,status:target,completedAt:target==="done"?now:null,revision:task.revision+1},celebrate:target==="done"};
}
export function manualOrder(rows,owner,status){
 return rows.filter(t=>t.owner===owner&&active(t)&&t.status===status).slice().sort((a,b)=>a.position-b.position||a.id.localeCompare(b.id));
}
// Destination neighbors refer to full unfiltered column, excluding moved task.
// Rebalance result is a list of affected positions, committed atomically with revisions.
export function place(rows,{owner,id,target,beforeId=null,afterId=null,expectedColumnRevision,columnRevision,filtered=false,sort="manual"}){
 if(!validState(target))return reject("INVALID_STATE");
 if(expectedColumnRevision!==columnRevision)return reject("ORDER_CONFLICT");
 if(filtered||sort!=="manual")return reject("ORDER_VIEW_RESTRICTED");
 if(!rows.some(t=>t.owner===owner&&t.id===id&&active(t)))return reject("NOT_FOUND");
 const list=manualOrder(rows,owner,target).filter(t=>t.id!==id);
 const left=beforeId===null?-1:list.findIndex(t=>t.id===beforeId);
 const right=afterId===null?list.length:list.findIndex(t=>t.id===afterId);
 if((beforeId!==null&&left<0)||(afterId!==null&&right<0)||right!==left+1)return reject("ORDER_CONFLICT");
 const lo=left<0?0:list[left].position,hi=right===list.length?lo+STEP*2:list[right].position;
 if(Number.isSafeInteger(lo)&&Number.isSafeInteger(hi)&&hi-lo>1)return {ok:true,positions:[{id,position:Math.floor((lo+hi)/2)}]};
 const ordered=[...list.slice(0,right),{id},...list.slice(right)];
 return {ok:true,positions:ordered.map((t,i)=>({id:t.id,position:(i+1)*STEP})),rebalance:true};
}
export function appendNeighbors(rows,owner,status,id){
 const list=manualOrder(rows,owner,status).filter(t=>t.id!==id);
 return {beforeId:list.at(-1)?.id??null,afterId:null};
}
export function summary(t){
 return {id:t.id,title:t.title,projectId:t.projectId??null,status:t.status,priority:t.priority,dueDate:t.dueDate??null,blocked:t.blocked,notesCount:t.notesCount??0,checkDone:t.checkDone??0,checkTotal:t.checkTotal??0,revision:t.revision,position:t.position};
}
export function reconcileMove({local,remote,owner,pending}){
 if(!local||!remote||local.owner!==owner||remote.owner!==owner||local.id!==remote.id)return "reject";
 if(remote.revision<local.revision)return "ignore-stale";
 if(pending)return "conflict-preserve-intent";
 return remote.revision===local.revision?"same-revision-verify":"apply-remote";
}
