import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
const root='dist/nottiva/browser';
const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(p,e.name)):[join(p,e.name)]);
const files=walk(root).filter(p=>/\.js$/.test(p));
assert.ok(files.length,'Production JS bundle missing');
for(const file of files){
 const content=readFileSync(file,'utf8');
 for(const marker of ['nottiva_fixture_d1_','fixture-session','placeholder-e2e-only','fixtureProviders']) assert.ok(!content.includes(marker), 'Test fixture marker in '+file+': '+marker);
}
console.log('M01_PRODUCTION_FIXTURE_MARKERS_ABSENT',files.length);
