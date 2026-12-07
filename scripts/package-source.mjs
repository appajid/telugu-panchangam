import { rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { zipSync } from 'fflate';
await mkdir('public',{recursive:true});await rm('public/source.zip',{force:true});
const entries={};
const exclude=['public/source.zip','tests/screenshots','src-tauri/target','src-tauri/gen','android/.gradle','android/app/build','android/local.properties','android/app/src/main/assets/public','ios/App/App/public','ios/App/Pods','android/build','android/capacitor-cordova-android-plugins','ios/capacitor-cordova-ios-plugins','ios/App/build','ios/App/output'];
async function add(path) {
 if(path.split('/').some(p=>['.DS_Store','xcuserdata','.idea','.swiftpm','.build','.git'].includes(p))||/\.(jks|keystore|pem|p12|mobileprovision)$/.test(path))return;
 if(exclude.some(e=>path===e||path.startsWith(e+'/')))return;
 const stat=await import('node:fs/promises').then(fs=>fs.stat(path));
 if(stat.isDirectory())for(const e of await readdir(path))await add(`${path}/${e}`);
 else entries[path]=[new Uint8Array(await readFile(path)),{mtime:new Date('2026-01-01T00:00:00Z')}];
}
for(const name of ['.gitignore','.gitattributes','.github','src','scripts','tests','docs','third_party','src-tauri','android','ios','public','package.json','package-lock.json','tsconfig.json','vite.config.ts','playwright.config.ts','capacitor.config.ts','index.html','LICENSE','README.md','VALIDATION.md'])await add(name);
await writeFile('public/source.zip',zipSync(entries,{level:6}));
console.log('AGPL application source archive prepared.');
