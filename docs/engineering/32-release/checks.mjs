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
