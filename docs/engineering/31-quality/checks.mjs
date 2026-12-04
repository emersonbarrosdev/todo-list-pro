import {COMMERCIAL,PRO_FEATURES,permitted,quota,view,price,effectivePlan,authorize,offer,migrationView} from "../../../packages/domain/commercial-policy.mjs";
export function runChecks(){
 const r=[],c=(n,x)=>{if(!x)throw Error(n);r.push(n)};
 const q=COMMERCIAL.free,now=1000,e={verified:true,owner:"a",policyVersion:COMMERCIAL.version,plan:"pro",state:"active",validUntil:2000},grant=x=>effectivePlan("a",x,now);
 c("immutable catalog",Object.isFrozen(COMMERCIAL)&&Object.isFrozen(q)&&Object.isFrozen(PRO_FEATURES));
 c("approved price",offer("monthly",1490,"BRL")&&offer("annual",8990,"BRL"));c("old price rejected",!offer("monthly",990,"BRL")&&!offer("annual",7490,"BRL"));c("currency rejected",!offer("annual",8990,"USD"));c("invalid period rejected",!offer("version",0,"BRL"));
 c("price math",price().savings===8890&&Math.round(price().discount*1000)===497&&Math.round(price().equivalent)===749);
 c("active grant",grant(e)==="pro");c("no grant",grant(null)==="free");c("false verification",grant({...e,verified:false})==="free");c("cross owner",grant({...e,owner:"b"})==="free");c("stale version",grant({...e,policyVersion:"old"})==="free");c("exact expiry",grant({...e,validUntil:now})==="free");c("invalid expiry",grant({...e,validUntil:NaN})==="free");
 for(const s of ["pending","on_hold","revoked","refunded","paused","expired"])c(s+" denies",grant({...e,state:s})==="free");
 for(const s of ["canceled_until_expiry","grace"])c(s+" valid",grant({...e,state:s})==="pro");
 c("no authenticated owner",!authorize({owner:"",snapshot:e,now,feature:"list",ready:true}));c("paid auth",authorize({owner:"a",snapshot:e,now,feature:"kanban",ready:true}));c("wrong owner cannot use free private feature",!authorize({owner:"b",snapshot:e,now,feature:"notes",ready:true}));c("unready pro feature",!authorize({owner:"a",snapshot:e,now,feature:"assistant",ready:false}));
 c("free list",permitted("list","free",true));c("free dark denied",!permitted("dark","free",true));c("free system dark resolves light",view("free",{theme:"system",layout:"kanban"},true).theme==="light");c("pro system dark",view("pro",{theme:"system"},true).theme==="dark");c("no implicit board",view("free",{layout:"kanban"}).layout==="list");
 const old={...q,tasks:200,notes:100,projects:5,bytes:10485760},wanted={theme:"dark",layout:"kanban"},m=migrationView({owner:"a",snapshot:{...e,state:"expired"},now,wanted,usage:old});
 c("migration read-only projection",m.ok&&m.plan==="free"&&m.effective.theme==="light"&&m.effective.layout==="list"&&m.desired.theme==="dark"&&m.usage.tasks===200&&old.tasks===200);
 c("excess flags",m.excess.sort().join(",")==="bytes,notes,projects,tasks");c("restore preferred PRO",migrationView({owner:"a",snapshot:e,now,wanted,usage:old}).effective.layout==="kanban");
 c("keep exceeded dimensions",quota("free",old,old));c("reduce exceeded",quota("free",old,{...old,tasks:199,notes:99}));c("reject growth independent",!quota("free",old,{...old,tasks:199,notes:101}));c("exact quota",quota("free",{...q,tasks:24},q));c("new quota overflow",!quota("free",q,{...q,tasks:26}));c("missing usage rejected",!quota("free",null,q));c("invalid migration usage",!migrationView({owner:"a",snapshot:e,now,wanted,usage:{...old,bytes:-1}}).ok);
 return r;
}
const r=runChecks();for(const n of r)console.log("PASS "+n);console.log(r.length+" checks passed");
