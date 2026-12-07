import type {ChartBirth,Horoscope} from './horoscope';
import {mod} from './dates';
/** Mathematical table edition, not a claim of consensus among regional traditions.
 * Sources/pages and printed-table discrepancies: docs/ASHTAKUTA.md. */
export const ASHTAKUTA_VERSION='tp-ashtakuta-uou-saravali-v1';
export const NADI=[0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2] as const;
export const GANA=[0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0] as const;
// Planet indices: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn.
export const SIGN_LORD=[2,5,3,1,0,3,5,2,4,6,6,4] as const;
export const MAITRI=[
 [5,5,5,4,5,0,0],[5,5,4,1,4,.5,.5],[5,4,5,.5,5,3,.5],
 [4,1,.5,5,.5,5,4],[5,4,5,.5,5,.5,3],[0,.5,3,5,.5,5,5],[0,.5,.5,4,3,5,5],
] as const;
// UOU BAJY-302 pp27–28 four-class Vashya edition (not the five-class split-sign edition).
const VASHYA=[1,1,0,2,1,0,0,3,1,2,2,2] as const;
const VASHYA_TABLE=[[2,1,.5,1],[1,2,1,0],[.5,1,2,1],[1,0,1,2]] as const;
const VARNA=[2,1,0,3,2,1,0,3,2,1,0,3] as const;
// Horse, elephant, sheep, serpent, dog, cat, rat, cow, buffalo, tiger, deer, monkey, mongoose, lion.
export const YONI=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1] as const;
/** Saravali/Maitreya published Yoni table, bride rows and groom columns.
 * Primary documentation: https://saravali.github.io/astrology/koota_yoni.html
 * Retains its two directional differences; flags them to the user. */
export const YONI_TABLE=[
 [4,2,2,3,2,2,2,1,0,1,3,3,2,1],
 [2,4,3,3,2,2,2,2,3,1,2,3,2,0],
 [2,3,4,2,1,2,1,3,3,1,2,0,3,1],
 [3,3,2,4,2,1,1,1,1,2,2,2,0,2],
 [2,2,1,2,4,2,1,2,2,1,0,2,1,1],
 [2,2,2,1,2,4,0,2,2,1,3,3,2,1],
 [2,2,1,1,1,0,4,2,2,2,2,2,1,2],
 [1,2,3,1,2,2,2,4,3,0,3,2,2,1],
 [0,3,3,1,2,2,2,3,4,1,2,2,2,1],
 [1,1,1,2,1,1,2,0,1,4,1,1,2,1],
 [1,2,2,2,0,3,2,3,2,1,4,2,2,1],
 [3,3,0,2,2,3,2,2,2,1,2,4,3,2],
 [2,2,3,0,1,2,1,2,2,2,2,3,4,2],
 [1,0,1,2,1,1,2,1,2,1,1,2,2,4],
] as const;
const GANA_TABLE=[[6,4,2],[5,6,1],[0,0,6]] as const; // bride row, groom column; printed p32 prose.
export interface KootaScore {key:string;score:number;max:number;values:number[];cancellations:string[]}
export interface AshtakutaScore {version:string;factors:KootaScore[];total:number;yoniDirectional:boolean;kuja:{anchors:{key:string;raw:boolean;exceptions:string[]}[];remaining:boolean}[];regional:{key:string;pass:boolean;count?:number;exceptions:string[]}[]}
const goodLord=(a:number,b:number)=>MAITRI[SIGN_LORD[a]][SIGN_LORD[b]]>=4;
const moonD9=(b:ChartBirth)=>b.chart.planets[1].navamsa;
export function kujaExceptions(chart:Horoscope){
 const mars=chart.planets[2],anchors=(['lagna','moon','venus'] as const).map(key=>{
  const {house,pattern:raw}=chart.kuja[key],exceptions:string[]=[];
  if(raw){
   const signs:Record<number,number[]>={2:[2,5],12:[1,6],4:[0,7],7:[3,9],8:[8,11]};
   if(signs[house]?.includes(mars.sign))exceptions.push('Kuja house/sign exception');
   if([4,10].includes(mars.sign))exceptions.push('Kuja in Simha or Kumbha');
   if(chart.planets.some(p=>['Jupiter','Moon'].includes(p.name)&&p.sign===mars.sign))exceptions.push('Kuja with Guru or Chandra (same sign)');
   if(chart.planets.some(p=>['Jupiter','Venus'].includes(p.name)&&p.house===1))exceptions.push('Guru or Shukra in natal Lagna');
  }
  return {key,raw,exceptions};
 });
 return {anchors,remaining:anchors.some(a=>a.raw&&!a.exceptions.length)};
}
/** Explicit role order: groom first, bride second. UI can present both orientations. */
export function ashtakuta(groom:ChartBirth,bride:ChartBirth):AshtakutaScore{
 for(const b of [groom,bride])if(!Number.isInteger(b.nakshatra)||b.nakshatra<0||b.nakshatra>26||!Number.isInteger(b.rashi)||b.rashi<0||b.rashi>11)throw new Error('ASHTAKUTA_INPUT');
 const gn=groom.nakshatra,bn=bride.nakshatra,gr=groom.rashi,br=bride.rashi;
 const gc=VASHYA[gr],bc=VASHYA[br],gy=YONI[gn],by=YONI[bn];
 const tara=[mod(bn-gn,27)%9+1,mod(gn-bn,27)%9+1],bhakoot=mod(gr-br,12)+1;
 const scores=[VARNA[gr]>=VARNA[br]?1:0,VASHYA_TABLE[bc][gc],tara.reduce((s,n)=>s+([3,5,7].includes(n)?0:1.5),0),YONI_TABLE[by][gy],MAITRI[SIGN_LORD[gr]][SIGN_LORD[br]],GANA_TABLE[GANA[bn]][GANA[gn]],[2,5,6,8,9,12].includes(bhakoot)?0:7,NADI[gn]===NADI[bn]?0:8];
 const values=[[VARNA[gr],VARNA[br]],[gc,bc],tara,[gy,by],[SIGN_LORD[gr],SIGN_LORD[br]],[GANA[gn],GANA[bn]],[bhakoot,mod(br-gr,12)+1],[NADI[gn],NADI[bn]]];
 const factors=['Varna','Vashya','Tara','Yoni','Graha Maitri','Gana','Bhakoot','Nadi'].map((key,i)=>({key,score:scores[i],max:i+1,values:values[i],cancellations:[] as string[]}));
 const add=(i:number,yes:boolean,key:string)=>{if(yes&&scores[i]<i+1)factors[i].cancellations.push(key);};
 const sameLord=SIGN_LORD[gr]===SIGN_LORD[br],friends=goodLord(gr,br),d9Friends=goodLord(moonD9(groom),moonD9(bride));
 // UOU302 pp42–43: these are annotation rules. Points are deliberately NOT restored.
 const planetVarna=[2,1,2,0,3,3,0];
 add(0,planetVarna[SIGN_LORD[gr]]>planetVarna[SIGN_LORD[br]],'Varna: groom lord category exceeds bride lord category');
 add(1,scores[3]>=3,'Vashya: Yoni friendship');
 add(2,sameLord||friends,'Tara: same or friendly Moon-sign lords');add(2,d9Friends,'Tara: same or friendly Moon-Navamsa lords');
 add(3,scores[6]===7,'Yoni: Bhakoot clear');add(3,scores[1]===2,'Yoni: Vashya clear');
 add(4,scores[6]===7,'Graha Maitri: Bhakoot clear');
 add(5,gr===br&&gn!==bn,'Gana: same sign, different stars');add(5,scores[6]===7,'Gana: Bhakoot clear');
 add(6,sameLord||friends,'Bhakoot: same or friendly Moon-sign lords');add(6,d9Friends,'Bhakoot: same or friendly Moon-Navamsa lords');
 add(7,gr===br&&gn!==bn,'Nadi: same sign, different stars');add(7,gn===bn&&gr!==br,'Nadi: same star, different signs');
 // Broad pada and individual-star exceptions are intentionally not used: editions disagree.
 const distance=mod(gn-bn,27)+1,kuja=[kujaExceptions(groom.chart),kujaExceptions(bride.chart)];
 const regional=[{key:'Mahendra',pass:[4,7,10,13,16,19,22,25].includes(distance),count:distance,exceptions:[] as string[]},{key:'Stree Deergha (Raman >9)',pass:distance>9,count:distance,exceptions:scores[6]===7&&scores[4]>=4?['Stree Deergha: Rashi and Graha Maitri clear']:[]}];
 return {version:ASHTAKUTA_VERSION,factors,total:scores.reduce((s,n)=>s+n,0),yoniDirectional:YONI_TABLE[by][gy]!==YONI_TABLE[gy][by],kuja,regional};
}
