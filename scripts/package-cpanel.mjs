import {execFileSync} from 'node:child_process';
import {readFile,writeFile,readdir,mkdir,stat} from 'node:fs/promises';
import {zipSync,unzipSync,strFromU8} from 'fflate';
import {createHash} from 'node:crypto';
// This hosting target is deliberately explicit; native/root builds keep the default '/'.
execFileSync(process.platform==='win32'?'npm.cmd':'npm',['run','build'],{stdio:'inherit',env:{...process.env,PANCHANG_BASE:'/panchangam/'}});
const html=await readFile('dist/index.html','utf8');
for(const [,path]of html.matchAll(/(?:src|href)="([^\"]+)"/g)){
 if(!path.startsWith('/panchangam/'))throw new Error(`Incorrect cPanel asset base: ${path}`);
 if(!(await stat('dist/'+path.slice('/panchangam/'.length))).isFile())throw new Error(`Missing linked asset: ${path}`);
}
await writeFile('dist/.htaccess',`DirectoryIndex index.html
<IfModule mod_mime.c>
AddType application/wasm .wasm
AddType application/manifest+json .webmanifest
AddType text/javascript .js
AddType font/woff2 .woff2
</IfModule>
<IfModule mod_headers.c>
<FilesMatch "^(index\\.html|sw\\.js|manifest\\.webmanifest)$">
Header set Cache-Control "no-cache, must-revalidate"
</FilesMatch>
</IfModule>
`);
await writeFile('dist/deployment-check.txt','PANCHANGAM PERSONALIZED MUHURTAMS PRINT UPDATE — 7 December 2026\nMenu: Muhurtams after Festivals.\nPersonalized birth details, D1/D9 charts, Ashtakuta/cancellation notes and all returned dates. A4 portrait default, proportional banner, all supported languages.\nCredits: Appaji Ambarisha Darbha · Rajesh Yukta\n');
const entries={};
async function add(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const path=`${dir}/${e.name}`,name=prefix+e.name;if(e.isDirectory())await add(path,name+'/');else entries[name]=new Uint8Array(await readFile(path));}}
await add('dist');
const archive=zipSync(entries,{level:6}),verified=unzipSync(archive);
for(const [name,bytes]of Object.entries(entries))if(!Buffer.from(verified[name]).equals(Buffer.from(bytes)))throw new Error(`Archive mismatch: ${name}`);
const source=unzipSync(entries['source.zip']);
if(!source['src/components/MuhurtaReport.tsx']||!source['src/components/MuhurtaPrint.tsx']||!source['src/muhurta-report.css']||!source['src/i18n/matching-details.ts']||!source['src/i18n/matching-detail-keys.json']||!source['src/engine/ashtakuta.ts']||!source['src/engine/muhurta-tradition.ts']||!source['docs/ASHTAKUTA.md']||!source['src/engine/horoscope.ts']||!source['src/engine/muhurta-activities.ts']||!source['src/engine/muhurtams.ts']||!strFromU8(source['src/App.tsx']).includes("'muhurtams'"))throw new Error('Current Muhurtams source is missing.');
await mkdir('releases',{recursive:true});
const {version}=JSON.parse(await readFile('package.json','utf8'));
const path=`releases/v${version}/telugu-panchangam-cpanel-${version}.zip`;
await mkdir(`releases/v${version}`,{recursive:true});
await writeFile(path,archive);await writeFile(path+'.sha256',createHash('sha256').update(archive).digest('hex')+'  '+path.split('/').at(-1)+'\n');
console.log(`Verified ${Object.keys(entries).length} deployed files and current AGPL source. ${path}`);
