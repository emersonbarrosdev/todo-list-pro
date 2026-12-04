import { THEMES,defaults,normalize,canUsePro,effective,preview,prepareSave,appearance,reconcile,bootstrapHint } from "./appearance.mjs";
export function runChecks(tokens,css) {
 const checks=[];const check=(name,fn)=>{if(!fn())throw Error(name);checks.push(name)};
 const n=1000,a="test-a",e={owner:a,plan:"pro",state:"active",validUntil:2000},f={owner:a,plan:"free",state:"free",validUntil:2000};
 const d=defaults(), p={...d,theme:"purple",lastFree:"dark",lastPro:"purple"};
 check("five themes and plan parity",()=>JSON.stringify(THEMES)===JSON.stringify(Object.fromEntries(Object.entries(tokens.themes).map(([k,v])=>[k,v.plan]))));
 for(const [id,t] of Object.entries(tokens.themes)){
   check("CSS token parity "+id,()=>{const b=css.split('[data-theme="'+id+'"] {')[1]?.split("}")[0]||"";return Object.entries(t).filter(([k])=>!["label","plan"].includes(k)).every(([k,v])=>b.includes("--nv-"+k.replace(/[A-Z]/g,m=>"-"+m.toLowerCase())+": "+v+";"))});
 }
 check("system defaults light",()=>effective(d,f,a,n,false)==="light");
 check("system follows dark",()=>effective(d,f,a,n,true)==="dark");
 check("explicit light ignores system",()=>effective({...d,theme:"light"},f,a,n,true)==="light");
 check("invalid values normalized",()=>JSON.stringify(normalize({theme:"bad",density:"bad",textScale:999,motion:"bad"}))===JSON.stringify(d));
 check("active PRO",()=>canUsePro(e,a,n)&&effective(p,e,a,n)==="purple");
 check("canceled but still paid",()=>canUsePro({...e,state:"canceled_until_expiry"},a,n));
 check("grace only within validated window",()=>canUsePro({...e,state:"grace"},a,n)&&!canUsePro({...e,state:"grace"},a,2000));
 check("expired",()=>!canUsePro(e,a,2000)&&effective(p,e,a,2000)==="dark");
 check("revoked",()=>!canUsePro({...e,state:"revoked"},a,n));
 check("pending and on hold",()=>!canUsePro({...e,state:"pending"},a,n)&&!canUsePro({...e,state:"on_hold"},a,n));
 check("unknown entitlement",()=>!canUsePro(null,a,n)&&effective(p,null,a,n)==="dark");
 check("other account denied",()=>!canUsePro(e,"test-b",n)&&!canUsePro(e,null,n));
 check("invalid expiry denied",()=>!canUsePro({...e,validUntil:Infinity},a,n));
 check("free preview no mutation",()=>preview(d,{theme:"neo"}).theme==="neo"&&d.theme==="system");
 check("free save PRO rejected",()=>!prepareSave(d,preview(d,{theme:"neo"}),f,a,n).ok);
 check("expired during preview rejected",()=>!prepareSave(d,preview(d,{theme:"neo"}),e,a,2000).ok);
 check("PRO save preserves free fallback",()=>{const r=prepareSave({...d,theme:"dark"},preview({...d,theme:"dark"},{theme:"neo"}),e,a,n);return r.ok&&r.value.lastFree==="dark"&&r.value.lastPro==="neo"});
 check("free can save accessibility after downgrade",()=>{const r=prepareSave(p,preview(p,{textScale:125,motion:"reduce"}),f,a,n);return r.ok&&r.value.theme==="purple"&&r.value.textScale===125&&effective(r.value,f,a,n)==="dark"});
 check("downgrade keeps remembered PRO",()=>effective(p,f,a,n)==="dark"&&p.lastPro==="purple");
 check("renewal restores saved preferred PRO",()=>effective(p,e,a,n)==="purple");
 check("explicit free choice prevents surprise PRO restoration",()=>{const r=prepareSave(p,preview(p,{theme:"light"}),f,a,n);return r.ok&&r.value.lastPro==="purple"&&effective(r.value,e,a,n)==="light"});
 check("system fallback after downgrade",()=>effective({...p,lastFree:"system"},f,a,n,true)==="dark");
 check("OS reduced motion cannot be overridden",()=>appearance(d,f,a,n,{reduceMotion:true}).reduceMotion);
 check("manual reduced motion",()=>appearance({...d,motion:"reduce"},f,a,n,{}).reduceMotion);
 check("touch target remains 48 compact",()=>appearance({...d,density:"compact"},f,a,n,{coarse:true}).targetPx===48);
 check("narrow viewport target 48",()=>appearance(d,f,a,n,{narrow:true}).targetPx===48);
 check("desktop target 36",()=>appearance(d,f,a,n,{}).targetPx===36);
 const local={owner:a,revision:2,value:p},remote={owner:a,revision:3,value:{...d,theme:"light"}};
 check("remote newer applies only clean",()=>reconcile({owner:a,local,remote}).kind==="apply");
 check("pending save preserved",()=>reconcile({owner:a,local,remote,pending:true}).kind==="conflict");
 check("dirty preview preserved",()=>reconcile({owner:a,local,remote,dirty:true}).kind==="conflict");
 check("stale remote ignored",()=>reconcile({owner:a,local,remote:{...remote,revision:1}}).kind==="ignore-stale");
 check("same revision same content",()=>reconcile({owner:a,local,remote:local}).kind==="same");
 check("same revision different content conflict",()=>reconcile({owner:a,local,remote:{...remote,revision:2}}).kind==="conflict");
 check("different owner rejected",()=>reconcile({owner:a,local,remote:{...remote,owner:"b"}}).kind==="reject");
 check("bootstrap hint free only",()=>{const h=bootstrapHint(p);return h.theme==="dark"&&!Object.hasOwn(h,"lastPro")&&!Object.hasOwn(h,"owner")});
 check("bootstrap invalid input fallback",()=>bootstrapHint({theme:"invalid"}).theme==="system");
 check("cancel preview leaves saved state unchanged",()=>{const draft=preview(p,{theme:"neo"});return draft.theme==="neo"&&effective(p,e,a,n)==="purple"});
 const lum=h=>{const c=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
 const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 for(const [id,t] of Object.entries(tokens.themes))check("contrast "+id,()=>["bg","surface","raised"].every(b=>["text","muted","accent","success","info","warning","danger","neutral"].every(k=>ratio(t[k],t[b])>=4.5)&&["control","focus","primary","hover"].every(k=>ratio(t[k],t[b])>=3))&&["primary","hover"].every(k=>ratio(t.onPrimary,t[k])>=4.5)&&ratio(t.focus,t.onPrimary)>=3);
 return checks;
}

import fs from "node:fs";
const tokens=JSON.parse(fs.readFileSync(new URL("../11-design-system/tokens.json",import.meta.url),"utf8"));
const css=fs.readFileSync(new URL("../11-design-system/tokens.css",import.meta.url),"utf8");
const results=runChecks(tokens,css);for(const name of results)console.log("PASS "+name);console.log(results.length+" checks passed");
