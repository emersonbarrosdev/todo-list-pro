import assert from "node:assert/strict";
import {validateGates} from "../../../scripts/quality-identity-policy.mjs";
export function validateStrategy({z,m,u,b,g,files,prompts,assets,manifest}){
 const c=m.commercial;const yes=(v,n)=>assert.ok(v,n);
 yes(c.currency==="BRL"&&c.plan==="single_monthly"&&c.introCents===599&&c.introPaidMonths===3&&c.regularCents===998,"price");
 for(const k of ["annualEnabled","permanentFree","proTier","trialCloud","salesEnabled"])assert.equal(c[k],false,k);
 for(const k of ["local","synthetic"])assert.equal(c.demo[k],true,k);
 for(const k of ["registration","card","clerk","d1"])assert.equal(c.demo[k],false,k);
 for(const f of [z.features,m.features]){for(const k of ["remoteGenerativeAI","remoteTranslation","newImageAttachments"])assert.equal(f[k],false,k);assert.equal(f.legacyImageReadExport,true);}
 for(const k of ["kvPilot","r2"])assert.equal(z.features[k],false,k);
 for(const k of ["providerActivation","automaticUpgrade","dualWrite"])assert.equal(m.infra[k],false,k);
 for(const k of ["providerActivation","automaticUpgrade","paidFallback"])assert.equal(z.budget[k],false,k);
 assert.equal(m.infra.recurringBRL,0);assert.equal(z.budget.recurringBRL,0);assert.equal(m.infra.supabase,"alternative_only_pending_specific_approval");
 assert.equal(c.textQuotaCandidateBytes,2097152);assert.equal(u.architecture.quotaCandidateBytes,c.textQuotaCandidateBytes);assert.equal(c.retentionPolicy,"pending_owner_definition_no_auto_delete");yes(c.quotaSubjectToHomologation&&c.legacyPreserved&&c.expiredReadExport,"legacy rights");
 for(const x of [m.infra.thresholds,z.capacity.thresholds])assert.deepEqual(x,[60,80,90]);assert.equal(m.beta.initialPaidCeiling,50);assert.equal(m.beta.capacityRequired,true);assert.equal(m.beta.min,15);assert.equal(m.beta.max,20);
 // Actual gate progression is validated structurally; the dedicated T33 freeze still requires all pending.
 // Planning-only contracts below do not grant release authority.
 validateGates(g);
 for(const x of [m,z,u]){assert.equal(x.release.implementationAuthorized,false);assert.equal(x.release.deployAuthorized,false);assert.equal(x.release.ready,false);assert.equal(x.release.pendingGates,g.gates.length);}assert.equal(u.release.externalActivationAuthorized,false);
 assert.equal(z.supersededBy.version,m.version);assert.deepEqual(z.supersededBy.scopes,["commercial","beta","features.localProductivity"]);assert.deepEqual(m.supersedesPlanning,z.supersededBy.scopes.map(s=>z.version+":"+s));
 for(const k of ["planningRevision","marketRevision","experienceRevision"]){assert.equal(b[k].implementationAuthorized,false);for(const [key,v] of Object.entries(b[k]))if(["reference","contract","architecture","agentGuide","infrastructure"].includes(key))yes(files.includes(v),"reference "+v);}
 assert.equal(prompts.length,13);for(const p of prompts){for(const x of ["emersonbarrosdev/nottiva","market-policy.json","product-experience.md","architecture-review.md","strategy-authority.md"])yes(p.includes(x),"prompt missing "+x);yes(!/emersonbarrosdev\/todo-list-pro|R\$\s*599\b|1490\/8990|Free semanal PRO|não liberar tema Dark gratuito|Kanban PRO|templates PRO|teto textual PRO 10MiB/.test(p),"obsolete prompt");}
 for(const module of b.modules.filter(x=>x.id!=="M00"))for(const field of ["marketScope","experienceScope","zeroCostScope"])yes(typeof module[field]==="string"&&module[field].trim().length>0,module.id+" "+field);
 const lum=h=>{const a=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];};
 assert.equal(manifest.assets.length,10);assert.equal(assets.length,10);for(const a of manifest.assets){const s=assets.find(v=>v.name===a.file)?.content;yes(typeof s==="string","missing SVG");yes(Buffer.byteLength(s)<=20480&&!/<(?:script|foreignObject|image|use|style)\b|\bon[a-z]+\s*=|javascript:|data:|@import|url\(|https?:\/\//i.test(s.replace('xmlns="http://www.w3.org/2000/svg"',"")),"unsafe SVG");yes(s.includes('viewBox="'+a.viewBox+'"'),"viewBox");if(a.foreground){yes(s.includes('stroke="'+a.foreground+'"')&&s.includes('fill="'+a.background+'"'),"palette");const x=lum(a.foreground),y=lum(a.background);yes((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=3,"contrast");}else yes(s.includes('stroke="currentColor"'),"semantic ink");}
}
export function negativeStrategyTests(input){
 // Use an explicit pending fixture for negative gate mutations even after authorized future progress.
 input={...input,g:{...structuredClone(input.g),releaseReady:false,gates:input.g.gates.map(x=>({...x,status:"pending",evidence:null}))}};
 const cases=[];const add=(name,fn,expected)=>cases.push([name,fn,expected]);
 for(const [k,v] of Object.entries({currency:"USD",plan:"free",introCents:598,introPaidMonths:4,regularCents:999,annualEnabled:true,permanentFree:true,proTier:true,trialCloud:true,salesEnabled:true,textQuotaCandidateBytes:1,retentionPolicy:"auto_delete"}))add(k,x=>x.m.commercial[k]=v);
 for(const k of ["local","synthetic","registration","card","clerk","d1"])add("demo "+k,x=>x.m.commercial.demo[k]=!x.m.commercial.demo[k]);
 for(const n of ["m","z"])for(const k of ["remoteGenerativeAI","remoteTranslation","newImageAttachments","legacyImageReadExport"])add(n+k,x=>x[n].features[k]=!x[n].features[k]);
 for(const k of ["providerActivation","automaticUpgrade","dualWrite"])add(k,x=>x.m.infra[k]=true);
 for(const k of ["providerActivation","automaticUpgrade","paidFallback"])add("budget "+k,x=>x.z.budget[k]=true);
 add("paid",x=>x.m.infra.recurringBRL=1);add("supabase",x=>x.m.infra.supabase="active");add("quota",x=>x.u.architecture.quotaCandidateBytes=0);add("threshold",x=>x.z.capacity.thresholds=[100]);add("ceiling",x=>x.m.beta.initialPaidCeiling=51);add("capacity",x=>x.m.beta.capacityRequired=false);
 for(const n of ["m","z","u"])for(const k of ["implementationAuthorized","deployAuthorized","ready","pendingGates"])add(n+k,x=>x[n].release[k]=k==="pendingGates"?21:true);
 add("external",x=>x.u.release.externalActivationAuthorized=true);add("gate",x=>x.g.gates[0].status="passed");add("broken path",x=>x.files.pop());add("precedence",x=>x.m.supersedesPlanning.pop());add("reverse",x=>x.z.supersededBy.version="old");add("M07",x=>delete x.b.modules.find(v=>v.id==="M07").marketScope);add("prompt",x=>x.prompts[0]+=" R$599");add("missing contract",x=>x.prompts[7]="");add("svg",x=>x.assets[0].content+="<script/>");add("oversize",x=>x.assets[0].content+=" ".repeat(21000));add("missing svg",x=>x.assets.pop());add("palette",x=>{const a=x.manifest.assets.find(v=>v.foreground);a.foreground=a.background;},{message:"palette"});add("M04 zeroCostScope",x=>delete x.b.modules.find(v=>v.id==="M04").zeroCostScope,{message:"M04 zeroCostScope"});add("contrast",x=>{const a=x.manifest.assets.find(v=>v.foreground);const svg=x.assets.find(v=>v.name===a.file);svg.content=svg.content.replaceAll('stroke="'+a.foreground+'"','stroke="'+a.background+'"');a.foreground=a.background;},{message:"contrast"});for(const [name,mutate,expected] of cases){const x=structuredClone(input);mutate(x);assert.throws(()=>validateStrategy(x),expected,name);}console.log("STRATEGY_GATE_PROGRESSION_REGRESSIONS "+gateProgressionRegressions(input)+" passed");return cases.length;
}

export function gateProgressionRegressions(input){
 const pending={...structuredClone(input.g),releaseReady:false,gates:input.g.gates.map(x=>({...x,status:"pending",evidence:null}))};
 const future=structuredClone(pending);Object.assign(future.gates[0],{status:"passed",evidence:"synthetic-review.md"});
 validateStrategy({...input,g:future});
 assert.throws(()=>validateGates(future,true));
 const duplicate=structuredClone(pending);duplicate.gates[1].id=duplicate.gates[0].id;
 assert.throws(()=>validateStrategy({...input,g:duplicate}));
 assert.throws(()=>validateStrategy({...input,g:{...pending,releaseReady:true}}));
 const missing=structuredClone(future);missing.gates[0].evidence=null;
 assert.throws(()=>validateStrategy({...input,g:missing}));
 return 5;
}
