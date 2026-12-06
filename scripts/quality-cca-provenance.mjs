// Identify the full decoded telemetry string without executing any bundle code.
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadSourceProvenance, sha256 } from './prepare-web-notices.mjs';
import { browserDir } from './quality-web-paths.mjs';

export function findCca(text,name){
  const ast=ts.createSourceFile(name,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const hits=[];
  function visit(n){
    if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&n.text.includes('incrementUjNavigation')&&n.text.includes('stringToBytes(unescape(encodeURIComponent'))hits.push(n.text);
    ts.forEachChild(n,visit);
  }
  visit(ast);
  return hits;
}
export function verifyCca(text,name,p){
  const matches=findCca(text,name);
  if(matches.length!==1||Buffer.byteLength(matches[0])!==p.cca.evidence.rawBytes||sha256(matches[0])!==p.cca.evidence.rawSha256)throw Error('Decoded CCA script changed or missing: '+name);
  return {name,bytes:Buffer.byteLength(matches[0]),sha256:sha256(matches[0])};
}
export function verifyCcaArtifacts(){
  const p=loadSourceProvenance();
  const browser=browserDir;
  const mains=readdirSync(browser).filter(x=>/^main-.*\.js$/.test(x));
  if(mains.length!==1)throw Error('Expected exactly one Angular main JS');
  const sdk='node_modules/@clerk/clerk-js/dist/clerk.mjs';
  return [verifyCca(readFileSync(sdk,'utf8'),sdk,p),verifyCca(readFileSync(join(browser,mains[0]),'utf8'),mains[0],p)];
}
