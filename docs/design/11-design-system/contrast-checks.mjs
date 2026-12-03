import fs from 'node:fs';
function verify(t){
 const lum=h=>{const v=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const checks=[];for(const [id,x] of Object.entries(t.themes)){for(const fg of ["text","muted","accent","success","info","warning","danger","neutral"])for(const bg of ["bg","surface","raised"])checks.push({theme:id,pair:`${fg}/${bg}`,ratio:ratio(x[fg],x[bg]),min:4.5});for(const bg of ["primary","hover"])checks.push({theme:id,pair:`onPrimary/${bg}`,ratio:ratio(x.onPrimary,x[bg]),min:4.5});for(const fg of ["control","focus","primary","hover"])for(const bg of ["bg","surface","raised"])checks.push({theme:id,pair:`${fg}/${bg}`,ratio:ratio(x[fg],x[bg]),min:3});checks.push({theme:id,pair:"focus/onPrimary",ratio:ratio(x.focus,x.onPrimary),min:3})}
 return checks;
}
const tokens=JSON.parse(fs.readFileSync(new URL('./tokens.json',import.meta.url),'utf8'));
const checks=verify(tokens);const failed=checks.filter(x=>x.ratio<x.min);for(const t of failed)console.error(t);console.log(JSON.stringify({checks:checks.length,failed:failed.length,minText:Math.min(...checks.filter(x=>x.min===4.5).map(x=>x.ratio)),minNonText:Math.min(...checks.filter(x=>x.min===3).map(x=>x.ratio))},null,2));if(failed.length)process.exitCode=1;
