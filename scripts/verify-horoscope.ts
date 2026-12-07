import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createSwissEph,Body} from '@kuntay/swisseph';
import {PanchangEngine} from '../src/engine/panchang';
import {horoscope} from '../src/engine/horoscope';
import {places} from '../src/engine/types';
const temp=await mkdtemp(join(tmpdir(),'panchang-horoscope-'));
try{
 execFileSync('unzip',['-q','third_party/swisseph-wasm-0.2.2-source.zip','-d',temp]);
 const vendor=join(temp,'swisseph-wasm-4c4b0f48b15d1795b44ed068e8532fd20d1e145c/vendor/swisseph');
 const files=['swedate','swehouse','swejpl','swemmoon','swemplan','sweph','swephlib','swecl','swehel'].map(f=>join(vendor,f+'.c'));
 const binary=join(temp,'reference');execFileSync('clang',['-O2','-I',vendor,'scripts/native-horoscope.c',...files,'-o',binary]);
 const native=JSON.parse(execFileSync(binary,['public/ephe'],{encoding:'utf8'})) as {jd:number;latitude:number;longitude:number;ascendant:number;moon:number;mars:number;d9:number}[];
 const ephe=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async n=>[n,new Uint8Array(await readFile('public/ephe/'+n))])));
 const engine=new PanchangEngine(await createSwissEph({files:ephe}));
 const comparisons=native.map(ref=>{const chart=horoscope(engine,ref.jd,{...places[0],latitude:ref.latitude,longitude:ref.longitude}),actual={ascendant:chart.lagnaLongitude,moon:engine.longitude(ref.jd,Body.Moon,true),mars:engine.longitude(ref.jd,Body.Mars,true)};for(const key of ['ascendant','moon','mars'] as const)if(Math.abs(actual[key]-ref[key])>1e-7)throw new Error(`Native horoscope mismatch: ${key}`);if(chart.navamsaLagna!==ref.d9)throw new Error('D9 mismatch');return {...ref,actual,navamsaLagna:chart.navamsaLagna};});
 await writeFile('docs/horoscope-native-validation.json',JSON.stringify({method:'Independent native C Swiss Ephemeris versus WebAssembly: Lahiri ascendant, Moon, Mars and independently derived Navamsa ascendant; whole-sign houses.',passed:true,comparisons},null,2)+'\n');
 console.log(`Native C horoscope checks passed at ${comparisons.length} date/location combinations.`);
}finally{await rm(temp,{recursive:true,force:true});}
