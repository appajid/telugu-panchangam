import { beforeAll, describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createSwissEph } from '@kuntay/swisseph';
import { PanchangEngine } from '../src/engine/panchang';
import { festivalYear, type Festival } from '../src/engine/festivals';
import { places, type PanchangDay } from '../src/engine/types';
import { plainDate } from '../src/engine/dates';
import { choghadiya } from '../src/engine/daily-extras';
let engine:PanchangEngine,days:PanchangDay[],events:Festival[];
beforeAll(async()=>{
 const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async f=>[f,new Uint8Array(await readFile(`public/ephe/${f}`))])));
 engine=new PanchangEngine(await createSwissEph({files}));
 const start=plainDate('2026-01-01');days=Array.from({length:365},(_,i)=>engine.calculate(start.add({days:i}).toString(),places[0]));
 events=festivalYear(days,engine,places[0]);
},30000);
describe('reference-inspired daily and festival sections',()=>{
 it.each([['ugadi','2026-03-19'],['rama-navami','2026-03-26'],['ganesha','2026-09-14'],['deepavali','2026-11-08'],['shivaratri','2026-02-15'],['sankranti','2026-01-14']])('calculates %s at the expected 2026 observance date',(id,date)=>{
  expect(events.find(e=>e.id===id)?.date).toBe(date);
 });
 it('retains unique Ekadashis in civil 2026 including both adhika-masa fasts',()=>{
  const ekadashis=events.filter(e=>e.category==='ekadashi');
  expect(ekadashis).toHaveLength(24);
  expect(new Set(ekadashis.map(e=>e.id)).size).toBe(24);
  expect(ekadashis.some(e=>e.name==='పద్మినీ ఏకాదశి')).toBe(true);
  expect(ekadashis.some(e=>e.name==='పరమా ఏకాదశి')).toBe(true);
  for(const e of ekadashis)if(e.parana)expect(e.parana.end).toBeGreaterThan(e.parana.start);
 });
 it('orders all 8 daytime and 8 nighttime Choghadiyas with complete coverage',()=>{
  const day=days[0];
  for(const [list,start,end] of [[day.dayChoghadiya,day.sunrise,day.sunset],[day.nightChoghadiya,day.sunset,day.nextSunrise]] as const) {
   expect(list).toHaveLength(8);expect(list[0].start).toBe(start);expect(list[7].end).toBe(end);
   for(let i=1;i<8;i++)expect(list[i].start).toBe(list[i-1].end);
  }
  expect(choghadiya(0,0,1).map(p=>p.name)).toEqual(['ఉద్వేగ','చర','లాభ','అమృత','కాల','శుభ','రోగ','ఉద్వేగ']);
  expect(choghadiya(0,0,1,true).map(p=>p.name)).toEqual(['శుభ','అమృత','చర','రోగ','కాల','లాభ','ఉద్వేగ','శుభ']);
 });
 it('computes pada, illumination, and muhurta bounds',()=>{
  for(const day of days) {
   expect(day.nakshatraPada).toBeGreaterThanOrEqual(1);expect(day.nakshatraPada).toBeLessThanOrEqual(4);
   expect(day.illumination).toBeGreaterThanOrEqual(0);expect(day.illumination).toBeLessThanOrEqual(1);
   expect(day.brahma.end).toBeLessThan(day.sunrise);
   expect(day.abhijit===null).toBe(day.weekday===3);
   if(day.abhijit){expect(day.abhijit.start).toBeGreaterThan(day.sunrise);expect(day.abhijit.end).toBeLessThan(day.sunset);}
   for(const period of day.amrita){expect(period.end).toBeGreaterThan(day.sunrise);expect(period.start).toBeLessThan(day.nextSunrise);}
  }
 });
 it('detects the sidereal Makara ingress within January 14',()=>{
  const day=days.find(d=>d.date==='2026-01-14')!;
  expect(day.solarIngress?.sign).toBe(9);
  expect(engine.longitude(day.solarIngress!.at-1/86400,0,true)).toBeLessThan(270);
  expect(engine.longitude(day.solarIngress!.at+1/86400,0,true)).toBeGreaterThan(270);
 });
});
