import {Body,EclipseFlag,type SwissEph,type EclipseTimings} from '@kuntay/swisseph';
import {startOfLocalDay} from './dates';
import type {Place} from './types';
export interface EclipseContact {name:'penumbralBegin'|'partialBegin'|'totalityBegin'|'maximum'|'totalityEnd'|'partialEnd'|'penumbralEnd';at:number;visible:boolean}
export interface LocalEclipse {
 body:'solar'|'lunar';kind:'total'|'annular'|'hybrid'|'partial'|'penumbral';maximum:number;maximumVisible:boolean;
 magnitude:number;obscuration?:number;contacts:EclipseContact[];rise?:number;set?:number;
}
const contactFlags={penumbralBegin:EclipseFlag.PenumbralBeginVisible,partialBegin:EclipseFlag.PartialBeginVisible,totalityBegin:EclipseFlag.TotalBeginVisible,maximum:EclipseFlag.MaxVisible,totalityEnd:EclipseFlag.TotalEndVisible,partialEnd:EclipseFlag.PartialEndVisible,penumbralEnd:EclipseFlag.PenumbralEndVisible};
export class EclipseCalendar {
 private cache=new Map<string,LocalEclipse[]>();
 constructor(private swe:SwissEph){}
 year(year:number,place:Place):LocalEclipse[]{
  if(!Number.isInteger(year)||year<2010||year>2110)throw new Error('Supported eclipse years: 2010–2110.');
  const key=JSON.stringify([year,place]);const cached=this.cache.get(key);if(cached)return cached;
  const start=startOfLocalDay(`${year}-01-01`,place.timeZone),end=startOfLocalDay(`${year+1}-01-01`,place.timeZone),events:LocalEclipse[]=[];
  // Validate real Swiss files before calling eclipse routines, which lack a
  // returned ephemeris-source field. Never accept a silent Moshier fallback.
  for(const body of [Body.Sun,Body.Moon]){const p=this.swe.calc(start,body,{ephemeris:'swiss'});if(p.ephemeris!=='swiss'||p.warning)throw new Error('Swiss eclipse ephemeris unavailable.');}
  for(const body of ['solar','lunar'] as const){
   let cursor=start-1;
   for(let i=0;i<12;i++){
    const result=body==='solar'?this.swe.solarEclipse(cursor,{ephemeris:'swiss',place}):this.swe.lunarEclipse(cursor,{ephemeris:'swiss',place});
    const maximum=result.timings.maximum;
    if(!Number.isFinite(maximum)||maximum<=cursor)throw new Error('Invalid eclipse search result.');
    if(maximum>=end)break;
    if(maximum>=start&&result.local?.visible){
     const contacts=(Object.keys(contactFlags) as (keyof typeof contactFlags)[]).flatMap(name=>{const at=(result.timings as EclipseTimings&{penumbralBegin?:number;penumbralEnd?:number})[name];return at?[{name,at,visible:(result.flags&contactFlags[name])!==0}]:[];});
     events.push({body,kind:result.kind,maximum,maximumVisible:(result.flags&EclipseFlag.MaxVisible)!==0,magnitude:result.local.magnitude,
      obscuration:'obscuration'in result.local?result.local.obscuration:undefined,contacts,
      rise:'sunrise'in result.timings?result.timings.sunrise:'moonrise'in result.timings?result.timings.moonrise:undefined,
      set:'sunset'in result.timings?result.timings.sunset:'moonset'in result.timings?result.timings.moonset:undefined});
    }
    cursor=maximum+1;
   }
  }
  events.sort((a,b)=>a.maximum-b.maximum);this.cache.set(key,events);if(this.cache.size>15)this.cache.delete(this.cache.keys().next().value!);return events;
 }
}
