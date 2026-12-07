import { describe, it, expect } from 'vitest';
import { resolveEntitlements, CANDIDATE_TEXT_BYTES, POLICY_VERSION } from './market-entitlements.mjs';
const now=1000;
describe('M01 market entitlements',()=>{
  it('denies unauthenticated and unknown states',()=>{
    for(const input of [null,{}, {state:'active',paidUntil:2000,capacityApproved:true},{verifiedSession:true,state:'unknown'}]) {
      expect(resolveEntitlements(input,now)).toMatchObject({read:false,export:false,growth:false});
    }
  });
  it('requires verified session, valid paid period and approved capacity',()=>{
    for(const state of ['active','canceled']){
      const input={state,verifiedSession:true,paidUntil:2000};
      expect(resolveEntitlements(input,now)).toMatchObject({read:true,growth:false});
      expect(resolveEntitlements({...input,capacityApproved:true},now).growth).toBe(true);
      expect(resolveEntitlements({...input,paidUntil:now},now).growth).toBe(false);
      expect(resolveEntitlements({...input,paidUntil:'2000'},now).growth).toBe(false);
    }
  });
  it('preserves expired legacy read/export without growth',()=>{
    expect(resolveEntitlements({state:'expired',verifiedSession:true,legacyAccount:true,capacityApproved:true},now)).toMatchObject({read:true,export:true,growth:false,legacyImages:true});
    expect(resolveEntitlements({state:'canceled',verifiedSession:true,legacyAccount:true,paidUntil:now},now).read).toBe(true);
  });
  it('preserves expired subscribers and explicitly identified legacy accounts even without capacity',()=>{
    expect(resolveEntitlements({state:'expired',verifiedSession:true},now)).toMatchObject({read:true,export:true,growth:false});
    expect(resolveEntitlements({state:'unknown',verifiedSession:true,legacyAccount:true},now)).toMatchObject({read:true,export:true,growth:false});
  });
  it('requires explicit beta authorization and capacity',()=>{
    const input={state:'beta',verifiedSession:true,capacityApproved:true};
    expect(resolveEntitlements(input,now).growth).toBe(false);
    expect(resolveEntitlements({...input,betaAuthorized:true},now).growth).toBe(true);
  });
  it('keeps deferred capabilities and sales disabled for all states',()=>{
    for(const state of ['active','beta','expired','canceled','demo','unknown']){
      expect(resolveEntitlements({state,verifiedSession:true,paidUntil:2000,betaAuthorized:true,capacityApproved:true},now)).toMatchObject({version:POLICY_VERSION,deleteAutomatically:false,salesEnabled:false,remoteAI:false,remoteTranslation:false,newImages:false,textQuotaBytes:null,candidateTextQuotaBytes:CANDIDATE_TEXT_BYTES});
    }
  });
});
