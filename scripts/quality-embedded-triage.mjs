// Static, read-only triage: marker hits are evidence leads, not vulnerability verdicts.
// Never execute SDK/bundle code. Scan decoded CCA strings separately from containing JS.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { findCca } from './quality-cca-provenance.mjs';
import { sha256 } from './prepare-web-notices.mjs';

const groups = {
  lodashIdentity: ['__lodash_hash_undefined__', '__lodash_placeholder__'],
  lodashTemplate: ['lodash.templateSources[', 'Invalid `variable` option passed into `_.template`'],
  lodashMutationNames: ['.unset', '.omit', '.pullAt'],
  pathPatched: ['Must have text between two parameters, missing text after'],
  wsBrowserStub: ['ws does not work in the browser', 'WebSocket object'],
  wsReceiver: ['WS_ERR_UNEXPECTED_RSV_2_3', 'WS_ERR_UNEXPECTED_MASK', '_fragments', '_bufferedBytes'],
  wsNodeSocket: ['_autoPong', '_sender', '_receiver', 'permessage-deflate'],
  wsSender: ['_generateMask', '_maskBuffer', '_bufferedBytes'],
  zodCollections: ['$ZodArray', '$ZodSet', '$ZodMap'],
  zodCore: ['_zod', '$ZodType'],
  mplVendored: ['intToBuffer', 'Buffer.allocUnsafe', 'isBuffer'],
  positiveControl: ['incrementUjNavigation', 'stringToBytes(unescape(encodeURIComponent'],
};

export function scanText(text) {
  return Object.fromEntries(Object.entries(groups).map(([group, markers]) => {
    const present = markers.filter(marker => text.includes(marker));
    return [group, { present, total: markers.length, all: present.length === markers.length }];
  }));
}

function selfTest() {
  assert.equal(scanText('irrelevant').wsReceiver.all, false);
  assert.equal(scanText('WS_ERR_UNEXPECTED_MASK').wsReceiver.all, false);
  assert.equal(scanText(groups.wsReceiver.join(' ')).wsReceiver.all, true);
  assert.equal(scanText(groups.pathPatched[0]).pathPatched.all, true);
  assert.equal(scanText(groups.wsBrowserStub.join(' ')).wsNodeSocket.all, false);
  assert.equal(scanText(groups.positiveControl.join(' ')).positiveControl.all, true);
}

function listJs(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listJs(path) :
      entry.isFile() && /\.(?:js|mjs|cjs)$/.test(entry.name) ? [path] : [];
  }).sort();
}

export function writeEmbeddedTriage(stats, browser, evidencePath) {
  selfTest();
  const files = listJs(browser);
  if (!files.length) throw Error('No Web JavaScript for embedded triage');
  const sdk = 'node_modules/@clerk/clerk-js/dist/clerk.mjs';
  const assets = [];
  for (const path of [sdk, ...files]) {
    const bytes = readFileSync(path);
    const source = bytes.toString('utf8');
    assets.push({ path, bytes: bytes.length, sha256: sha256(bytes), matches: scanText(source) });
    for (const [i, cca] of findCca(source, path).entries()) {
      assets.push({ path: path + '#decoded-cca-' + i, bytes: Buffer.byteLength(cca), sha256: sha256(cca), matches: scanText(cca) });
    }
  }
  if (!assets.some(a => a.path.startsWith(sdk + '#decoded-cca-') && a.matches.positiveControl.all) ||
      !assets.some(a => a.path.startsWith(browser) && a.path.includes('#decoded-cca-') && a.matches.positiveControl.all)) {
    throw Error('Expected decoded CCA positive controls not found');
  }
  const packagePattern = /(?:^|\/)node_modules\/(?:lodash|path-to-regexp|ws|zod)(?:\/|$)/;
  const matchingInput = name => packagePattern.test(name.replaceAll('\\', '/'));
  const directStatsInputs = Object.keys(stats.inputs || {}).filter(matchingInput).sort();
  const outputContributions = Object.entries(stats.outputs || {}).flatMap(([output, value]) =>
    Object.entries(value.inputs || {}).filter(([input]) => matchingInput(input))
      .map(([input, info]) => ({ output, input, bytesInOutput: info.bytesInOutput ?? null })));
  const report = {
    scope: 'Local Web JS and reviewed Clerk ESM only. Literal markers are screening leads, not proof of version, absence, exploitability or complete license coverage. Angular stats expose direct inputs, not original modules hidden in prebundles. Remote SDK variants, Worker and Android excluded.',
    sourceReferences: {
      lodash: 'https://github.com/lodash/lodash/blob/4.17.21/lodash.js',
      path: 'https://github.com/clerk/javascript/blob/ec91b9b1826328a327154d0f56ea928f57c277a7/packages/shared/src/compiled/path-to-regexp/index.js',
      ws: 'https://github.com/websockets/ws/tree/8.18.3/lib',
      zod: 'https://github.com/colinhacks/zod/blob/v4.6.5/packages/zod/src/v4/core/schemas.ts',
    },
    directStatsInputs, outputContributions, assets,
  };
  writeFileSync(evidencePath, JSON.stringify(report, null, 2) + '\n');
  console.log('EMBEDDED_TRIAGE ' + JSON.stringify({
    directStatsInputs, outputContributions,
    assets: assets.map(a => ({path: a.path, sha256: a.sha256,
      hits: Object.fromEntries(Object.entries(a.matches).filter(([,v]) => v.present.length).map(([k,v]) => [k,v.present]))})),
  }));
  console.log('EMBEDDED_TRIAGE_SELF_TESTS 6 passed');
  return report;
}
