// npm run check: says what is wrong with links.json before it goes live
import fs from 'node:fs';
import { problems, usable } from './items.js';

let found, list;
try { list = JSON.parse(fs.readFileSync('links.json', 'utf8')); found = problems(list); }
catch (e) { found = [`links.json is not valid JSON: ${e.message}`]; }
if (!found.length && !list.length) { console.log('links.json is fine, and empty'); process.exit(); }
if (found.length) { console.error(found.join('\n')); process.exit(1); }
console.log(`links.json is fine: ${list.length} entries`);
const last = list.at(-1), made = usable(list).find(i => Object.keys(last).every(k => i[k] === last[k]));
console.log(`The last one is at https://saiakash.dev/bio/${made.slug}`);
