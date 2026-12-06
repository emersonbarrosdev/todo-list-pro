import assert from 'node:assert/strict';
const states=['planned','in_progress','review','integrated','integrated_with_reservations'];
const done=m=>['integrated','integrated_with_reservations'].includes(m.status);
const validRef=r=>typeof r==='string'&&r.endsWith('.md')&&!/^(?:[a-z]+:|\/|\\)/i.test(r)&&!r.includes('\\')&&r.trim()===r;
export function validateBacklog(b,exists,release){
 assert.equal(typeof b.releaseReady,'boolean');assert.deepEqual(b.modules.map(m=>m.id),Array.from({length:13},(_,i)=>'M'+String(i).padStart(2,'0')));
 assert.equal(b.modules[0].status,'integrated_with_reservations');assert.equal(b.modules[0].evidence,'../33-quality-baseline/owner-approval.md');assert.ok(exists(b.modules[0].evidence));
 const seen=new Map();
 for(const m of b.modules){
  assert.ok(states.includes(m.status),'Invalid status '+m.id);
  assert.ok(Array.isArray(m.dependsOn)&&new Set(m.dependsOn).size===m.dependsOn.length&&m.dependsOn.every(d=>seen.has(d)),'Invalid dependencies '+m.id);
  assert.ok(validRef(m.prompt)&&exists(m.prompt),'Missing prompt '+m.id);
  if(m.status!=='planned'){
   assert.ok(m.dependsOn.every(d=>done(seen.get(d))),'Dependencies not integrated '+m.id);
   if(m.id!=='M00'){
    assert.ok(validRef(m.evidence)&&exists(m.evidence),'Missing evidence '+m.id);
    if(done(m))assert.ok(validRef(m.ownerApproval)&&exists(m.ownerApproval),'Missing owner approval '+m.id);
   }
  }
  seen.set(m.id,m);
 }
 if(b.releaseReady)assert.ok(b.modules.every(done)&&release.releaseReady===true&&release.gates.every(g=>g.status==='passed'&&g.evidence),'Release not ready');
}
