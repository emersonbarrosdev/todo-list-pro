import {validateStrategy,negativeStrategyTests} from "./strategy-regression.mjs";
import {readFileSync,existsSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {validateBacklog} from "./backlog-policy.mjs";
const release=JSON.parse(readFileSync(new URL("../31-quality/release-status.json",import.meta.url),"utf8"));
const b=JSON.parse(readFileSync(new URL("./backlog.json",import.meta.url),"utf8"));
const ids=new Set(b.modules.map(m=>m.id));
const checks=[];const check=(n,v)=>{if(!v)throw Error(n);checks.push(n)};
check("13 unique modules",ids.size===13&&b.modules.length===13);validateBacklog(b,r=>existsSync(fileURLToPath(new URL(r,import.meta.url))),release);check("module states, evidence, approvals and dependencies valid",true);const seen=new Set();for(const m of b.modules){check(m.id+" dependencies valid",m.dependsOn.every(x=>seen.has(x)));check(m.id+" prompt exists",existsSync(fileURLToPath(new URL(m.prompt,import.meta.url))));seen.add(m.id)}
check("first quality",b.modules[0].id==="M00"&&b.modules[0].dependsOn.length===0);check("release last",b.modules.at(-1).id==="M12");
const walk=(id)=>{const m=b.modules.find(x=>x.id===id);return new Set(m.dependsOn.flatMap(d=>[d,...walk(d)]))};check("release depends transitively on every other module",walk("M12").size===12);
for(const n of checks)console.log("PASS "+n);console.log(checks.length+" checks passed");

const z=JSON.parse(readFileSync(new URL("../../product/30-growth/zero-cost-policy.json",import.meta.url),"utf8"));
check("zero-cost reference matches backlog",b.planningRevision.version===z.version&&existsSync(fileURLToPath(new URL(b.planningRevision.reference,import.meta.url))));
check("no remote inference, translation or new images",!z.features.remoteGenerativeAI&&!z.features.remoteTranslation&&!z.features.newImageAttachments&&!z.features.kvPilot&&!z.features.r2&&z.features.legacyImageReadExport);
check("no automatic expenditure",z.budget.recurringBRL===0&&!z.budget.paidFallback&&!z.budget.automaticUpgrade&&!z.budget.providerActivation);
check("planned quotas and prices",z.commercial.freeTextBytes===1048576&&z.commercial.proTextBytes===10485760&&z.commercial.quotaSubjectToCapacity&&z.commercial.monthlyCents===1490&&z.commercial.annualCents===8990&&z.commercial.pricingExperiment.status==="proposal_not_approved");
check("capacity thresholds",JSON.stringify(z.capacity.thresholds)==="[60,80,90]"&&z.capacity.admissionRequiresMeasuredCapacity&&z.capacity.unknownCapacityBlocksGrowth);
check("controlled beta and no deployment authority",z.beta.min===10&&z.beta.max===20&&!z.beta.publicRegistration&&!z.beta.paidSalesBeforeHomologation&&!z.release.implementationAuthorized&&!z.release.deployAuthorized);
console.log("ZERO_COST_PLANNING_REFERENCE verified");

// The earlier Zero Cost policy is frozen historical evidence; this market revision supersedes its commercial/beta scope.
const market=JSON.parse(readFileSync(new URL("../../product/30-growth/market-policy.json",import.meta.url),"utf8"));
const c=market.commercial, f=market.features;
check("market revision reference",b.marketRevision.version===market.version&&[b.marketRevision.reference,b.marketRevision.contract,b.marketRevision.infrastructure].every(p=>existsSync(fileURLToPath(new URL(p,import.meta.url)))));
check("one monthly subscription",c.plan==="single_monthly"&&c.currency==="BRL"&&c.introCents===599&&c.introPaidMonths===3&&c.regularCents===998&&!c.annualEnabled&&c.annualReviewAfterMonths===12&&!c.permanentFree&&!c.proTier&&!c.trialCloud&&!c.salesEnabled);
check("local demo no account or backend",c.demo.local&&c.demo.synthetic&&!c.demo.registration&&!c.demo.card&&!c.demo.clerk&&!c.demo.d1);
check("capacity and legacy rights",c.textQuotaCandidateBytes===2097152&&c.quotaSubjectToHomologation&&c.legacyPreserved&&c.expiredReadExport&&c.retentionPolicy==="pending_owner_definition_no_auto_delete");
check("beta and bounded sales",market.beta.min===15&&market.beta.max===20&&market.beta.initialPaidCeiling===50&&market.beta.capacityRequired);
check("zero cost and disabled features",market.infra.recurringBRL===0&&!market.infra.dualWrite&&!market.infra.providerActivation&&!market.infra.automaticUpgrade&&!f.remoteGenerativeAI&&!f.remoteTranslation&&!f.newImageAttachments&&f.legacyImageReadExport);
check("commercial validation required",["interviews","beta","usability","retention","price","capacity"].every(k=>market.validation[k]===true));
check("no authority to implement or deploy",!market.release.implementationAuthorized&&!market.release.deployAuthorized&&!market.release.ready&&market.release.pendingGates===22);
console.log("MARKET_PLANNING_REFERENCE verified ("+checks.length+" total checks)");

const ux=JSON.parse(readFileSync(new URL("../../design/29-onboarding/experience-policy.json",import.meta.url),"utf8"));
check("experience references",b.experienceRevision.version===ux.version&&[b.experienceRevision.reference,b.experienceRevision.contract,b.experienceRevision.architecture,b.experienceRevision.agentGuide].every(p=>existsSync(fileURLToPath(new URL(p,import.meta.url)))));
check("core and first useful action",ux.core.job==="capture_connected_work_context"&&ux.core.firstAction==="create_activity"&&ux.core.cycle.join(",")==="capture,connect,execute,complete");
check("originals and platform scope",ux.design.svgLocal&&!ux.design.externalGenerationRuntime&&!ux.design.genericDecorativeAssets&&ux.design.recognizableUniversalControls&&ux.design.designReviewRequired&&ux.platforms.release.join(",")==="web,android"&&ux.platforms.wcag==="2.2 AA");
check("optional discovery and accessibility",ux.discovery.optional&&ux.discovery.skip&&ux.discovery.demoDirect&&ux.discovery.maxInitialStepsCandidate===3&&!ux.discovery.scrollNormal&&ux.discovery.accessibleOverflowFallback);
check("verified purchase and guidance",ux.purchase.confirmedByServer&&ux.purchase.celebrationOncePerFirstVerifiedPurchase&&ux.purchase.reducedMotionStatic&&ux.purchase.pendingDistinct&&ux.purchase.restoreDistinct&&ux.guidance.inApp&&ux.guidance.dismissResume&&ux.guidance.existingNoForcedRestart&&ux.guidance.deterministic);
check("identity, persistence and quota",ux.architecture.identity==="clerk"&&ux.architecture.persistence==="d1"&&ux.architecture.singleAuthoritativeStore&&!ux.architecture.rawSessionTokensInD1&&ux.architecture.quotaCandidateBytes===2097152);
check("experience does not grant authority",!ux.release.implementationAuthorized&&!ux.release.deployAuthorized&&!ux.release.externalActivationAuthorized&&!ux.release.ready&&ux.release.pendingGates===22);
console.log("EXPERIENCE_PLANNING_REFERENCE verified ("+checks.length+" total checks)");

const manifest=JSON.parse(readFileSync(new URL("../../design/29-onboarding/concepts/manifest.json",import.meta.url),"utf8"));
const strategyInput={z,m:market,u:ux,b,g:release,files:["planningRevision","marketRevision","experienceRevision"].flatMap(k=>Object.entries(b[k]).filter(([key,v])=>["reference","contract","architecture","agentGuide","infrastructure"].includes(key)&&existsSync(fileURLToPath(new URL(v,import.meta.url)))).map(([key,v])=>v)),prompts:b.modules.map(m=>readFileSync(new URL(m.prompt,import.meta.url),"utf8")),manifest,assets:manifest.assets.map(a=>({name:a.file,content:readFileSync(new URL("../../design/29-onboarding/concepts/"+a.file,import.meta.url),"utf8")}))};
validateStrategy(strategyInput);
console.log("STRATEGY_NEGATIVE_REGRESSIONS "+negativeStrategyTests(strategyInput)+" passed");

const botan=JSON.parse(readFileSync(new URL(b.infrastructureRevision.reference,import.meta.url),"utf8"));
const validateBotan=(v)=>{const a=v.indicativeAllocation;return v.version==="1.0"&&v.scope==="shared_account"&&v.accountRequestsPerDay===100000&&v.reset==="00:00 UTC"&&a.nottiva===30000&&a.liguardei===40000&&a.starPulse===15000&&a.reserve===15000&&Object.values(a).reduce((s,n)=>s+n,0)===v.accountRequestsPerDay&&v.providerGuaranteed===false&&v.hardBlockFromEstimate===false&&JSON.stringify(v.accountAndProductThresholds)==="[50,70,85,95]"&&JSON.stringify(v.existingAdmissionThresholds)===JSON.stringify(z.capacity.thresholds)&&v.usageObserved===null&&v.unknownCapacityBlocksGrowth===true&&v.includeOtherWorkers===true&&v.includeTestsBotsAutomation===true&&v.isolatedProducts===true&&["sharedCredentials","sharedUserData","paidActivation","automaticUpgrade","newAccountsToBypass","loadTestProduction","monitoringActivated","releaseReady","implementationAuthorized"].every(k=>v[k]===false)&&v.releaseGatesPending===22;};
const expectedBotanPaths={policy:"../../standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md",reference:"../../standards/botan-infrastructure-reference.json",inventory:"../../standards/nottiva-infrastructure-inventory.md"};
check("Botan policy references",Object.entries(expectedBotanPaths).every(([k,p])=>b.infrastructureRevision[k]===p&&existsSync(fileURLToPath(new URL(p,import.meta.url))))&&b.infrastructureRevision.version===botan.version&&b.infrastructureRevision.implementationAuthorized===false&&b.modules.every(m=>typeof m.infrastructurePolicy==="string"&&m.infrastructurePolicy.trim().length>0)&&z.sharedInfrastructure.policy==="docs/standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md"&&z.sharedInfrastructure.reference==="docs/standards/botan-infrastructure-reference.json"&&botan.source===z.sharedInfrastructure.policy&&botan.status==="approved_planning_only"&&z.sharedInfrastructure.workerRequestsDayScope==="account_shared"&&z.capacity.workerRequestsDay===botan.accountRequestsPerDay&&z.sharedInfrastructure.nottivaIndicativeRequestsDay===botan.indicativeAllocation.nottiva&&z.sharedInfrastructure.usageObserved===null);
check("Botan shared account policy",validateBotan(botan));
for(const p of ["../../../AGENTS.md","strategy-authority.md","../../product/30-growth/zero-cost-first.md","../../design/29-onboarding/architecture-review.md","../../engineering/09-data-architecture/README.md","roadmap-index.md","launch-checklist.md","backlog.md","../../product/30-growth/infrastructure-comparison.md"]){check("Botan mandatory policy reference: "+p,readFileSync(new URL(p,import.meta.url),"utf8").includes("BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md"));}
const botanMutations=[v=>v.indicativeAllocation.nottiva=100000,v=>v.indicativeAllocation.reserve=0,v=>v.accountRequestsPerDay=200000,v=>v.providerGuaranteed=true,v=>v.hardBlockFromEstimate=true,v=>v.accountAndProductThresholds=[90],v=>v.existingAdmissionThresholds=[95],v=>v.usageObserved=0,v=>v.unknownCapacityBlocksGrowth=false,v=>v.includeOtherWorkers=false,v=>v.includeTestsBotsAutomation=false,v=>v.isolatedProducts=false,...["sharedCredentials","sharedUserData","paidActivation","automaticUpgrade","newAccountsToBypass","loadTestProduction","monitoringActivated","releaseReady","implementationAuthorized"].map(k=>v=>v[k]=true),v=>v.releaseGatesPending=21];
for(const [i,mutate] of botanMutations.entries()){const v=structuredClone(botan);mutate(v);check("Botan negative "+i,!validateBotan(v));}
console.log("BOTAN_INFRASTRUCTURE_REFERENCE "+botanMutations.length+" negative regressions passed");

const activePaths=["../../../README.md","backlog.md","google-play-readiness.md","../../product/30-growth/zero-cost-first.md","../../product/30-growth/market-positioning.md","../../product/06-financial-feasibility-and-infrastructure.md","../../design/29-onboarding/README.md","../27-billing/README.md","../31-quality/README.md","README.md"];
const activeDocs=Object.fromEntries(activePaths.map(p=>[p,readFileSync(new URL(p,import.meta.url),"utf8").replace(/\r\n/g,"\n")]));
const validateActiveDocs=d=>{
 const readme=d[activePaths[0]];
 if(!readme.includes("git clone https://github.com/emersonbarrosdev/nottiva.git\ncd nottiva\n")||readme.includes("cd todo-list-pro")||/Recursos externos continuam .*todo-list-pro/.test(readme))throw Error("canonical setup");
 for(const p of activePaths.slice(1)){
  if(/599\s*x\s*3\s*\/\s*998/i.test(d[p]))throw Error("ambiguous price: "+p);
 }
 for(const p of ["backlog.md","google-play-readiness.md"])if(/assistente PRO|benefício PRO|se PRO disponível|Nottiva PRO assinatura/.test(d[p]))throw Error("obsolete offer: "+p);
};
validateActiveDocs(activeDocs);
const docMutations=[
 [activePaths[0],s=>s.replace("cd nottiva","cd todo-list-pro"),"canonical setup"],
 [activePaths[0],s=>s+"\nRecursos externos continuam todo-list-pro","canonical setup"],
 ["backlog.md",s=>s+"\nTradução e assistente PRO","obsolete offer: backlog.md"],
 ["google-play-readiness.md",s=>s+"\n- [ ] Nottiva PRO assinatura","obsolete offer: google-play-readiness.md"],
 ...activePaths.slice(3).map(p=>[p,s=>s+"\n599x3/998","ambiguous price: "+p])
];
for(const [p,mutate,expected] of docMutations){
 const candidate={...activeDocs,[p]:mutate(activeDocs[p])};
 let error;try{validateActiveDocs(candidate)}catch(e){error=e.message}
 check("document negative: "+p,error===expected);
}
console.log("ACTIVE_DOCUMENT_NEGATIVE_REGRESSIONS "+docMutations.length+" passed");
