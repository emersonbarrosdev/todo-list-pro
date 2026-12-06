// Resolve the real Angular output from the repository, including when negative tests change cwd.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const angular = JSON.parse(readFileSync(new URL('../angular.json', import.meta.url), 'utf8'));
const configured = angular.projects.nottiva?.architect?.build?.options?.outputPath;
if (configured !== 'dist/nottiva') throw Error('Unexpected Nottiva build output; review every consumer');
export const buildRoot = join(configured);
export const browserDir = join(buildRoot, 'browser');
export const originalNoticePath = join(buildRoot, '3rdpartylicenses.txt');
export const publicNoticePath = join(browserDir, '3rdpartylicenses.txt');
export const publicSourceDir = join(browserDir, 'third-party-source');
