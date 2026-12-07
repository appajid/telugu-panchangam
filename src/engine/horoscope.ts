import {ashtakuta,type AshtakutaScore} from './ashtakuta';
import {NADI,GANA} from './ashtakuta';
export {NADI,GANA} from './ashtakuta';
import {Body} from '@kuntay/swisseph';
import type {PanchangEngine} from './panchang';
import type {Place,TimePeriod} from './types';
import {fromJd,mod,toJd} from './dates';
export const PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'] as const;
export type PlanetName=typeof PLANETS[number];
export interface ChartPlanet {name:PlanetName;longitude:number;sign:number;navamsa:number;house:number;navamsaHouse:number}
export interface Horoscope {lagnaLongitude:number;lagna:number;navamsaLagna:number;planets:ChartPlanet[];kuja:{lagna:{house:number;pattern:boolean};moon:{house:number;pattern:boolean};venus:{house:number;pattern:boolean}}}
export interface ChartBirth {nakshatra:number;rashi:number;chart:Horoscope}
export interface PairReview {ashtakuta:[AshtakutaScore,AshtakutaScore];nadi:[number,number];sameNadi:boolean;gana:[number,number];rajju:[number,number];sameRajju:boolean;bhakoot:[number,number];bhakootPattern:boolean;tara:[number,number];vedha:boolean;kujaPattern:[boolean,boolean]}
export interface ElectionCheck {key:string;pass:boolean;counts?:number[];exception?:string}
export interface ElectionSlot extends TimePeriod {chart:Horoscope;checks:ElectionCheck[];panchaka:number;transits:{sun:number;jupiter:number}[]}
export const navamsaSign=(longitude:number)=>Math.floor(mod(longitude,360)*9/30)%12;
export const wholeSignHouse=(sign:number,lagna:number)=>mod(sign-lagna,12)+1;
export const RAJJU=[0,1,2,3,4,3,2,1,0,0,1,2,3,4,3,2,1,0,0,1,2,3,4,3,2,1,0] as const;
const VEDHA=[[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[4,13],[4,22],[13,22]];
export function pairReview(a:ChartBirth,b:ChartBirth):PairReview{
 const distances:[number,number]=[wholeSignHouse(b.rashi,a.rashi),wholeSignHouse(a.rashi,b.rashi)];
 const kuja=(c:Horoscope)=>Object.values(c.kuja).some(v=>v.pattern);
 return {ashtakuta:[ashtakuta(a,b),ashtakuta(b,a)],nadi:[NADI[a.nakshatra],NADI[b.nakshatra]],sameNadi:NADI[a.nakshatra]===NADI[b.nakshatra],gana:[GANA[a.nakshatra],GANA[b.nakshatra]],rajju:[RAJJU[a.nakshatra],RAJJU[b.nakshatra]],sameRajju:RAJJU[a.nakshatra]===RAJJU[b.nakshatra],bhakoot:distances,bhakootPattern:[2,5,6,8,9,12].includes(distances[0]),tara:[mod(b.nakshatra-a.nakshatra,27)%9+1,mod(a.nakshatra-b.nakshatra,27)%9+1],vedha:VEDHA.some(([x,y])=>(a.nakshatra===x&&b.nakshatra===y)||(a.nakshatra===y&&b.nakshatra===x)),kujaPattern:[kuja(a.chart),kuja(b.chart)]};
}
const bodies=[Body.Sun,Body.Moon,Body.Mars,Body.Mercury,Body.Jupiter,Body.Venus,Body.Saturn,Body.MeanNode];
export function horoscope(engine:PanchangEngine,jd:number,place:Place):Horoscope{
 const asc=engine.ascendant(jd,place),lagna=Math.floor(asc/30),navamsaLagna=navamsaSign(asc);
 const positions=bodies.map(body=>engine.longitude(jd,body,true));positions.push(mod(positions[7]+180,360));
 const planets=positions.map((longitude,i)=>{const sign=Math.floor(longitude/30),navamsa=navamsaSign(longitude);return {name:PLANETS[i],longitude,sign,navamsa,house:wholeSignHouse(sign,lagna),navamsaHouse:wholeSignHouse(navamsa,navamsaLagna)};});
 const mars=planets[2].sign,flag=(anchor:number)=>{const house=wholeSignHouse(mars,anchor);return {house,pattern:[1,2,4,7,8,12].includes(house)};};
 return {lagnaLongitude:asc,lagna,navamsaLagna,planets,kuja:{lagna:flag(lagna),moon:flag(planets[1].sign),venus:flag(planets[5].sign)}};
}
export function electionChecks(chart:Horoscope,births:ChartBirth[],activity:string,tithi:number,nakshatra:number,weekday:number,allowedLagnas?:readonly number[]){
 const checks:ElectionCheck[]=[];
 const occupants=(house:number)=>chart.planets.filter(p=>p.house===house);
 const clear=(house:number)=>occupants(house).length===0||(activity==='marriage'&&occupants(house).every(p=>p.name==='Jupiter'));
 const natalRasi=births.map(b=>wholeSignHouse(chart.lagna,b.chart.lagna)),natalD9=births.map(b=>wholeSignHouse(chart.navamsaLagna,b.chart.navamsaLagna));
 checks.push({key:'Natal Lagna distance',pass:natalRasi.every(n=>![8,12].includes(n)),counts:natalRasi});
 checks.push({key:'Natal Navamsa distance',pass:natalD9.every(n=>![8,12].includes(n)),counts:natalD9});
 checks.push({key:'Selected Lagna',pass:allowedLagnas?allowedLagnas.includes(chart.lagna):activity==='marriage'?chart.lagna!==0:true});
 checks.push({key:'Navamsa lord',pass:[1,2,3,5,6,8,11].includes(chart.navamsaLagna)});
 checks.push({key:'Eighth house clear',pass:clear(8),exception:activity==='marriage'&&occupants(8).length&&clear(8)?'Jupiter':undefined});
 checks.push({key:'Moon placement',pass:![6,8,12].includes(chart.planets[1].house),counts:[chart.planets[1].house]});
 checks.push({key:'Lagna free of malefics',pass:!chart.planets.some(p=>['Sun','Mars','Saturn','Rahu','Ketu'].includes(p.name)&&p.house===1)});
 if(activity==='marriage'){
  checks.push({key:'Seventh house clear',pass:clear(7),exception:occupants(7).length&&clear(7)?'Jupiter':undefined});
  checks.push({key:'Venus outside sixth',pass:chart.planets[5].house!==6});
 }
 if(activity==='grihapravesh')checks.push({key:'Fourth house clear',pass:occupants(4).length===0});
 if(activity==='annaprashana'){checks.push({key:'Tenth house clear',pass:occupants(10).length===0});checks.push({key:'Moon placement',pass:chart.planets[1].house!==1});}
 const panchaka=(tithi+1+nakshatra+1+weekday+1+chart.lagna+1)%9;
 checks.push({key:'Panchaka Rahita',pass:[0,3,5,7].includes(panchaka),counts:[panchaka]});
 return {checks,panchaka};
}
/** Cuts every D1/D9 planetary sign change; the Moon moves < one Navamsa per 30 min. */
function planetCuts(engine:PanchangEngine,start:number,end:number){
 const cuts:number[]=[];
 for(const body of bodies)for(let a=start;a<end;a=Math.min(end,a+1/48)){
  const b=Math.min(end,a+1/48),pieces=[a,b],sa=engine.longitudeSpeed(a,body),sb=engine.longitudeSpeed(b,body);
  if(sa*sb<0){let lo=a,hi=b;while(hi-lo>.05/86400){const mid=(lo+hi)/2;if(engine.longitudeSpeed(mid,body)*sa>0)lo=mid;else hi=mid;}pieces.splice(1,0,(lo+hi)/2);}
  for(let i=0;i<pieces.length-1;i++){
   const x=pieces[i],y=pieces[i+1],cell=Math.floor(engine.longitude(x,body,true)/(360/108));
   if(Math.floor(engine.longitude(y,body,true)/(360/108))===cell)continue;
   let lo=x,hi=y;while(hi-lo>0.05/86400){const mid=(lo+hi)/2;if(Math.floor(engine.longitude(mid,body,true)/(360/108))===cell)lo=mid;else hi=mid;}cuts.push((lo+hi)/2);
  }
 }

 return cuts;
}
export function electionSlots(engine:PanchangEngine,base:TimePeriod,place:Place,births:ChartBirth[],activity:string,tithi:number,nakshatra:number,weekday:number,minutes:number,allowedLagnas?:readonly number[]):ElectionSlot[]{
 if(Math.abs(place.latitude)>=66)throw new Error('HOROSCOPE_LOCATION');
 // The whole ceremony fits the Panchang window; Lagna/Navamsa checks apply to its start.
 const start=base.start,end=base.end-minutes/1440;
 if(end-start<60/86400)return [];
 const cuts=[start,end,...planetCuts(engine,start,end)];
 for(let at=start,steps=0;at<end&&steps<200;steps++){
  const next=engine.nextAscendantBoundary(at,place);if(next>=end)break;cuts.push(next);at=next+.1/86400;
 }
 const sorted=[...new Set(cuts)].sort((a,b)=>a-b),slots:ElectionSlot[]=[];
 for(let i=0;i<sorted.length-1;i++){
  const a=sorted[i],b=sorted[i+1],at=(a+b)/2;
  if(b-a<62/86400)continue;
  const chart=horoscope(engine,at,place),{checks,panchaka}=electionChecks(chart,births,activity,tithi,nakshatra,weekday,allowedLagnas);
  if(!checks.every(c=>c.pass))continue;
  const safeStart=toJd((Math.ceil(fromJd(a)/1000)+1)*1000),safeEnd=toJd((Math.floor(fromJd(b)/1000)-1)*1000);
  if(safeEnd-safeStart>=60/86400)slots.push({start:safeStart,end:safeEnd,chart,checks,panchaka,transits:births.map(b=>({sun:wholeSignHouse(chart.planets[0].sign,b.rashi),jupiter:wholeSignHouse(chart.planets[4].sign,b.rashi)}))});
 }
 return slots;
}
