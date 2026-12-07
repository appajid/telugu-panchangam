import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
await mkdir(`${root}public/ephe`, { recursive: true });
async function find(dir) {
  for (const e of await readdir(dir, {withFileTypes:true})) {
    const path = `${dir}/${e.name}`;
    if(e.isDirectory()) await find(path);
    else if(['sepl_18.se1','semo_18.se1'].includes(e.name)) await cp(path, `${root}public/ephe/${e.name}`);
  }
}
await find(`${root}node_modules/@kuntay/swisseph-data`);
const manifest=JSON.parse(await readFile(`${root}node_modules/@kuntay/swisseph-data/manifest.json`,'utf8'));
for(const file of ['sepl_18.se1','semo_18.se1']) {
 const bytes=await readFile(`${root}public/ephe/${file}`);
 const expected=manifest.files.find(entry=>entry.file===file);
 if(!expected||createHash('sha256').update(bytes).digest('hex')!==expected.sha256) throw new Error(`Ephemeris checksum mismatch: ${file}`);
}
await cp(`${root}node_modules/@kuntay/swisseph-data/manifest.json`,`${root}public/ephe/manifest.json`);
await rm(`${root}public/swisseph.wasm`,{force:true}); // Vite bundles the worker's referenced WASM.
console.log('Local Swiss Ephemeris assets prepared and SHA-256 verified.');
