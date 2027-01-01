// npm run check: says what is wrong with links.json before it goes live
import fs from 'node:fs';
import { problems } from './items.js';

let found, list;
try { list = JSON.parse(fs.readFileSync('links.json', 'utf8')); found = problems(list); }
catch (e) { found = [`links.json is not valid JSON: ${e.message}`]; }
if (found.length) { console.error(found.join('\n')); process.exit(1); }
console.log(`links.json is fine: ${list.length} entries`);
