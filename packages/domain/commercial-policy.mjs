// Commercial policy T30: reference shared module. Authorization must use trusted server context.
const catalog={version:"2026-12-04-t30",currency:"BRL",monthly:1490,annual:8990,free:{tasks:25,notes:3,projects:2,folders:5,pins:10,lines:500,noteBytes:65536,bytes:1048576},pro:{tasks:2000,notes:1000,projects:50,folders:20,pins:50,lines:5000,noteBytes:524288,bytes:104857600}};
export const COMMERCIAL=Object.freeze({...catalog,free:Object.freeze(catalog.free),pro:Object.freeze(catalog.pro)});
export const PRO_FEATURES=Object.freeze(["kanban","dark","purple","neo","starpulse","history","saved_filters","advanced_calendar","advanced_recurrence","advanced_reminders","translation","assistant","statistics","templates"]);
export function permitted(feature,plan,ready){return ["free","pro"].includes(plan)&&ready===true&&(["list","light","notes","tasks","projects","sync","offline","export","basic_calendar","support","accessibility"].includes(feature)||plan==="pro"&&PRO_FEATURES.includes(feature))}
export function quota(plan,before,after){const q=COMMERCIAL[plan];return !!before&&!!after&&["free","pro"].includes(plan)&&Object.keys(q).every(k=>Number.isSafeInteger(before[k])&&before[k]>=0&&Number.isSafeInteger(after[k])&&after[k]>=0&&(after[k]<=q[k]||after[k]<=before[k]))}
export function view(plan,wanted={},systemDark=false){return {theme:plan==="pro"&&["dark","purple","neo","starpulse"].includes(wanted.theme)?wanted.theme:plan==="pro"&&wanted.theme==="system"&&systemDark?"dark":"light",layout:plan==="pro"&&wanted.layout==="kanban"?"kanban":"list"}}
export function price(){return {savings:COMMERCIAL.monthly*12-COMMERCIAL.annual,discount:1-COMMERCIAL.annual/(COMMERCIAL.monthly*12),equivalent:COMMERCIAL.annual/12}}

export function effectivePlan(owner,snapshot,now){
 if(typeof owner!=="string"||!owner||!Number.isSafeInteger(now)||now<0||snapshot?.verified!==true||snapshot.owner!==owner||snapshot.policyVersion!==COMMERCIAL.version||snapshot.plan!=="pro"||!["active","canceled_until_expiry","grace"].includes(snapshot.state)||!Number.isSafeInteger(snapshot.validUntil)||snapshot.validUntil<=now)return "free";
 return "pro";
}
export function authorize({owner,snapshot,now,feature,ready}={}){return typeof owner==="string"&&owner.length>0&&snapshot?.verified===true&&snapshot.owner===owner&&permitted(feature,effectivePlan(owner,snapshot,now),ready)}
export function offer(period,cents,currency){return ["monthly","annual"].includes(period)&&currency===COMMERCIAL.currency&&Number.isSafeInteger(cents)&&cents===COMMERCIAL[period]}
export function migrationView({owner,snapshot,now,wanted,usage}){
 const plan=effectivePlan(owner,snapshot,now),q=COMMERCIAL[plan];
 if(!usage||!Object.keys(q).every(k=>Number.isSafeInteger(usage[k])&&usage[k]>=0))return {ok:false,code:"USAGE_INVALID"};
 return {ok:true,plan,effective:view(plan,wanted),desired:{...wanted},excess:Object.keys(q).filter(k=>usage[k]>q[k]),usage:{...usage}};
}
