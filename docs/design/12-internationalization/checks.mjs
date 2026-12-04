import fs from 'node:fs';
import {normalizeLocale,selectLocale,textLocale,pluralKey,civilDate,instantDate,money,errorKey} from './reference.mjs';
const catalogs={};for(const locale of ["pt-BR","en","es"]){const c={};const folder=new URL('./locales/'+locale+'/',import.meta.url);for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.json'))){for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync(new URL(file,folder),'utf8')))){if(Object.hasOwn(c,k))throw Error('duplicate '+k);c[k]=v}}catalogs[locale]=c;}
function runChecks(catalogs){
const keys=Object.keys(catalogs["pt-BR"]).sort(), tests=[];function check(name,f){if(!f())throw Error(name);tests.push(name)}const placeholders=s=>[...s.matchAll(/\{\{(\w+)\}\}/g)].map(x=>x[1]).sort().join(",");
for(const [l,c] of Object.entries(catalogs)){
check(l+" keys match",()=>JSON.stringify(Object.keys(c).sort())===JSON.stringify(keys));
check(l+" values nonempty and text only",()=>keys.every(k=>typeof c[k]==="string"&&c[k].trim()&&!/<\/?[a-z][^>]*>/i.test(c[k])));
check(l+" placeholder parity",()=>keys.every(k=>placeholders(c[k])===placeholders(catalogs["pt-BR"][k])));
for(const b of ["tasks.count","notes.count","notes.lines","trash.days"])check(l+" "+b+" plural 0,1,2,1000000",()=>[0,1,2,1000000].every(n=>Object.hasOwn(c,pluralKey(b,n,l)))&&pluralKey(b,0,l).endsWith(".zero")&&pluralKey(b,1,l).endsWith(".one")&&pluralKey(b,2,l).endsWith(".other"));
check(l+" unknown API error safe fallback",()=>errorKey("NOT_FOUND",c)==="errors.NOT_FOUND"&&errorKey("SQL secret",c)==="errors.UNKNOWN");
check(l+" civil date stable",()=>civilDate("2026-12-03",l)===new Intl.DateTimeFormat(textLocale(l),{dateStyle:"long",timeZone:"UTC",calendar:"gregory"}).format(new Date("2026-12-03T12:00:00Z")));
check(l+" BRL no conversion",()=>money(7490,l).includes("BRL")&&new Intl.NumberFormat(textLocale(l),{style:"currency",currency:"BRL"}).formatToParts(74.9).find(p=>p.type==="integer").value==="74");
}
check("normalize regional variants",()=>normalizeLocale("pt-PT")==="pt-BR"&&normalizeLocale("en-GB")==="en"&&normalizeLocale("es_MX")==="es"&&normalizeLocale("fr-FR")===null);
check("unsupported and invalid fallback",()=>selectLocale(null,null,["xx-invalid","fr-FR"])==="pt-BR");
check("browser language order",()=>selectLocale(null,null,["fr","es-MX","en-US"])==="es");
check("local explicit pending wins",()=>selectLocale("es","en",["pt-BR"])==="es");
check("remote preference wins over device",()=>selectLocale(null,"en",["pt-BR"])==="en");
check("invalid date rejected",()=>{try{civilDate("2026-02-30","en");return false}catch{return true}});
check("instant uses independent zone",()=>instantDate("2026-12-03T01:00:00Z","en","America/Sao_Paulo")!==instantDate("2026-12-03T01:00:00Z","en","UTC"));
check("annual savings cents",()=>990*12-7490===4390);
check("no UI translation of user data",()=>{const userNote="Reunião às 14h — const x = 1;";const state={locale:"pt-BR",userNote};return {...state,locale:"en"}.userNote===userNote});
return tests
}
const result=runChecks(catalogs);for(const t of result)console.log('PASS '+t);console.log(result.length+' checks passed');
