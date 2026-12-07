import {mkdir,readdir,readFile,writeFile,stat,copyFile} from 'node:fs/promises';
import {zipSync} from 'fflate';
import {createHash} from 'node:crypto';
const {version}=JSON.parse(await readFile('package.json','utf8'));
const out=`releases/v${version}`;await mkdir(out,{recursive:true});
if(process.env.PANCHANG_BASE&&process.env.PANCHANG_BASE!=='/')throw new Error('Build the root web target before packaging.');
const html=await readFile('dist/index.html','utf8');
if(html.includes('/panchangam/assets/'))throw new Error('dist is the cPanel target; run npm run build first.');
const entries={};async function add(path,prefix=''){for(const name of await readdir(path)){const source=`${path}/${name}`,target=prefix+name;if((await stat(source)).isDirectory())await add(source,target+'/');else entries[target]=new Uint8Array(await readFile(source));}}
await add('dist');await writeFile(`${out}/telugu-panchangam-web-${version}.zip`,zipSync(entries,{level:6}));
await copyFile('public/source.zip',`${out}/telugu-panchangam-source-${version}.zip`);
// Native files are deliberately packaged separately after fresh builds; never pick up stale binaries.
await checksums();
async function checksums(){const rows=[];for(const name of (await readdir(out)).filter(n=>/\.(zip|apk|aab|dmg|exe|msi|deb|rpm|AppImage)$/.test(n)).sort())rows.push(`${createHash('sha256').update(await readFile(`${out}/${name}`)).digest('hex')}  ${name}`);await writeFile(`${out}/SHA256SUMS.txt`,rows.join('\n')+'\n');console.log(`Prepared ${rows.length} release checksums in ${out}.`);}
