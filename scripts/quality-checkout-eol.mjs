// Exercise Git's checkout conversion without modifying the real index or worktree.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const git = (args, options = {}) => execFileSync('git', args, { cwd: root, maxBuffer: 16 * 1024 * 1024, ...options });
const paths = git(['ls-files', '-z', '--', 'third-party/']);
const files = paths.toString('utf8').split('\0').filter(Boolean);
assert.ok(files.length > 0, 'No tracked third-party files');
const temp = mkdtempSync(join(tmpdir(), 'nottiva-eol-'));
try {
  const checkout = join(temp, 'protected');
  mkdirSync(checkout);
  const prefix = checkout.replaceAll('\\', '/') + '/';
  git(['-c', 'core.autocrlf=true', 'checkout-index', '--prefix=' + prefix, '--stdin', '-z'], { input: paths });
  let originalCrlf = 0;
  for (const file of files) {
    const attrs = git(['check-attr', '-z', 'text', 'eol', '--', file]).toString('utf8').split('\0');
    const blob = git(['show', ':' + file]);
    const hasCrlf = blob.includes(Buffer.from('\r\n'));
    if (hasCrlf) originalCrlf++;
    assert.deepEqual(attrs.slice(0, 6), hasCrlf
      ? [file, 'text', 'unset', file, 'eol', 'unspecified']
      : [file, 'text', 'set', file, 'eol', 'lf'], 'Attributes do not preserve original line endings: ' + file);
    assert.deepEqual(readFileSync(join(checkout, file)), blob, 'Checkout bytes changed: ' + file);
    assert.deepEqual(readFileSync(resolve(root, file)), blob, 'Working tree bytes changed: ' + file);
  }
  git(['-c', 'core.autocrlf=true', 'diff', '--exit-code', '--', 'third-party/']);
  // A separate synthetic index proves autocrlf=true really converts unprotected text.
  const fixture = join(temp, 'control');
  mkdirSync(fixture);
  git(['init', '-q'], { cwd: fixture });
  writeFileSync(join(fixture, 'control.txt'), 'first\nsecond\n');
  git(['-c', 'core.autocrlf=true', 'add', 'control.txt'], { cwd: fixture });
  const controlOut = join(temp, 'control-out');
  mkdirSync(controlOut);
  git(['-c', 'core.autocrlf=true', 'checkout-index', '--prefix=' + controlOut.replaceAll('\\', '/') + '/', '--', 'control.txt'], { cwd: fixture });
  assert.equal(readFileSync(join(controlOut, 'control.txt'), 'utf8'), 'first\r\nsecond\r\n');
  console.log('CHECKOUT_EOL_VERIFIED ' + JSON.stringify({ platform: process.platform, files: files.length, autocrlf: true, byteMismatches: 0, originalCrlf, cleanDiff: true, crlfControl: true }));
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
}
