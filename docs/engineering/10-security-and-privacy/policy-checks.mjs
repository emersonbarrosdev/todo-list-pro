// Isolated policy examples only. Does not implement cryptography, real auth, DB or API.
function runPolicyChecks(){
 const tests=[];const check=(name,f)=>{if(!f())throw new Error(name);tests.push(name)};
 // Toy model after cryptographic verification, not JWT decoder/verifier.
 const cfg={issuer:"https://issuer.example",audience:"nottiva-test",azp:"https://app.example",now:1000};
 const valid={verified:true,iss:cfg.issuer,sub:"a",exp:1100,nbf:900,azp:cfg.azp,aud:cfg.audience,mock:false};
 const allowSession=c=>c.verified===true&&!c.mock&&c.iss===cfg.issuer&&typeof c.sub==="string"&&c.sub.trim()!==""&&Number.isFinite(c.exp)&&c.exp>cfg.now&&Number.isFinite(c.nbf)&&c.nbf<=cfg.now&&c.azp===cfg.azp&&c.aud===cfg.audience;
 const owner=(session,row)=>allowSession(session)&&row.owner===session.sub;
 const allowedPatch=p=>Object.keys(p).every(k=>["title","description","status"].includes(k));
 const remote=(r)=>r.plan==="pro"&&r.approvedProvider===true&&r.explicit===true&&r.secretDetected===false&&r.remaining>0&&r.globalRemaining>0&&r.billable===false&&r.provider!=="gemini-free";
 check("valid verified claim fixture",()=>allowSession(valid));
 check("unverified signature flag rejected",()=>!allowSession({...valid,verified:false}));
 check("wrong issuer rejected",()=>!allowSession({...valid,iss:"https://other.example"}));
 check("expired claim rejected",()=>!allowSession({...valid,exp:1000}));
 check("future nbf rejected",()=>!allowSession({...valid,nbf:1100}));
 check("missing subject rejected",()=>!allowSession({...valid,sub:""}));
 check("wrong azp rejected",()=>!allowSession({...valid,azp:"https://other.example"}));
 check("missing azp rejected for Web fixture",()=>!allowSession({...valid,azp:undefined}));
 check("wrong audience rejected",()=>!allowSession({...valid,aud:"other"}));
 check("mock rejected",()=>!allowSession({...valid,mock:true}));
 check("cross-account denied",()=>owner(valid,{owner:"a"})&&!owner(valid,{owner:"b"}));
 check("mass assignment denied",()=>allowedPatch({title:"test"})&&!allowedPatch({plan:"pro"})&&!allowedPatch({owner:"b"}));
 const request={plan:"pro",approvedProvider:true,explicit:true,secretDetected:false,remaining:1,globalRemaining:1,billable:false,provider:"approved-test"};
 check("approved remote request allowed",()=>remote(request));
 check("free remote denied",()=>!remote({...request,plan:"free"}));
 check("no explicit action denied",()=>!remote({...request,explicit:false}));
 check("unapproved provider denied",()=>!remote({...request,approvedProvider:false}));
 check("detected secret denied",()=>!remote({...request,secretDetected:true}));
 check("quota and global ceiling denied",()=>!remote({...request,remaining:0})&&!remote({...request,globalRemaining:0}));
 check("billable fallback denied",()=>!remote({...request,billable:true}));
 check("Gemini Free real content denied",()=>!remote({...request,provider:"gemini-free"}));
 return tests;
}
const result=runPolicyChecks();
for(const name of result) console.log('PASS '+name);
console.log(result.length+' checks passed');
