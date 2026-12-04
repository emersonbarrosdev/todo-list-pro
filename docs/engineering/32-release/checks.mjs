import {readFileSync,existsSync} from "node:fs";
import {fileURLToPath} from "node:url";
const b=JSON.parse(readFileSync(new URL("./backlog.json",import.meta.url),"utf8"));
const ids=new Set(b.modules.map(m=>m.id));
const checks=[];const check=(n,v)=>{if(!v)throw Error(n);checks.push(n)};
check("13 unique modules",ids.size===13&&b.modules.length===13);check("release not ready",b.releaseReady===false);check("all pending implementation",b.modules.every(m=>m.status==="planned"));const seen=new Set();for(const m of b.modules){check(m.id+" dependencies valid",m.dependsOn.every(x=>seen.has(x)));check(m.id+" prompt exists",existsSync(fileURLToPath(new URL(m.prompt,import.meta.url))));seen.add(m.id)}
check("first quality",b.modules[0].id==="M00"&&b.modules[0].dependsOn.length===0);check("release last",b.modules.at(-1).id==="M12");
const walk=(id)=>{const m=b.modules.find(x=>x.id===id);return new Set(m.dependsOn.flatMap(d=>[d,...walk(d)]))};check("release depends transitively on every other module",walk("M12").size===12);
for(const n of checks)console.log("PASS "+n);console.log(checks.length+" checks passed");
