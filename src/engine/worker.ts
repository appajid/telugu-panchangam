import {MuhurtaFinder,type MuhurtaRequest} from './muhurtams';
import { createSwissEph } from '@kuntay/swisseph';
import {EclipseCalendar} from './eclipses';
import { PanchangEngine } from './panchang';
import type { Place } from './types';
import { festivalYear, type Festival, type Tradition } from './festivals';
import { plainDate } from './dates';
const engine=(async()=>{
 const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async name=>{
  const response=await fetch(`${import.meta.env.BASE_URL}ephe/${name}`);
  if(!response.ok) throw new Error(`Unable to load ${name}. Please reconnect and reload.`);
  return [name,new Uint8Array(await response.arrayBuffer())];
 })));
 const swe=await createSwissEph({files});
 return {panchang:new PanchangEngine(swe),eclipses:new EclipseCalendar(swe)};
})();
// Attach a rejection handler immediately; requests receive the actual error below.
void engine.catch(()=>{});
const years=new Map<string,Festival[]>();
self.onmessage=async(event:MessageEvent<{id:number;kind:'days'|'festivals'|'eclipses'|'muhurtams';dates:string[];year:number;tradition:Tradition;place:Place;query?:MuhurtaRequest}>)=>{
 const {id,dates,place,kind,year,tradition}=event.data;
 try {
  const calculators=await engine;
  const calculator=calculators.panchang;
  if(kind==='muhurtams'){if(!event.data.query)throw new Error('MUHURTA_OPTIONS');postMessage({id,result:new MuhurtaFinder(calculator,calculators.eclipses).search(event.data.query)});return;}
  if(kind==='eclipses'){postMessage({id,result:calculators.eclipses.year(year,place)});return;}
  if(kind==='festivals') {
   if(!Number.isInteger(year)||year<2010||year>2110)throw new Error('Supported festival years: 2010–2110.');
   const key=JSON.stringify([year,place,tradition]);let result=years.get(key);
   if(!result) {
    const start=plainDate(`${year}-01-01`),count=start.daysInYear;
    const days=Array.from({length:count},(_,i)=>calculator.calculate(start.add({days:i}).toString(),place));
    result=festivalYear(days,calculator,place,tradition);years.set(key,result);
    if(years.size>10)years.delete(years.keys().next().value!);
   }
   postMessage({id,result});
  } else postMessage({id,result:dates.map(date=>calculator.calculate(date,place))});
 }
 catch(error) {postMessage({id,error:error instanceof Error?error.message:String(error)});}
};
