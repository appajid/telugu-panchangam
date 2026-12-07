import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const temp=await mkdtemp(join(tmpdir(),'panchang-native-'));
try {
 execFileSync('unzip',['-q','third_party/swisseph-wasm-0.2.2-source.zip','-d',temp]);
 const vendor=join(temp,'swisseph-wasm-4c4b0f48b15d1795b44ed068e8532fd20d1e145c/vendor/swisseph');
 const files=['swedate','swehouse','swejpl','swemmoon','swemplan','sweph','swephlib','swecl','swehel'].map(f=>join(vendor,`${f}.c`));
 const binary=join(temp,'reference');
 execFileSync('clang',['-O2','-I',vendor,'scripts/native-reference.c',...files,'-o',binary]);
 const result=JSON.parse(execFileSync(binary,['public/ephe'],{encoding:'utf8'}));
 const expected=JSON.parse(await readFile('tests/native-reference.json','utf8'));
 for(let i=0;i<result.length;i++)for(const key of Object.keys(expected[i]))if(Math.abs(result[i][key]-expected[i][key])>1e-7)throw new Error(`Native mismatch: ${key}`);
 console.log('Native C Swiss Ephemeris matches recorded fixtures for 2010, 2026, and 2110.');
} finally {await rm(temp,{recursive:true,force:true});}
