import {beforeAll,expect,it} from 'vitest';
import {readFile} from 'node:fs/promises';
import {createSwissEph} from '@kuntay/swisseph';
import {PanchangEngine} from '../src/engine/panchang';
import {EclipseCalendar} from '../src/engine/eclipses';
import {MuhurtaFinder} from '../src/engine/muhurtams';
import {horoscope,navamsaSign,wholeSignHouse,pairReview,electionChecks,NADI,GANA,RAJJU} from '../src/engine/horoscope';
import {ACTIVITY_NAMES,MUHURTA_RULES,type MuhurtaActivity} from '../src/engine/muhurta-activities';
import {places} from '../src/engine/types';
import {horoscopeKeys} from '../src/i18n/horoscope-messages';
import {translate,languages} from '../src/i18n';
import native from '../docs/horoscope-native-validation.json';
let engine:PanchangEngine,finder:MuhurtaFinder;
const person={name:'Example A',date:'1990-08-15',time:'10:30',place:places[0]};
beforeAll(async()=>{const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async n=>[n,new Uint8Array(await readFile('public/ephe/'+n))])));const swe=await createSwissEph({files});engine=new PanchangEngine(swe);finder=new MuhurtaFinder(engine,new EclipseCalendar(swe));});
it('maps all 108 Navamsa divisions without sign-boundary or zodiac-wrap errors',()=>{
 for(let n=0;n<108;n++){const edge=n*360/108;expect(navamsaSign(edge+1e-7)).toBe(n%12);expect(navamsaSign(edge-1e-7)).toBe((n+11)%12);}
 expect(navamsaSign(30)).toBe(9);expect(navamsaSign(60)).toBe(6);expect(navamsaSign(360)).toBe(0);
});
it('uses whole-sign houses rather than a degree-offset equal-house formula',()=>{expect(wholeSignHouse(0,0)).toBe(1);expect(wholeSignHouse(11,0)).toBe(12);expect(wholeSignHouse(0,11)).toBe(2);});
it('matches independently compiled native C ascendants and planetary fixtures',()=>{
 expect(native.passed).toBe(true);
 for(const ref of native.comparisons){const c=horoscope(engine,ref.jd,{...places[0],latitude:ref.latitude,longitude:ref.longitude});expect(c.lagnaLongitude).toBeCloseTo(ref.ascendant,7);expect(c.planets[1].longitude).toBeCloseTo(ref.moon,7);expect(c.planets[2].longitude).toBeCloseTo(ref.mars,7);expect(c.navamsaLagna).toBe(ref.navamsaLagna);}
});
it('uses birthplace for the ascendant and keeps geocentric planets unchanged at the same instant',()=>{
 const a=native.comparisons[0],b=native.comparisons[1];expect(a.jd).toBe(b.jd);expect(a.ascendant).not.toBe(b.ascendant);expect(a.moon).toBe(b.moon);
 const c=horoscope(engine,a.jd,places[0]);expect(c.planets).toHaveLength(9);expect((c.planets[8].sign-c.planets[7].sign+12)%12).toBe(6);expect((c.planets[8].navamsa-c.planets[7].navamsa+12)%12).toBe(6);
});
it('finds ascendant/Navamsa boundaries to subsecond precision',()=>{
 const jd=native.comparisons[0].jd,next=engine.nextAscendantBoundary(jd,places[0]);const before=navamsaSign(engine.ascendant(next-1/86400,places[0])),after=navamsaSign(engine.ascendant(next+1/86400,places[0]));expect(after).toBe((before+1)%12);expect(next).toBeGreaterThan(jd);expect(next-jd).toBeLessThan(1/24);
});
it('keeps 27-star categories complete and marks raw pair patterns without inventing a score',()=>{
 for(const table of [NADI,GANA])for(const n of [0,1,2])expect(table.filter(v=>v===n)).toHaveLength(9);
 expect(RAJJU.filter(v=>v===4)).toHaveLength(3);
 const a=finder.profile(person),same=pairReview(a,a);expect(same.sameNadi).toBe(true);expect(same.sameRajju).toBe(true);expect(same.tara).toEqual([1,1]);expect(same.bhakoot).toEqual([1,1]);expect('score' in same).toBe(false);
 const b={...a,nakshatra:17,rashi:(a.rashi+1)%12};const vedha=pairReview({...a,nakshatra:0},b);expect(vedha.vedha).toBe(true);expect(vedha.bhakootPattern).toBe(true);expect(vedha.vedha).toBe(pairReview(b,{...a,nakshatra:0}).vedha);
});
it('checks Kuja raw placements from Lagna, Moon and Venus independently',()=>{
 const c=finder.profile(person).chart;expect(c.kuja.lagna).toEqual({house:7,pattern:true});expect(c.kuja.moon).toEqual({house:12,pattern:true});expect(c.kuja.venus).toEqual({house:10,pattern:false});
});
it('holds every accepted start interval inside its Panchang window and keeps all chart checks valid',()=>{
 const q={activity:'general' as const,from:'2027-01-01',to:'2027-12-31',place:places[0],people:[person],minutes:30,night:true};const result=finder.search(q);expect(result.candidates.length).toBeGreaterThan(0);
 for(const c of result.candidates)for(const slot of c.elections){expect(slot.end-slot.start).toBeGreaterThanOrEqual(60/86400);expect(slot.end+q.minutes/1440).toBeLessThanOrEqual(c.end+1e-9);for(const at of [slot.start,slot.end]){const chart=horoscope(engine,at,q.place);expect(chart.lagna).toBe(slot.chart.lagna);expect(chart.navamsaLagna).toBe(slot.chart.navamsaLagna);const day=engine.calculate(c.panchangDate,q.place);expect(electionChecks(chart,result.profiles,q.activity,c.tithi,c.nakshatra,day.weekday).checks.every(k=>k.pass)).toBe(true);for(let i=0;i<chart.planets.length;i++){expect(chart.planets[i].sign).toBe(slot.chart.planets[i].sign);expect(chart.planets[i].navamsa).toBe(slot.chart.planets[i].navamsa);}}}
});
it('offers explicit chart-review windows without labeling them as qualified starts',()=>{
 const r=finder.search({activity:'marriage',from:'2027-01-01',to:'2027-03-31',place:places[0],people:[person,{...person,name:'Example B'}],minutes:30,night:true,includeChartReview:true});expect(r.pair).toBeDefined();expect(r.candidates.length).toBeGreaterThan(0);expect(r.candidates.some(c=>c.review&&!c.elections.length)).toBe(true);for(const c of r.candidates)expect(c.elections.length>0||!!c.review).toBe(true);
});
it('provides distinct profiles for all seven added activities and enforces daytime rules',()=>{
 expect(Object.keys(ACTIVITY_NAMES)).toHaveLength(10);
 const keys=['vehicle','property','business','namakarana','annaprashana','aksharabhyasam','upanayanam'] as const;
 expect(new Set(keys.map(k=>JSON.stringify(MUHURTA_RULES[k]))).size).toBe(7);
 for(const activity of keys){const r=finder.search({activity,from:'2027-01-01',to:'2027-03-31',place:places[0],people:[person],minutes:30,night:true,includeChartReview:true});for(const c of r.candidates){const day=engine.calculate(c.panchangDate,places[0]);expect(c.start).toBeGreaterThanOrEqual(day.sunrise);expect(c.end).toBeLessThanOrEqual(day.sunset);expect(MUHURTA_RULES[activity].nakshatras).toContain(c.nakshatra);if(MUHURTA_RULES[activity].waxingOnly)expect(c.tithi).toBeLessThan(15);}}
});
it('translates all new chart and activity labels in all supported languages',()=>{for(const {id}of languages.filter(l=>l.id!=='en'))for(const key of horoscopeKeys)expect(translate(key,id),`${id} ${key}`).not.toBe(key);});
it('applies the documented Jupiter-alone marriage exception without accepting Mars in the eighth',()=>{
 const birth=finder.profile(person),chart=structuredClone(birth.chart);
 chart.planets.forEach(p=>{p.house=2;});chart.planets[4].house=8;
 const withGuru=electionChecks(chart,[birth],'marriage',1,3,1).checks.find(c=>c.key==='Eighth house clear');expect(withGuru?.pass).toBe(true);expect(withGuru?.exception).toBe('Jupiter');
 chart.planets[2].house=8;expect(electionChecks(chart,[birth],'marriage',1,3,1).checks.find(c=>c.key==='Eighth house clear')?.pass).toBe(false);
});
