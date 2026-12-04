// Pure lifecycle policy using normalized synthetic records. No DB, auth, actual clock or I/O.
export const DAY=86400000, RETENTION=30*DAY, BATCH_LIMIT=20;
export const TYPES=Object.freeze(["task","note","project","folder"]);
const key=r=>r.type+":"+r.id, active=r=>!r.archived&&r.deletedAt==null;
const fail=code=>({ok:false,code});
const timeOK=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000-RETENTION;
export function area(r){return r.deletedAt!=null?"trash":r.archived?"archived":"active"}
export function expiry(r){return timeOK(r.deletedAt)?r.deletedAt+RETENTION:null}
export function usage(rows,owner){const u={task:0,note:0,project:0,folder:0,bytes:0};for(const r of rows){if(r.owner!==owner||!TYPES.includes(r.type))continue;if(active(r))u[r.type]++;u.bytes+=r.bytes||0}return u}
const limits=plan=>plan==="pro"?{task:2000,note:1000,project:50,folder:20,bytes:104857600}:{task:200,note:100,project:5,folder:5,bytes:10485760};
export function quotaOK(before,after,owner,plan){const a=usage(before,owner),b=usage(after,owner),l=limits(plan);return Object.keys(l).every(k=>b[k]<=l[k]||b[k]<=a[k])}
export function list(rows,owner,view){if(!owner||!["active","archived","trash"].includes(view))return [];return rows.filter(r=>r.owner===owner&&area(r)===view).slice().sort((a,b)=>key(a).localeCompare(key(b)))}
export function planAction(rows,request,context){
 const {owner,now,online,completeInventory,plan}=context;
 if(!owner||!timeOK(now)||!request||!["archive","unarchive","trash","restore","purge"].includes(request.action))return fail("INVALID_REQUEST");
 const {action,targets,destination=null}=request;
 if(!Array.isArray(targets)||!targets.length||targets.length>BATCH_LIMIT||new Set(targets.map(key)).size!==targets.length||targets.some(t=>!TYPES.includes(t.type)||typeof t.id!=="string"||!Number.isSafeInteger(t.revision)))return fail("INVALID_SELECTION");
 if(action==="purge"&&!online)return fail("ONLINE_REQUIRED");
 if(!completeInventory&&["trash","restore","purge"].includes(action))return fail("INVENTORY_REQUIRED");
 const owned=rows.filter(r=>r.owner===owner),find=(type,id)=>owned.find(r=>r.type===type&&r.id===id);
 const next=owned.map(r=>({...r})),updates=new Set(),removed=new Set(),warnings=[];
 const nfind=(type,id)=>next.find(r=>r.type===type&&r.id===id);
 const update=(r,patch)=>{Object.assign(r,patch);updates.add(key(r))};
 const targetRows=[];
 for(const t of targets){const r=find(t.type,t.id);if(!r)return fail("NOT_FOUND");if(r.revision!==t.revision)return fail("REVISION_CONFLICT");targetRows.push(r)}
 // Do not silently include a note as a top-level action if its exclusive parent controls its life.
 for(const r of targetRows)if(r.type==="note"&&r.exclusiveTaskId&&["restore","purge"].includes(action)){
  const p=find("task",r.exclusiveTaskId);
  if(!p||p.deletedAt!=null)return fail("EXCLUSIVE_PARENT_REQUIRED");
 }
 if(action==="trash"&&typeof destination==="string"){
  const d=find("project",destination);if(!d||!active(d)||targets.some(t=>t.type==="project"&&t.id===destination))return fail("INVALID_DESTINATION");
 }
 for(const original of targetRows){
  const r=nfind(original.type,original.id);
  if(action==="archive"||action==="unarchive"){
   if(r.deletedAt!=null||r.type==="folder")return fail("INVALID_AREA");
   if(r.archived===(action==="archive"))continue;
   update(r,{archived:action==="archive"});
  }else if(action==="trash"){
   if(r.deletedAt!=null)continue;
   if(r.type==="project"){
    const children=next.filter(x=>x.type==="task"&&x.projectId===r.id);
    if(children.length&&request.destinationConfirmed!==true)return fail("DESTINATION_CONFIRM_REQUIRED");
    for(const x of children)update(x,{projectId:destination});
    if(children.length)warnings.push("TASKS_RELOCATED");
   }
   if(r.type==="folder")for(const x of next.filter(x=>x.type==="project"&&x.folderId===r.id))update(x,{folderId:null});
   update(r,{deletedAt:now,trashGroup:request.groupId});
   if(r.type==="task")for(const x of next.filter(x=>x.type==="note"&&x.exclusiveTaskId===r.id&&x.deletedAt==null))update(x,{deletedAt:now,trashGroup:request.groupId});
  }else if(action==="restore"){
   if(r.deletedAt==null)return fail("INVALID_AREA");
   if(expiry(r)==null||now>=expiry(r))return fail("RETENTION_EXPIRED");
   if(r.type==="task"&&r.projectId!=null){const p=nfind("project",r.projectId);if(!p||p.deletedAt!=null){update(r,{projectId:null});warnings.push("PROJECT_UNAVAILABLE")}else if(p.archived)warnings.push("PROJECT_ARCHIVED")}
   if(r.type==="project"&&r.folderId!=null){const f=nfind("folder",r.folderId);if(!f||f.deletedAt!=null){update(r,{folderId:null});warnings.push("FOLDER_UNAVAILABLE")}}
   if(r.type==="task"){
    const g=r.trashGroup;
    for(const x of next.filter(x=>x.type==="note"&&x.exclusiveTaskId===r.id&&x.deletedAt!=null&&g&&x.trashGroup===g)){
     if(expiry(x)==null||now>=expiry(x))return fail("RETENTION_EXPIRED");
     update(x,{deletedAt:null,trashGroup:null});
    }
   }
   update(r,{deletedAt:null,trashGroup:null});
  }else{
   if(r.deletedAt==null)return fail("INVALID_AREA");
   if(r.type==="task"){
    for(const x of next.filter(x=>x.type==="note"&&x.exclusiveTaskId===r.id)){
     if(x.deletedAt==null)return fail("EXCLUSIVE_CHILD_ACTIVE");
     removed.add(key(x));
    }
    for(const x of next.filter(x=>x.type==="note"&&x.linkedTaskId===r.id&&!x.exclusiveTaskId))update(x,{linkedTaskId:null});
   }
   if(r.type==="note")for(const x of next.filter(x=>x.type==="note"&&x.originId===r.id))update(x,{originId:null});
   if(r.type==="project"&&next.some(x=>x.type==="task"&&x.projectId===r.id))return fail("RELATION_REQUIRES_REPAIR");
   if(r.type==="folder"&&next.some(x=>x.type==="project"&&x.folderId===r.id))return fail("RELATION_REQUIRES_REPAIR");
   removed.add(key(r));
  }
 }
 if(action==="trash"&&(typeof request.groupId!=="string"||!request.groupId))return fail("INVALID_GROUP");
 // Origin references of any removed exclusive note are detached too.
 for(const x of next)if(x.type==="note"&&x.originId&&removed.has("note:"+x.originId)&&!removed.has(key(x)))update(x,{originId:null});
 const effects=next.filter(r=>updates.has(key(r))||removed.has(key(r))).map(r=>({type:r.type,id:r.id,revision:find(r.type,r.id).revision,remove:removed.has(key(r))})).sort((a,b)=>key(a).localeCompare(key(b)));
 const final=[...rows.filter(r=>r.owner!==owner),...next.filter(r=>!removed.has(key(r))).map(r=>updates.has(key(r))?{...r,revision:r.revision+1}:r)];
 if(!quotaOK(rows,final,owner,plan))return fail("QUOTA_EXCEEDED");
 // Not a cryptographic token. Production must bind a server-issued authenticated preflight to complete impact.
 const fingerprint=JSON.stringify([owner,action,destination,request.groupId??null,targets.map(t=>[key(t),t.revision]).sort(),effects,warnings]);
 return {ok:true,final,effects,warnings,fingerprint,tombstones:effects.filter(x=>x.remove).map(x=>({owner,type:x.type,id:x.id,revision:x.revision+1}))};
}
export function commitAction(rows,request,context,confirmation){
 const p=planAction(rows,request,context);if(!p.ok)return p;
 if(!confirmation||confirmation.fingerprint!==p.fingerprint)return fail("IMPACT_CHANGED");
 if(request.action==="purge"&&confirmation.typed!=="EXCLUIR")return fail("PERMANENT_CONFIRM_REQUIRED");
 return p;
}
export function cleanupCandidates(rows,owner,now,limit=10){
 if(!owner||!timeOK(now)||!Number.isSafeInteger(limit)||limit<1)return [];
 return rows.filter(r=>r.owner===owner&&expiry(r)!=null&&expiry(r)<=now&&!(r.type==="note"&&r.exclusiveTaskId)).slice().sort((a,b)=>a.deletedAt-b.deletedAt||key(a).localeCompare(key(b))).slice(0,Math.min(limit,10));
}
export function incomingAllowed({cursor,floor,operationAgeMs,purgedId}){if(!Number.isSafeInteger(cursor)||!Number.isSafeInteger(floor)||cursor<floor)return "RESYNC_REQUIRED";if(purgedId)return "ID_RETIRED";if(!Number.isSafeInteger(operationAgeMs)||operationAgeMs<0||operationAgeMs>90*DAY)return "RECONCILE_REQUIRED";return "VALIDATE_OPERATION"}
