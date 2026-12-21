/* npm test: runs every scripts/test-*.mjs, up to four at a time, and ends with one result.
   Add a file with that name and it runs too. */
import {execFile} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const files=readdirSync(new URL('.',import.meta.url)).filter(f=>/^test-.*\.mjs$/.test(f)).sort(), results=[], queue=[...files.keys()];
const run=file=>new Promise(done=>execFile(process.execPath,[fileURLToPath(new URL(file,import.meta.url))],{maxBuffer:64*1024*1024},
  (error,stdout,stderr)=>done({file,ok:!error,text:stdout+stderr})));
await Promise.all(Array.from({length:4},async()=>{while(queue.length){const i=queue.shift();results[i]=await run(files[i]);}}));

for(const r of results)console.log('\n'+r.file+'\n'+r.text.trimEnd());
const bad=results.filter(r=>!r.ok).map(r=>r.file), known=results.reduce((n,r)=>n+(r.text.match(/^ {2}KNOWN BUG/gm)||[]).length,0);
console.log('\n'+(files.length-bad.length)+' of '+files.length+' test files passed'+(known?', '+known+' known bugs':'')+(bad.length?'. FAILED: '+bad.join(', '):'.'));
process.exitCode=bad.length?1:0;
