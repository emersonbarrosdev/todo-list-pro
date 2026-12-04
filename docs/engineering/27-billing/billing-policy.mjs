// Policy fixture: not provider authentication, payment processing or a DB.
export const PRICE={monthly:990,annual:7490};
export const QUOTAS={free:{projects:5,tasks:200,notes:100,folders:5,pins:10,lines:500,noteBytes:65536,bytes:10485760},pro:{projects:50,tasks:2000,notes:1000,folders:20,pins:50,lines:5000,noteBytes:524288,bytes:104857600}};
const fail=code=>({ok:false,code}),time=x=>Number.isSafeInteger(x)&&x>=0;
const providers=["stripe","play"],allowed=["active","canceled_until_expiry","grace"],states=["pending",...allowed,"on_hold","paused","expired","revoked","refunded"];
export const empty=()=>({records:[],events:[],jobs:[],revision:0});
export function effective(records,owner,now){
 const rows=owner&&time(now)?records.filter(r=>r.owner===owner&&providers.includes(r.provider)&&r.verified===true&&allowed.includes(r.state)&&time(r.until)&&r.until>now):[];
 return {plan:rows.length?"pro":"free",until:rows.length?Math.max(...rows.map(r=>r.until)):null,duplicate:rows.length>1};
}
export function checkout(c){
 if(!c.owner||!c.online)return fail("AUTH_OR_NETWORK_REQUIRED");
 if(!c.enabled||!c.capacity)return fail("SALES_UNAVAILABLE");
 if(!Object.hasOwn(PRICE,c.period)||!["web","android"].includes(c.platform)||c.provider!==(c.platform==="android"?"play":"stripe"))return fail("INVALID_CHANNEL");
 if(effective(c.records,c.owner,c.now).plan==="pro"||c.records.some(r=>r.owner===c.owner&&["pending","on_hold","paused","grace"].includes(r.state)))return fail("MANAGE_EXISTING");
 if(c.intents.some(i=>i.owner===c.owner&&["reserved","created","uncertain","pending"].includes(i.state)))return fail("PURCHASE_IN_PROGRESS");
 return {ok:true,cents:PRICE[c.period],currency:"BRL"};
}
const scope=(a,b)=>a.provider===b.provider&&a.env===b.env&&a.merchant===b.merchant;
export function reconcile(s,e,r,{writeOK=true}={}){
 if(!e?.authentic||!providers.includes(e.provider)||!e.id||!e.env||!e.merchant)return {...fail("UNVERIFIED_EVENT"),store:s};
 if(s.events.some(x=>scope(x,e)&&x.id===e.id))return {ok:true,replay:true,store:s};
 if(!r?.verified||!scope(r,e)||!r.owner||!r.externalId||!r.bound||!r.productOK||!states.includes(r.state)||!Number.isSafeInteger(r.fence)||r.fence<1)return {...fail("UNVERIFIED_PURCHASE"),store:s};
 if(allowed.includes(r.state)&&(!r.paid||!time(r.until)))return {...fail("PAYMENT_NOT_VERIFIED"),store:s};
 const old=s.records.find(x=>scope(x,r)&&x.externalId===r.externalId);
 if(old&&old.owner!==r.owner)return {...fail("OWNER_MISMATCH"),store:s};
 if(old?.superseded||old&&r.fence<=old.fence)return {...fail("STALE_FETCH"),store:s};
 const previous=r.replaces?s.records.find(x=>scope(x,r)&&x.externalId===r.replaces):null;
 if(r.replaces&&(!previous||previous===old||previous.owner!==r.owner||r.provider!=="play"||!r.linkVerified||!allowed.includes(r.state)))return {...fail("INVALID_REPLACEMENT"),store:s};
 if(!writeOK)return {...fail("WRITE_FAILED"),store:s};
 const row={provider:r.provider,env:r.env,merchant:r.merchant,externalId:r.externalId,owner:r.owner,state:r.state,until:r.until??null,verified:true,fence:r.fence};
 const records=s.records.filter(x=>x!==old).map(x=>x===previous?{...x,state:"revoked",superseded:true}:x);records.push(row);
 const jobs=[...s.jobs];if(row.provider==="play"&&row.state==="active"&&!r.acknowledged&&!jobs.some(j=>scope(j,row)&&j.externalId===row.externalId))jobs.push({...row,state:"ack_pending"});
 return {ok:true,store:{records,events:[...s.events,{provider:e.provider,env:e.env,merchant:e.merchant,id:e.id}],jobs,revision:s.revision+1}};
}
export function quotaOK(plan,before,after){
 const q=QUOTAS[plan];return !!q&&Object.keys(q).every(k=>time(before[k])&&time(after[k])&&(after[k]<=q[k]||after[k]<=before[k]));
}
export function offline({owner,device,access,pro,now,lastSeen}){
 const valid=(g,span)=>g?.verified===true&&g.owner===owner&&g.device===device&&time(g.issued)&&time(g.expires)&&g.issued<=now&&g.expires>now&&g.expires-g.issued<=span;
 if(!owner||!device||!time(now)||!time(lastSeen)||now<lastSeen||!valid(access,7*86400000))return {access:false,plan:"locked"};
 return {access:true,plan:valid(pro,86400000)&&time(pro.providerUntil)&&now<pro.providerUntil&&pro.expires<=access.expires?"pro":"free"};
}
export function net(cents,channel){
 if(!time(cents))return null;
 const fee=channel==="stripe"?Math.round(cents*399/10000)+39+Math.round(cents*70/10000):channel==="asaas"?Math.round(cents*299/10000)+49:channel==="play"?Math.round(cents*15/100):null;
 return fee===null?null:{gross:cents,fee,net:cents-fee};
}
export function projection({users,conversion,annual,web,tax,reserve}){
 if(!time(users)||![conversion,annual,web,tax,reserve].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||tax+reserve>1)return null;
 const pro=users*conversion,gross=pro*((1-annual)*990+annual*7490/12);
 const blend=p=>web*net(PRICE[p],"stripe").net+(1-web)*net(PRICE[p],"play").net;
 const afterFees=pro*((1-annual)*blend("monthly")+annual*blend("annual")/12);
 return {pro,gross,afterFees,contribution:afterFees-gross*(tax+reserve)};
}
