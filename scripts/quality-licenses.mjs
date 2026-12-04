// Inventory only; not a legal opinion or a release approval.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { buildNotice, loadReviewedSdk, loadNestedInventory, sourceDir, sourceFiles } from './prepare-web-notices.mjs';

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const counts = {};
const review = [];
let installed = 0;
let missingTexts = 0;
let runtimeMissingTexts = 0;
let missingMetadata = 0;
for (const [path, entry] of Object.entries(lock.packages)) {
  if (!path) continue;
  const license = entry.license || 'UNKNOWN';
  counts[license] = (counts[license] || 0) + 1;
  if (license === 'UNKNOWN') missingMetadata++;
  if (!existsSync(join(path, 'package.json'))) continue; // platform-specific optional dependencies
  installed++;
  const files = readdirSync(path).filter(name => /^(licen[cs]e|copying|notice|copyright)([._-].*)?$/i.test(name))
    .filter(name => statSync(join(path, name)).isFile());
  if (!files.length) {
    missingTexts++;
    if (!entry.dev) runtimeMissingTexts++;
    console.log('MISSING_LICENSE_TEXT ' + JSON.stringify({ path, version: entry.version, license, dev: !!entry.dev }));
  }
  if (/MPL|LGPL|GPL|CC-BY|UNKNOWN/i.test(license)) {
    const actual = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
    review.push({ path, version: entry.version, license, installedLicense: actual.license ?? null, dev: !!entry.dev, optional: !!entry.optional,
      texts: files.map(name => ({ name, sha256: createHash('sha256').update(readFileSync(join(path, name))).digest('hex') })) });
  }
}
function notices(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return notices(path);
    if (!e.isFile() || !/thirdpartylicenses|3rdpartylicenses|notice/i.test(e.name)) return [];
    return [{ path, bytes: statSync(path).size, sha256: createHash('sha256').update(readFileSync(path)).digest('hex') }];
  });
}
const emitted = notices('dist');
const publicNotice = emitted.find(e => e.path === join('dist', 'todo-list', 'browser', '3rdpartylicenses.txt'));
const originalNotice = emitted.find(e => e.path === join('dist', 'todo-list', '3rdpartylicenses.txt'));
const sdk = loadReviewedSdk();
const expected = buildNotice(sdk);
if (!publicNotice || !originalNotice || !readFileSync(publicNotice.path).equals(expected)) {
  throw new Error('Public notice missing or incomplete: preserve Angular notices and every original reviewed SDK attribution');
}
for (const [name,bytes] of Object.entries(sourceFiles())) {
  if (!existsSync(join(sourceDir,name)) || !readFileSync(join(sourceDir,name)).equals(bytes)) throw Error('Public MPL source missing or changed: '+name);
}
const nested = loadNestedInventory();
console.log('NESTED_NOTICE_VERIFIED '+JSON.stringify({observations:nested.observations.length,candidates:nested.candidates.length,sources:nested.sources.length}));
for (const component of sdk.components) console.log('EMBEDDED_NOTICE_VERIFIED '+component.name+'@'+component.version);
for (const entry of review) console.log('LICENSE_REVIEW ' + JSON.stringify(entry));
console.log('LICENSE_INVENTORY ' + JSON.stringify({ locked: Object.keys(lock.packages).length - 1, installed, missingMetadata, missingTexts, runtimeMissingTexts, counts, emitted }));
if (missingMetadata) throw new Error('Lockfile contains unknown license metadata');
if (!emitted.some(e => e.bytes > 0)) throw new Error('No nonempty build third-party license notice found');
// Missing top-level license files are flagged for review, not silently approved;
// some packages embed notices in README, source or distribution-specific folders.
