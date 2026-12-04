// Experimental policy only: no actual API, DB, storage, decode sandbox or auth.
const own=(x,k)=>Object.hasOwn(x,k), fail=code=>({ok:false,code});
const allowed=new Set(["project","project_id","title","description","status","priority","due_at","qa_checklist","qa_result","qa_notes","images"]);
export const PREVIEW_MAX=8*1024*1024;
export function bytes(s){if(typeof s!=="string")return null;let n=0;for(const c of s){const k=c.codePointAt(0);n+=k<128?1:k<2048?2:k<65536?3:4}return n}
export function parseLegacy(raw){
 if(raw===null||raw===undefined)return {kind:"missing",count:null,rawBytes:null};
 if(typeof raw!=="string")return {kind:"invalid",count:null,rawBytes:null};
 try{const a=JSON.parse(raw);return Array.isArray(a)?{kind:"array",count:a.length,rawBytes:bytes(raw),entries:a}:{kind:"quarantine",count:null,rawBytes:bytes(raw)}}catch{return {kind:"quarantine",count:null,rawBytes:bytes(raw)}}
}
// Omitted image property preserves source byte-for-byte. Old clients may echo the exact ordered string array;
// never use the echoed array as the value of an UPDATE. Removal is a separate explicit operation.
export function taskWrite({method,body,existingRaw,owner,existingOwner}){
 if(!owner)return fail("NOT_AUTHORIZED");
 if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).some(k=>!allowed.has(k)))return fail("INVALID_FIELDS");
 if(method==="POST"){if(own(body,"images")&&(!Array.isArray(body.images)||body.images.length!==0))return fail("NEW_ATTACHMENTS_DISABLED");const {images,...patch}=body;return {ok:true,patch,attachmentAction:"initialize_empty"}}
 if(!["PUT","PATCH"].includes(method))return fail("INVALID_METHOD");
 if(owner!==existingOwner)return fail("NOT_FOUND");
 if(own(body,"images")){const p=parseLegacy(existingRaw);if(p.kind!=="array"||!Array.isArray(body.images)||p.entries.length!==body.images.length||!p.entries.every((v,i)=>typeof v==="string"&&typeof body.images[i]==="string"&&v===body.images[i]))return fail("LEGACY_ATTACHMENT_CHANGE_DISABLED")}
 const {images,...patch}=body;return {ok:true,patch,attachmentAction:"preserve_exact"};
}
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function classifyEntry(value){
 if(typeof value!=="string")return {kind:"raw_only",reason:"NON_STRING",binaryBytes:null};
 const m=/^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/]*={0,2})$/.exec(value);
 if(!m)return {kind:"raw_only",reason:"UNSUPPORTED_OR_REMOTE",binaryBytes:null};
 const payload=m[2],padding=payload.endsWith("==")?2:payload.endsWith("=")?1:0;
 if(!payload.length||payload.length%4!==0||(padding===2&&alphabet.indexOf(payload.at(-3))%16!==0)||(padding===1&&alphabet.indexOf(payload.at(-2))%4!==0))return {kind:"raw_only",reason:"INVALID_BASE64",binaryBytes:null};
 const mime=m[1].toLowerCase(),size=payload.length/4*3-padding;
 return {kind:"binary_candidate",mime,binaryBytes:size,previewCandidate:["image/png","image/jpeg","image/webp","image/gif"].includes(mime)&&size<=PREVIEW_MAX};
}
export function inventory(raw){
 const p=parseLegacy(raw);
 if(p.kind!=="array")return {kind:p.kind,count:p.count,rawBytes:p.rawBytes,binaryBytes:null,rawOnly:null};
 const items=p.entries.map((value,index)=>({index,...classifyEntry(value)}));
 return {kind:p.kind,count:p.count,rawBytes:p.rawBytes,binaryBytes:items.reduce((n,x)=>n+(x.binaryBytes??0),0),rawOnly:items.filter(x=>x.kind==="raw_only").length,items};
}
// Decoder result must come from a trusted, bounded decoder, never a user flag.
export function previewAllowed(entry,decoder){return entry.kind==="binary_candidate"&&entry.previewCandidate===true&&decoder?.verified===true&&decoder.mime===entry.mime&&Number.isSafeInteger(decoder.width)&&Number.isSafeInteger(decoder.height)&&decoder.width>0&&decoder.height>0&&decoder.width*decoder.height<=16000000}
export function rawExport({owner,recordOwner,raw}){if(!owner||owner!==recordOwner)return fail("NOT_FOUND");if(typeof raw!=="string")return fail("SOURCE_UNAVAILABLE");return {ok:true,body:raw,mime:"application/octet-stream",filename:"legacy-attachments.raw"}}
export function manifestGate({sourceCount,verifiedCount,unresolvedCount,sourceBytes,verifiedBytes,hashesMatch,restoreTested,writeFrozen,capacityOK}){return [sourceCount,verifiedCount,unresolvedCount,sourceBytes,verifiedBytes].every(x=>Number.isSafeInteger(x)&&x>=0)&&sourceCount===verifiedCount&&unresolvedCount===0&&sourceBytes===verifiedBytes&&hashesMatch===true&&restoreTested===true&&writeFrozen===true&&capacityOK===true}
export function listSummary(task){const {images,raw,attachmentBody,...summary}=task;return {...summary,legacyAttachmentCount:inventory(images).count}}
export function duplicateTask(task,newId){const {images,raw,attachmentBody,legacyAttachmentCount,legacyAttachmentBytes,id,revision,...fields}=task;return {...fields,id:newId,revision:1,legacyAttachmentCount:0,attachmentsOmitted:true}}
export function quotaPolicy(before,after,limit){if(![before,after,limit].every(n=>Number.isSafeInteger(n)&&n>=0))return false;return after<=limit||after<=before}
export function deletionPlan(record,request,now){
 if(!record||!request.owner||record.owner!==request.owner||record.id!==request.id)return fail("NOT_FOUND");
 if(record.revision!==request.revision)return fail("REVISION_CONFLICT");
 if(!Number.isSafeInteger(now)||now<0)return fail("INVALID_TIME");
 if(request.action==="trash"){if(request.confirmed!==true||record.deletedAt!=null)return fail("CONFIRM_REQUIRED");return {ok:true,record:{...record,revision:record.revision+1,deletedAt:now},releaseBytes:0}}
 if(request.action==="restore"){if(record.deletedAt==null||now>=record.deletedAt+30*86400000)return fail("RETENTION_EXPIRED");if(request.parentAvailable!==true||request.confirmed!==true)return fail("PARENT_OR_CONFIRM_REQUIRED");return {ok:true,record:{...record,deletedAt:null,revision:record.revision+1},releaseBytes:0}}
 if(request.action==="purge"){if(request.online!==true||record.deletedAt==null||request.confirmed!==true||request.typed!=="EXCLUIR")return fail("PERMANENT_CONFIRM_REQUIRED");return {ok:true,record:null,releaseBytes:record.logicalBytes,tombstone:{id:record.id,revision:record.revision+1}}}
 return fail("INVALID_ACTION");
}
