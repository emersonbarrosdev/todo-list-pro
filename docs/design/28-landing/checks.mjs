import {readFileSync} from "node:fs";import {LOCALES,STATES,price,seed,add,advance,link,saveCopy,publishable,salesGate,analyticsEvent} from "./landing-policy.mjs";import {catalogs} from "./catalogs.mjs";import {render,esc,files} from "./render.mjs";
export function runChecks(){
 const out=[],check=(n,v)=>{if(!v)throw Error(n);out.push(n)};
 const p=price();check("price",p.monthly===1490&&p.annual===8990&&p.savings===8890&&Math.round(p.percent)===50&&p.equivalent===749);
 const keys=Object.keys(catalogs["pt-BR"]).sort().join(",");
 for(const l of LOCALES){const c=catalogs[l],h=render(c,l);
 check(l+" parity",Object.keys(c).sort().join(",")===keys&&Object.values(c).every(x=>typeof x==="string"?x.trim():Array.isArray(x)&&x.length));
 check(l+" one H1",(h.match(/<h1>/g)||[]).length===1);check(l+" lang",h.includes('lang="'+l+'"'));
 check(l+" noindex",h.includes('content="noindex,nofollow"'));check(l+" meta",h.includes("<title>"+esc(c.title))&&h.includes(esc(c.description)));
 const annual=h.split('<article class="panel pro">')[1]?.split("</article>")[0]??"";
 check(l+" monthly equivalent highlighted",annual.includes('class="price annual-equivalent"')&&annual.indexOf('class="annual-equivalent"')===-1&&annual.indexOf('class="price annual-equivalent"')<annual.indexOf('class="annual-total"'));
 check(l+" full annual charge",annual.includes('class="annual-total"')&&annual.includes(esc(c.annualBilled.replace("{total}",l==="en"?"BRL\u00a089.90":l==="es"?"89,90\u00a0BRL":"R$\u00a089,90"))));
 check(l+" exact savings",annual.includes(l==="en"?"49.7%":"49,7%")&&!annual.includes("{savings}")&&!annual.includes("{comparison}"));
 check(l+" four lanes",c.states.length===4&&c.seed.length===4);check(l+" FAQ",c.faqs.length===8&&(h.match(/<details>/g)||[]).length===8);
 check(l+" no remote scripts",!/<script[^>]+src="https?:/i.test(h));check(l+" no checkout",!h.includes("checkout.stripe")&&!h.includes("play.google.com"));
 check(l+" language links",Object.values(files).every(f=>h.includes('href="'+f+'"')));
 check(l+" anchors resolve",[...h.matchAll(/href="#([^"]+)"/g)].every(m=>h.includes('id="'+m[1]+'"')));
 check(l+" no signup",!h.includes('href="/auth"')&&h.includes(esc(c.signup)));
 check(l+" no unverified AI claims",!h.includes("Workers AI")&&!h.includes("ML Kit"));
 }
 const c=catalogs["pt-BR"],s=seed(c);
 check("seed states",s.tasks.map(t=>t.status).join(",")===STATES.join(","));
 let a=advance(s,1);check("advance immutable",a.ok&&a.state.tasks[0].status==="in_progress"&&s.tasks[0].status==="todo");
 check("done terminal",!advance(s,4).ok);check("unknown task",!advance(s,999).ok);
 a=link(s,1);check("linked copy",a.ok&&a.state.tasks[0].note===s.original);check("duplicate link denied",!link(a.state,1).ok);
 const b=link(a.state,2).state,t=saveCopy(b,1,"Alteração de exemplo");
 check("copy independent",t.ok&&t.state.original===s.original&&t.state.tasks[1].note===s.original&&t.state.tasks[0].note==="Alteração de exemplo");
 check("no note no save",!saveCopy(s,1,"x").ok);check("oversize denied",!saveCopy(b,1,"x".repeat(501)).ok);
 let capped=s;for(let i=0;i<4;i++)capped=add(capped,c).state;check("bounded demo",capped.tasks.length===8&&!add(capped,c).ok);check("reset seed",seed(c).tasks.length===4);
 check("escape markup",esc('<img onerror="x">')==="&lt;img onerror=&quot;x&quot;&gt;");
 const f={homologated:true,capacity:true,legal:true},g={approved:true,billing:true,capacity:true,legal:true,features:[f]};
 check("publish verified only",publishable(f)&&!publishable({...f,homologated:false}));
 check("sales gates",salesGate(g));check("sales disabled without billing",!salesGate({...g,billing:false}));check("no empty feature sale",!salesGate({...g,features:[]}));check("no unverified feature sale",!salesGate({...g,features:[{...f,capacity:false}]}));
 const props={locale:"pt-BR",surface:"demo"};check("consent required",analyticsEvent("demo_started",props,false)===null);check("allowlist",analyticsEvent("demo_started",props,true)?.name==="demo_started");check("text rejected",analyticsEvent("demo_started",{...props,text:"private"},true)===null);check("unknown event rejected",analyticsEvent("user_email",props,true)===null);check("bad locale rejected",analyticsEvent("demo_started",{...props,locale:"secret"},true)===null);
 return out;
}
const r=runChecks();for(const [l,f] of Object.entries(files)){const actual=readFileSync(new URL(f,import.meta.url),"utf8"),expected=render(catalogs[l],l);if(actual!==expected){let i=0;while(i<Math.min(actual.length,expected.length)&&actual[i]===expected[i])i++;throw Error("Generated page drift "+f+" offset="+i+" lengths="+actual.length+"/"+expected.length+" actual="+JSON.stringify(actual.slice(Math.max(0,i-20),i+30))+" expected="+JSON.stringify(expected.slice(Math.max(0,i-20),i+30)));}r.push("generated page "+f)}for(const n of r)console.log("PASS "+n);console.log(r.length+" checks passed");
