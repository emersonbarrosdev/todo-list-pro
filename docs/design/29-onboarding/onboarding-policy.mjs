// Synthetic policies, not authentication, payment, storage or support backend.
export const APPROVED={monthly:990,annual:7490,free:{tasks:200,notes:100,projects:5,bytes:10485760}};
export const CANDIDATE={monthly:1490,annual:8990,free:{tasks:50,notes:25,projects:2,bytes:1048576}};
export const goals=["work","study","personal","other"],pains=["scattered","deadlines","context","other"];
export const fresh=()=>({goal:null,pain:null,step:0,dismissed:false,taskSaved:false,noteSaved:false,linkSaved:false});
export function personalize(s,goal,pain){return {...s,goal:goals.includes(goal)?goal:null,pain:pains.includes(pain)?pain:null}}
export function next(s){return {...s,step:Math.min(3,s.step+1)}}
export const skip=s=>({...s,step:3});
export const dismiss=s=>({...s,dismissed:true});
export const reopen=s=>({...s,dismissed:false});
export function progress(s,receipt,owner){if(!receipt?.verified||receipt.owner!==owner||!owner||receipt.durable!==true||receipt.seed===true)return s;
 if(receipt.kind==="task")return {...s,taskSaved:true};
 if(receipt.kind==="note")return {...s,noteSaved:true};
 if(receipt.kind==="link")return {...s,noteSaved:true,linkSaved:true};
 return s}
export const activated=s=>s.taskSaved&&s.noteSaved;
export function route({authenticated,returnTo,existing}){if(!authenticated)return "/auth";if(existing&&typeof returnTo==="string"&&/^\/app\/(?:tasks|notes|calendar|all|settings)(?:\/[a-zA-Z0-9-]+)?$/.test(returnTo))return returnTo;return "/app/tasks"}
export function importPlan({owner,verified,confirmed,source,items,selected,usage,limits,receipt}){
 if(!owner||verified!==true||confirmed!==true||source?.kind!=="demo"||!source.id||!Array.isArray(items)||!Array.isArray(selected)||!usage||!limits)return {ok:false,code:"CONFIRM_REQUIRED"};
 if(receipt?.owner===owner&&receipt.source===source.id&&receipt.verified===true)return {ok:true,replay:true,items:[]};
 if(new Set(selected).size!==selected.length||new Set(items.map(x=>x.id)).size!==items.length)return {ok:false,code:"INVALID_SELECTION"};
 const chosen=selected.map(id=>items.find(x=>x.id===id));
 if(chosen.some(x=>!x||x.origin!=="user"||!["task","note"].includes(x.kind)||x.saved!==true||typeof x.text!=="string"||!x.text.trim()||[...x.text].length>(x.kind==="task"?160:500)))return {ok:false,code:"INVALID_CONTENT"};
 const t=chosen.filter(x=>x.kind==="task").length,n=chosen.length-t;
 if(![usage.tasks,usage.notes,limits.tasks,limits.notes].every(x=>Number.isSafeInteger(x)&&x>=0)||usage.tasks+t>limits.tasks||usage.notes+n>limits.notes)return {ok:false,code:"QUOTA"};
 // Fresh IDs and full byte/relationship validation belong to transactional domain service.
 return {ok:true,items:chosen.map(x=>({sourceId:x.id,kind:x.kind,text:x.text}))}
}
export function support(intent,{authenticated=false}={}){
 const publicTopics=["faq","product","login_help","refund_policy","contact","bug"];
 const privateTopics=["email_change","reset_onboarding","renewal","upgrade","refund","restore_purchase","export","delete_account"];
 if(publicTopics.includes(intent))return {mode:intent==="bug"?"ticket_preview":"guide",access:"public"};
 if(!privateTopics.includes(intent))return {mode:"human_review",access:"public"};
 if(!authenticated)return {mode:"authenticate",access:"private"};
 if(intent==="refund")return {mode:"human_review",access:"private"};
 return {mode:"secure_route",access:"private"} // no mutation tool
}
export function metric(event,props,consent){const allowed=["onboarding_started","onboarding_skipped","demo_action","signup_clicked","first_task_saved","first_note_saved","first_note_linked","onboarding_dismissed"];return consent===true&&allowed.includes(event)&&props&&Object.keys(props).sort().join(",")==="locale,platform"&&["pt-BR","en","es"].includes(props.locale)&&["web","android"].includes(props.platform)?{event,...props}:null}
export function pricing(monthly,annual){if(!Number.isSafeInteger(monthly)||!Number.isSafeInteger(annual)||monthly<=0||annual<=0||annual>monthly*12)return null;return {monthly,annual,savings:monthly*12-annual,percent:(1-annual/(monthly*12))*100,equivalent:annual/12,playAnnualNet:annual-Math.round(annual*.15),stripeAnnualNet:annual-Math.round(annual*.0399)-39-Math.round(annual*.007)}}
