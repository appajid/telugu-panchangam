import { beforeAll, describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createSwissEph, Body } from '@kuntay/swisseph';
import { PanchangEngine } from '../src/engine/panchang';
import { addDays, dateAt, MAX_DATE, MIN_DATE, plainDate, startOfLocalDay } from '../src/engine/dates';
import { places, type AngaKind, type PanchangDay } from '../src/engine/types';
import { karanaIndex } from '../src/engine/names';
import nativeReference from './native-reference.json';
import { compactTime } from '../src/format';
import { nakshatraVarjyam } from '../src/engine/varjyam';
let engine:PanchangEngine;
beforeAll(async()=>{
 const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async f=>[f,new Uint8Array(await readFile(`public/ephe/${f}`))])));
 engine=new PanchangEngine(await createSwissEph({files}));
});
function assertDay(day:PanchangDay) {
 expect(day.sunset).toBeGreaterThan(day.sunrise);
 expect(day.nextSunrise).toBeGreaterThan(day.sunset);
 for(const event of [day.panchangMoonrise,day.panchangMoonset])if(event!==null){expect(event).toBeGreaterThanOrEqual(day.sunrise);expect(event).toBeLessThan(day.nextSunrise);}
 expect(day.month.start).toBeLessThanOrEqual(day.sunrise);
 expect(day.month.end).toBeGreaterThan(day.sunrise);
 expect(day.month.end-day.month.start).toBeGreaterThan(29);
 expect(day.month.end-day.month.start).toBeLessThan(30);
 for(const kind of ['tithi','nakshatra','yoga','karana'] as AngaKind[]) {
  const periods=day.angas[kind];
  const count=kind==='tithi'?30:kind==='karana'?60:27;
  expect(periods.length).toBeGreaterThanOrEqual(1);
  expect(periods[0].start).toBe(day.sunrise);
  expect(periods.at(-1)!.end).toBeGreaterThanOrEqual(day.nextSunrise);
  for(const period of periods) {
   expect(period.index).toBeGreaterThanOrEqual(0);expect(period.index).toBeLessThan(count);
   expect(Math.floor(engine.angle(period.end-1/86400,kind)/(360/count))).toBe(period.index);
   expect(Math.floor(engine.angle(period.end+1/86400,kind)/(360/count))).toBe((period.index+1)%count);
  }
 }
 for(const period of [day.rahu,day.yamaganda,day.gulika]) {
  expect(period.start).toBeGreaterThanOrEqual(day.sunrise);
  expect(period.end).toBeLessThanOrEqual(day.sunset);
  expect((period.end-period.start)*8).toBeCloseTo(day.sunset-day.sunrise,7);
 }
 for(const period of day.varjyam) {
  expect(period.end).toBeGreaterThan(period.start);
  expect(period.start).toBeLessThan(day.nextSunrise);
  expect(period.end).toBeGreaterThan(day.sunrise);
 }
}
describe('astronomical Panchangam',()=>{
 it('retains a Nakshatra transition within a fraction of a second before next sunrise',()=>{const day=engine.calculate('2049-12-24',places[0]);assertDay(day);const periods=day.angas.nakshatra;expect(periods.at(-1)!.end).toBeGreaterThanOrEqual(day.nextSunrise);for(let i=1;i<periods.length;i++)expect(periods[i].start).toBe(periods[i-1].end);});
 it('rounds the December 6 Hyderabad daily timings to the nearest minute',()=>{
  const day=engine.calculate('2026-12-06',places[0]);
  const fmt=(jd:number)=>compactTime(jd,places[0].timeZone,{hour24:false},day.date);
  expect(fmt(day.angas.tithi[0].end)).toBe('2:23a+1');
  expect(fmt(day.angas.nakshatra[0].end)).toBe('1:38p');
  expect(day.varjyam.map(p=>[fmt(p.start),fmt(p.end)])).toContainEqual(['7:45p','9:29p']);
 });
 it('uses full nakshatra durations and preserves both Telugu Mula windows',()=>{
  expect(nakshatraVarjyam(18,0,60)).toEqual([{start:20,end:24},{start:56,end:60}]);
  expect(nakshatraVarjyam(15,100,130)).toEqual([{start:107,end:109}]);
 });
 it('matches independently compiled native Swiss Ephemeris at 2010, 2026, and 2110',()=>{
  for(const ref of nativeReference) {
   expect(engine.longitude(ref.jd,Body.Sun)).toBeCloseTo(ref.sun,7);
   expect(engine.longitude(ref.jd,Body.Moon)).toBeCloseTo(ref.moon,7);
   expect(engine.longitude(ref.jd,Body.Moon,true)).toBeCloseTo(ref.siderealMoon,7);
   expect(engine.calculate(`${ref.year}-01-01`,places[0]).sunrise).toBeCloseTo(ref.sunrise,7);
  }
 });
 it('supports both inclusive endpoints and rejects invalid dates',()=>{
  assertDay(engine.calculate(MIN_DATE,places[0]));assertDay(engine.calculate(MAX_DATE,places[0]));
  for(const date of ['2009-12-31','2111-01-01','2026-02-30','2026-2-3','garbage'])expect(()=>engine.calculate(date,places[0])).toThrow();
 });
 it.each([['2024-04-09',37,1946],['2025-03-30',38,1947]])('changes Telugu and Saka years at Ugadi %s',(date,samvatsara,saka)=>{
  const current=engine.calculate(date as string,places.find(p=>p.id==='tirupati')!);
  const previous=engine.calculate(addDays(date as string,-1),places.find(p=>p.id==='tirupati')!);
  expect(current.month.index).toBe(0);expect(current.samvatsara).toBe(samvatsara);expect(current.saka).toBe(saka);
  expect(previous.saka).toBe(Number(saka)-1);expect(previous.samvatsara).toBe(Number(samvatsara)-1);
 });
 it('shows the within-day Chaitra / year transition on Ugadi 2026 without relabelling sunrise',()=>{
  // TTD observes Ugadi on March 19. At Tirupati sunrise it is still
  // Amavasya; Pratipada starts after sunrise and is absent next sunrise.
  const day=engine.calculate('2026-03-19',places.find(p=>p.id==='tirupati')!);
  expect(day.month.index).toBe(11);expect(day.saka).toBe(1947);
  expect(day.angas.tithi[0].index).toBe(29);
  expect(day.angas.tithi.map(p=>p.index)).toContain(0);
  expect(day.monthTransition?.month.index).toBe(0);
  expect(day.monthTransition?.saka).toBe(1948);expect(day.monthTransition?.samvatsara).toBe(39);
  expect(engine.calculate('2026-03-20',places.find(p=>p.id==='tirupati')!).angas.tithi[0].index).toBe(1);
 });
 it('keeps adhika and nija Sravana distinct in 2023',()=>{
  const adhika=engine.calculate('2023-07-20',places[0]);const nija=engine.calculate('2023-08-20',places[0]);
  expect(adhika.month.index).toBe(4);expect(adhika.month.adhika).toBe(true);
  expect(nija.month.index).toBe(4);expect(nija.month.adhika).toBe(false);
 });
 it('solves consecutive new moons across the 360-degree wrap',()=>{
  const month=engine.lunarMonth(engine.calculate('2026-03-19',places[0]).sunrise);
  const next=engine.lunarMonth(month.end+1/86400);
  expect(next.start).toBeCloseTo(month.end,5);
  expect(next.end-next.start).toBeGreaterThan(29);
 });
 it('handles civil DST changes and location-dependent sunrise',()=>{
  const ny=places.find(p=>p.id==='new-york')!;
  expect((startOfLocalDay('2026-03-09',ny.timeZone)-startOfLocalDay('2026-03-08',ny.timeZone))*24).toBeCloseTo(23,6);
  const day=engine.calculate('2026-03-08',ny);assertDay(day);
  expect(dateAt(day.sunrise,ny.timeZone)).toBe('2026-03-08');
  expect(engine.calculate('2026-03-08',places[0]).sunrise).not.toBe(day.sunrise);
 });
 it('reports polar no-sunrise conditions instead of inventing a day',()=>{
  expect(()=>engine.calculate('2026-12-06',{...places[0],latitude:78.2232,longitude:15.6469,timeZone:'Arctic/Longyearbyen'})).toThrow(/Sunrise/);
 });
 it('refuses Swiss-to-Moshier fallback when data files are missing',async()=>{
  const empty=new PanchangEngine(await createSwissEph());
  expect(()=>empty.longitude(2461000,Body.Moon)).toThrow(/unavailable/);
 });
 it('maps all 60 half-tithis to the 11 karanas',()=>{
  expect(karanaIndex(0)).toBe(10);expect(karanaIndex(1)).toBe(0);expect(karanaIndex(56)).toBe(6);
  expect([57,58,59].map(karanaIndex)).toEqual([7,8,9]);
 });
 it('checks every calendar month across 2010–2110 and transition roots',()=>{
  for(let year=2010;year<=2110;year++)for(let month=1;month<=12;month++) {
   assertDay(engine.calculate(`${year}-${String(month).padStart(2,'0')}-15`,places[0]));
  }
 },120000);
});
