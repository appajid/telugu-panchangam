import {beforeAll,expect,it} from 'vitest';
import {readFile} from 'node:fs/promises';
import {createSwissEph,Body} from '@kuntay/swisseph';
import {PanchangEngine} from '../src/engine/panchang';
import {EclipseCalendar} from '../src/engine/eclipses';
import {MuhurtaFinder,birthInstant,personalStrength,strengthPasses,validateMuhurtaRequest,MUHURTA_RULES,MUHURTA_BAD_YOGAS,type MuhurtaRequest,type BirthPerson} from '../src/engine/muhurtams';
import {places} from '../src/engine/types';
import {dateAt,fromJd,mod,startOfLocalDay} from '../src/engine/dates';
import {karanaIndex} from '../src/engine/names';
import {muhurtaKeys} from '../src/i18n/muhurta-messages';
import {translate,languages} from '../src/i18n';
let engine:PanchangEngine,finder:MuhurtaFinder;
const person:BirthPerson={name:'Example A',date:'1990-08-15',time:'10:30:00',place:places[0]};
const query=(patch:Partial<MuhurtaRequest>={}):MuhurtaRequest=>({activity:'general',from:'2027-01-01',to:'2027-03-31',place:places[0],people:[person],minutes:30,night:true,...patch});
beforeAll(async()=>{const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async n=>[n,new Uint8Array(await readFile('public/ephe/'+n))])));const swe=await createSwissEph({files});engine=new PanchangEngine(swe);finder=new MuhurtaFinder(engine,new EclipseCalendar(swe));});
it('derives birth stars from the actual local birth time, including dates before 2010',()=>{
 expect(new Date(fromJd(birthInstant(person))).toISOString()).toBe('1990-08-15T05:00:00.000Z');
 const p=finder.profile(person),moon=engine.longitude(birthInstant(person),Body.Moon,true);expect(p.nakshatra).toBe(Math.floor(moon/(360/27)));expect(p.rashi).toBe(Math.floor(moon/30));
 expect(()=>finder.profile({...person,date:'1900-01-01'})).not.toThrow();
});
it('rejects invalid, nonexistent and ambiguous birth times rather than guessing',()=>{
 for(const patch of [{date:'2026-02-30'},{time:''},{time:'25:00'},{date:'1899-12-31'}])expect(()=>birthInstant({...person,...patch})).toThrow();
 const ny=places.find(p=>p.id==='new-york')!;
 for(const [date,time]of [['2026-03-08','02:30'],['2026-11-01','01:30']])expect(()=>birthInstant({...person,date,time,place:ny})).toThrow('MUHURTA_BIRTH_TIME_ZONE');
});
it('counts Tarabalam and Chandrabalam inclusively and wraps correctly',()=>{
 expect(personalStrength({nakshatra:9,rashi:11},26,0)).toEqual({tara:9,chandra:2});
 expect(personalStrength({nakshatra:26,rashi:11},9,1)).toEqual({tara:2,chandra:3});
 expect(strengthPasses({tara:2,chandra:3})).toBe(true);expect(strengthPasses({tara:1,chandra:3})).toBe(false);expect(strengthPasses({tara:2,chandra:8})).toBe(false);
});
it('enforces both marriage participants, birth-before-event and bounded date ranges',()=>{
 expect(()=>validateMuhurtaRequest(query({activity:'marriage'}))).toThrow('MUHURTA_PEOPLE');
 expect(()=>validateMuhurtaRequest(query({from:'2027-04-01'}))).toThrow('MUHURTA_RANGE');
 expect(()=>validateMuhurtaRequest(query({to:'2028-01-02'}))).toThrow('MUHURTA_RANGE');
 expect(()=>validateMuhurtaRequest(query({people:[{...person,date:'2028-01-01'}]}))).toThrow('MUHURTA_BIRTH_AFTER');
 expect(()=>validateMuhurtaRequest(query({minutes:0}))).toThrow('MUHURTA_OPTIONS');
});
it('returns real, disjoint candidate windows that pass every participant at both ends',()=>{
 const q=query(),result=finder.search(q);expect(result.candidates.length).toBeGreaterThan(0);expect(result.daysSearched).toBe(90);
 for(const c of result.candidates){
  expect((c.end-c.start)*1440).toBeGreaterThanOrEqual(q.minutes-1e-6);
  const day=engine.calculate(c.panchangDate,q.place);const windows=[day.rahu,day.yamaganda,day.gulika,...day.durmuhurta,...day.varjyam];
  for(const at of [c.start+1/86400,(c.start+c.end)/2,c.end-1/86400]){
   const moon=engine.longitude(at,Body.Moon,true),n=Math.floor(moon/(360/27)),r=Math.floor(moon/30);
   expect(strengthPasses(personalStrength(result.profiles[0],n,r))).toBe(true);
   expect(MUHURTA_BAD_YOGAS).not.toContain(Math.floor(engine.angle(at,'yoga')/(360/27)));
   expect([6,7,8,9]).not.toContain(karanaIndex(Math.floor(engine.angle(at,'karana')/6)));
   for(const w of windows)expect(at<=w.start||at>=w.end).toBe(true);
   for(const [body,orb]of [[Body.Jupiter,11],[Body.Venus,10]]){const d=mod(engine.longitude(at,body)-engine.longitude(at,Body.Sun),360);expect(Math.min(d,360-d)).toBeGreaterThan(orb);}
  }
 }
});
it('requires common strength for all people and respects no-night and not-before filters',()=>{
 const p2={...person,name:'Example B',date:'1992-05-10'},q=query({people:[person,p2],night:false,notBefore:startOfLocalDay('2027-02-01',places[0].timeZone)}),result=finder.search(q);
 for(const c of result.candidates){expect(c.start).toBeGreaterThanOrEqual(q.notBefore!);expect(c.personal).toHaveLength(2);expect(c.personal.every(strengthPasses)).toBe(true);const day=engine.calculate(c.panchangDate,q.place);expect(c.end).toBeLessThanOrEqual(day.sunset);}
});
it('uses distinct activity profiles and excludes Adhika month windows',()=>{
 const result=finder.search(query({activity:'grihapravesh',from:'2023-07-20',to:'2023-08-10'}));expect(result.candidates).toEqual([]);
 const marriage=finder.search(query({activity:'marriage',includeChartReview:true,to:'2027-12-31',people:[person,{...person,name:'Example B'}]}));
 expect(marriage.candidates.length).toBeGreaterThan(0);
 for(const c of marriage.candidates){expect(MUHURTA_RULES.marriage.nakshatras).toContain(c.nakshatra);expect(MUHURTA_RULES.marriage.tithis).toContain(c.tithi%15+1);}
});
it('localizes every new form/control message and keeps Western digits',()=>{
 for(const {id}of languages.filter(l=>l.id!=='en'))for(const key of muhurtaKeys){const translated=translate(key,id);expect(translated,`${id} ${key}`).not.toBe(key);expect(translated).not.toMatch(/[\u0966-\u096f\u0c66-\u0c6f\u09e6-\u09ef]/);}
});

it('retains the originating sunrise date for after-midnight candidates and clips the last civil date',()=>{
 const q=query({activity:'general',from:'2027-01-01',to:'2027-12-31'}),result=finder.search(q);
 expect(result.candidates.some(c=>c.date!==c.panchangDate)).toBe(true);
 for(const c of result.candidates){expect(c.start).toBeGreaterThanOrEqual(startOfLocalDay(q.from,q.place.timeZone));expect(c.end).toBeLessThanOrEqual(startOfLocalDay('2028-01-01',q.place.timeZone));expect(dateAt(c.start,q.place.timeZone)).toBe(c.date);}
});
it('excludes locally visible eclipse dates from the search',()=>{
 const dallas={...places[0],id:'dallas',name:'Dallas',english:'Dallas',latitude:32.7767,longitude:-96.797,timeZone:'America/Chicago'};
 const result=finder.search(query({from:'2024-04-07',to:'2024-04-09',place:dallas}));expect(result.excludedEclipseDates).toContain('2024-04-08');expect(result.candidates.every(c=>c.date!=='2024-04-08')).toBe(true);
});
it('applies age exclusions to actual search windows and keeps review-only behaviour available',()=>{
 const custom={regional:'telugu' as const,age:'custom' as const,ageUnit:'years' as const,minAge:100,maxAge:101,annaprashanaMonths:'raman' as const,upanayanamYear:8 as const};
 const filtered=finder.search(query({tradition:custom}));expect(filtered.candidates).toEqual([]);expect(filtered.excludedAgeDates.length).toBeGreaterThan(0);
 const unfiltered=finder.search(query({tradition:{...custom,age:'review'}}));expect(unfiltered.candidates.length).toBeGreaterThan(0);expect(unfiltered.candidates.every(c=>c.traditionChecks[0].pass===null)).toBe(true);
});
it('filters actual Simhastha marriage windows without substituting a twelve-day festival period',()=>{
 const tradition={regional:'telugu' as const,age:'review' as const,ageUnit:'years' as const,minAge:0,maxAge:120,annaprashanaMonths:'raman' as const,upanayanamYear:8 as const,simhastha:'between' as const,meshaException:false};
 const result=finder.search(query({activity:'marriage',people:[person,{...person,name:'Example B'}],includeChartReview:true,tradition}));
 expect(result.excludedRegionalDates.length).toBeGreaterThan(0);expect(result.candidates.length).toBeGreaterThan(0);expect(result.candidates.every(c=>c.date>='2027-01-25')).toBe(true);
 for(const c of result.candidates)for(const at of [c.start,c.end])expect(Math.floor(engine.longitude(at,Body.Jupiter,true)/30)).not.toBe(4);
});
