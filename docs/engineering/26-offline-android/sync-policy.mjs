// Synthetic single-resource sync reference. No real auth, crypto, storage or D1.
const clone=x=>JSON.parse(JSON.stringify(x)), fail=code=>({ok:false,code}), key=(a,b)=>JSON.stringify([a,b]);
export const client=owner=>({owner,cursor:0,remote:{},drafts:{},queue:[],conflicts:{},staging:false});
export const server=()=>({seq:0,rows:{},receipts:{},events:[],floor:{},retired:{}});
export function edit(c,id,body){const n=clone(c);n.drafts[id]=body;return n}
export function save(c,id,opId,{diskOK=true,kind="upsert"}={}){
 if(!diskOK)return {...fail("LOCAL_WRITE_FAILED"),client:c};
 if(!c.owner||!id||!opId||c.queue.some(o=>o.opId===opId)||c.conflicts[id]||!["upsert","delete"].includes(kind)||kind==="upsert"&&!Object.hasOwn(c.drafts,id))return {...fail("INVALID_SAVE"),client:c};
 const n=clone(c),prev=n.queue.filter(o=>o.id===id).at(-1);
 n.queue.push({owner:c.owner,id,opId,kind,body:kind==="delete"?null:n.drafts[id],base:prev?null:n.remote[id]?.rev??0,depends:prev?.opId??null,state:prev?"waiting":"ready"});
 if(kind==="upsert")delete n.drafts[id];return {ok:true,client:n};
}
export function prepare(c,opId){const n=clone(c),o=n.queue.find(x=>x.opId===opId);if(!o||!["ready","sent"].includes(o.state)||o.base==null||n.conflicts[o.id])return {...fail("NOT_READY"),client:c};o.state="sent";return {ok:true,client:n,op:clone(o)}}
const digest=o=>JSON.stringify([o.id,o.kind,o.base,o.body]);
export function commit(s,owner,o,{validWindow=true,quotaOK=true,writeOK=true}={}){
 if(!o||!owner||owner!==o.owner)return {...fail("NOT_FOUND"),server:s};
 if(!validWindow)return {...fail("RESYNC_REQUIRED"),server:s};
 if(!o.id||!o.opId||!Number.isSafeInteger(o.base)||o.base<0||!["upsert","delete"].includes(o.kind)||o.kind==="upsert"&&typeof o.body!=="string"||o.kind==="delete"&&o.body!==null)return {...fail("INVALID_OPERATION"),server:s};
 const rk=key(owner,o.opId),ek=key(owner,o.id),old=s.receipts[rk],r=s.rows[ek];
 if(old)return old.digest===digest(o)?{ok:true,server:s,ack:clone(old.ack),replay:true}:{...fail("IDEMPOTENCY_MISMATCH"),server:s};
 if(s.retired[ek]||r?.deleted||o.base!==(r?.rev??0)||o.kind==="delete"&&!r)return {...fail("REVISION_CONFLICT"),server:s,remote:r?clone(r):null};
 if(!quotaOK||!writeOK)return {...fail(quotaOK?"SERVER_WRITE_FAILED":"QUOTA_EXCEEDED"),server:s};
 const n=clone(s),row={owner,id:o.id,rev:o.base+1,body:o.body,deleted:o.kind==="delete"};n.rows[ek]=row;n.seq++;
 const ack={owner,opId:o.opId,id:o.id,row:clone(row),seq:n.seq};n.events.push({seq:n.seq,...clone(row)});n.receipts[rk]={digest:digest(o),ack};return {ok:true,server:n,ack:clone(ack)};
}
export function ack(c,a,{diskOK=true}={}){
 if(!diskOK)return {...fail("LOCAL_WRITE_FAILED"),client:c};
 const o=c.queue.find(x=>x.opId===a.opId);
 if(!o||o.state!=="sent"||a.owner!==c.owner||a.row?.owner!==c.owner||a.id!==o.id||a.row.id!==o.id||a.row.rev!==o.base+1||a.row.body!==o.body||a.row.deleted!==(o.kind==="delete"))return {...fail("INVALID_ACK"),client:c};
 const n=clone(c),known=n.remote[o.id];if(!known||known.rev<=a.row.rev)n.remote[o.id]=clone(a.row);
 n.queue=n.queue.filter(x=>x.opId!==o.opId);const next=n.queue.find(x=>x.depends===o.opId);
 if(next){next.base=a.row.rev;next.depends=null;next.state="ready";if(known&&known.rev>a.row.rev)n.conflicts[o.id]={local:n.queue.filter(x=>x.id===o.id).at(-1).body,remote:clone(known)}}
 return {ok:true,client:n};
}
export function page(s,owner,cursor,limit=50){
 if(!Number.isSafeInteger(cursor)||cursor<0||cursor>s.seq||cursor<(s.floor[owner]??0))return fail("RESYNC_REQUIRED");
 if(!Number.isInteger(limit)||limit<1||limit>100)return fail("INVALID_LIMIT");
 const high=s.seq,all=s.events.filter(e=>e.owner===owner&&e.seq>cursor&&e.seq<=high),events=all.slice(0,limit);
 return {ok:true,owner,from:cursor,next:all.length>limit?events.at(-1).seq:high,events:clone(events)};
}
export function pull(c,p,{diskOK=true}={}){
 if(!diskOK)return {...fail("LOCAL_WRITE_FAILED"),client:c};
 if(!p.ok||p.owner!==c.owner||p.from!==c.cursor||!Number.isSafeInteger(p.next)||p.next<c.cursor||!Array.isArray(p.events)||p.events.some((e,i)=>e.owner!==c.owner||!Number.isSafeInteger(e.seq)||e.seq<=c.cursor||e.seq>p.next||i>0&&e.seq<=p.events[i-1].seq))return {...fail("INVALID_PAGE"),client:c};
 const n=clone(c);for(const e of p.events){const old=n.remote[e.id];if(old&&old.rev>=e.rev)continue;const {seq,...r}=e;n.remote[e.id]=r;const h=n.queue.find(o=>o.id===e.id);
 if(h&&h.state!=="sent"&&h.base!==e.rev)n.conflicts[e.id]={local:n.queue.filter(o=>o.id===e.id).at(-1).body,remote:clone(r)};
 }n.cursor=p.next;return {ok:true,client:n};
}
export function conflict(c,opId,remote){const o=c.queue.find(x=>x.opId===opId);if(!o||remote&&remote.owner!==c.owner)return {...fail("INVALID_CONFLICT"),client:c};const n=clone(c);n.conflicts[o.id]={local:n.queue.filter(x=>x.id===o.id).at(-1).body,remote:clone(remote)};if(remote)n.remote[o.id]=clone(remote);return {ok:true,client:n}}
export function resolve(c,id,choice,newId,{confirmed=false}={}){
 if(!confirmed||!c.conflicts[id]||!["remote","reapply"].includes(choice))return {...fail("CONFIRM_REQUIRED"),client:c};
 const v=c.conflicts[id];if(choice==="reapply"&&(!v.remote||v.remote.deleted||v.local===null||!newId||c.queue.some(o=>o.opId===newId)))return {...fail("COPY_REQUIRED"),client:c};
 const n=clone(c);n.queue=n.queue.filter(o=>o.id!==id);delete n.conflicts[id];if(choice==="reapply")n.queue.push({owner:c.owner,id,opId:newId,kind:"upsert",body:v.local,base:v.remote.rev,depends:null,state:"ready"});return {ok:true,client:n};
}
export function startResync(c){return {...clone(c),staging:true}}
export function finishResync(c,rows,high,{verified=false,diskOK=true}={}){
 if(!diskOK||!verified||!c.staging||!Number.isSafeInteger(high)||high<c.cursor||!Array.isArray(rows)||rows.some(r=>r.owner!==c.owner)||new Set(rows.map(r=>r.id)).size!==rows.length)return {...fail("RESYNC_INCOMPLETE"),client:c};
 const n=clone(c);n.remote=Object.fromEntries(rows.map(r=>[r.id,clone(r)]));n.cursor=high;n.staging=false;for(const o of n.queue)o.state="reconcile";return {ok:true,client:n};
}
export function status(c,id){if(c.conflicts[id])return "conflict";if(Object.hasOwn(c.drafts,id))return "draft";if(c.queue.some(o=>o.id===id&&o.state==="reconcile"))return "review";if(c.queue.some(o=>o.id===id&&o.state==="sent"))return "syncing";if(c.queue.some(o=>o.id===id))return "local_saved";return c.remote[id]?"synced":"none"}
export function retry(code,attempt){if(code===401)return "reauth";if(code===409)return "review";if(code===410)return "resync";if([403,413,422].includes(code))return "review";if(code===429||code>=500||code===0)return attempt<3?"bounded_retry":"manual";return "manual"}
export function offlineAccess({owner,grant,now,lastSeen,firstOnline,unlocked}){return !!owner&&firstOnline===true&&unlocked===true&&grant?.owner===owner&&grant.verified===true&&Number.isFinite(now)&&Number.isFinite(lastSeen)&&Number.isFinite(grant.validUntil)&&now>=lastSeen&&now<grant.validUntil}
