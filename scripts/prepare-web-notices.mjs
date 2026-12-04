// The Angular license file is outside Cloudflare's Static Assets directory.
import { copyFileSync, readFileSync, statSync } from 'node:fs';
const source = 'dist/todo-list/3rdpartylicenses.txt';
const target = 'dist/todo-list/browser/3rdpartylicenses.txt';
if (!statSync(source).size) throw new Error('Empty Angular third-party license notice');
copyFileSync(source, target);
if (!readFileSync(source).equals(readFileSync(target))) throw new Error('Public notice differs from Angular notice');
console.log('Prepared Web third-party notice: ' + target);
