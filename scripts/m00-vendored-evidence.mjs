import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8',maxBuffer:32*1024*1024});
const hash=b=>createHash('sha256').update(b).digest('hex');
const sdk=readFileSync('node_modules/@clerk/clerk-js/dist/clerk.mjs','utf8');
const base='dist/todo-list/browser';
const main=readFileSync(join(base,readdirSync(base).find(n=>n.startsWith('main-')&&n.endsWith('.js'))),'utf8');
const markers=['Perfume.js:','incrementUjNavigation','markStepOnce','navigatorInformation','isLowEndExperience','firstHiddenTime','vitalsThresholds','VERSION="1.0.35"','1.0.35','amplitudeDeviceModel','sdk:{name:', 'ClientAnalytics','bytesToWords','bytesToBase64','readFloatLE','_isBuffer','stringToBytes(unescape(encodeURIComponent','decodeURIComponent(escape','Missing parameter name at','Capturing groups are not allowed at','Must have text between two parameters','missing value for field','int256','fixed128x128','intToBuffer','Cannot convert string to buffer','Invalid type:','Unsupported or invalid type','EIP712Domain','rawEncode','TypedDataUtils','rawEncode','getEntriesByType','largest-contentful-paint'];
for(const marker of markers){const i=main.indexOf(marker),j=sdk.indexOf(marker);console.log('VENDOR_MARKER '+JSON.stringify({marker,main:i,sdk:j,excerpt:i<0?null:main.slice(Math.max(0,i-80),i+120)}))}
const tmp=mkdtempSync(join(tmpdir(),'m00-vendored-'));
try{
 for(const target of ['perfume.js@9.0.0-rc.3','web-vitals@3.1.0','ua-parser-js@1.0.35','ethereumjs-abi@0.6.8','ethereumjs-util@5.2.1','ethereumjs-util@6.2.1','path-to-regexp@6.3.0','path-to-regexp@6.2.1']){
 const m=JSON.parse(run('npm',['view',target,'--json']));
 const p=JSON.parse(run('npm',['pack',target,'--ignore-scripts','--json','--pack-destination',tmp]))[0];
 if(m.dist.integrity!==p.integrity)throw Error('Integrity mismatch '+target);
 const archive=join(tmp,p.filename),list=run('tar',['-tzf',archive]).split('\n').filter(Boolean);
 const notices=list.filter(x=>/(?:^|\/)(?:licen[cs]e|notice|copying|copyright)(?:[._-][^/]*)?$/i.test(x)&&x.split('/').length<=3);
 const records=notices.map(path=>{const body=run('tar',['-xOf',archive,path]);return {path,body,sha256:hash(body)}});
 const hits=[];
 const sources=list.filter(x=>/\.(?:js|ts|mjs|cjs)$/.test(x)&&!x.endsWith('.d.ts')&&/\/(?:dist|src|lib)\/|index\.js|ua-parser\.js/.test(x));
 for(const path of sources.slice(0,110)){const b=run('tar',['-xOf',archive,path]);const found=markers.filter(x=>b.includes(x));if(found.length)hits.push({path,markers:found})}
 console.log('VENDOR_TARBALL '+JSON.stringify({target,name:m.name,version:m.version,license:m.license,integrity:p.integrity,tarball:m.dist.tarball,gitHead:m.gitHead??null,repository:m.repository??null,records,hits:hits.slice(0,30)}));
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
