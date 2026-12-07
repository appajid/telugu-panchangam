import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {TimingSections} from '../src/components/ReferencePanels';
import {allowedWindows} from '../src/engine/observances';
import {beforeAll,expect,it} from 'vitest';
import {readFile} from 'node:fs/promises';
import {createSwissEph,type SwissEph} from '@kuntay/swisseph';
import {EclipseCalendar} from '../src/engine/eclipses';
import {PanchangEngine} from '../src/engine/panchang';
import {dateAt,fromJd,toJd} from '../src/engine/dates';
import {durmuhurtas} from '../src/engine/daily-extras';
import {places} from '../src/engine/types';
import {compactTime} from '../src/format';
let swe:SwissEph,engine:PanchangEngine,calendar:EclipseCalendar;
beforeAll(async()=>{const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async name=>[name,new Uint8Array(await readFile(`public/ephe/${name}`))])));swe=await createSwissEph({files});engine=new PanchangEngine(swe);calendar=new EclipseCalendar(swe);});
it('reproduces published Hyderabad Sunday and Tuesday Durmuhurta windows within one minute',()=>{
 // Drik Panchang, Hyderabad, 2026-12-06 and 2026-12-08; apparent sunrise convention.
 for(const [date,expected]of [['2026-12-06',[['16:12','16:57']]],['2026-12-08',[['8:48','9:32'],['22:51','23:43']]]] as const){
  const day=engine.calculate(date,places[0]),fmt=(jd:number)=>compactTime(jd,places[0].timeZone,{hour24:true},date);
  const minutes=(value:string)=>{const [h,m]=value.split(':').map(Number);return h*60+m;};expect(day.durmuhurta).toHaveLength(expected.length);day.durmuhurta.forEach((p,i)=>{expect(Math.abs(minutes(fmt(p.start))-minutes(expected[i][0]))).toBeLessThanOrEqual(1);expect(Math.abs(minutes(fmt(p.end))-minutes(expected[i][1]))).toBeLessThanOrEqual(1);});
 }
});
it('keeps the Tuesday night exception and merges Saturday’s contiguous Muhurtas',()=>{
 const tuesday=durmuhurtas(2,0,0.5,1);expect(tuesday[1]).toEqual({start:.7,end:.5+7/30});
 const saturday=durmuhurtas(6,0,0.5,1);expect(saturday).toHaveLength(1);expect(saturday[0].end).toBeCloseTo(1/15);
});
it('matches NASA’s independent 2024 total solar eclipse maximum within one minute',()=>{
 // NASA 5-millennium catalog: TD 18:18:29, Delta-T 74 s => UT 18:17:15.
 const eclipse=swe.solarEclipse(toJd(Date.parse('2024-04-01T00:00:00Z')),{ephemeris:'swiss'});
 expect(eclipse.kind).toBe('total');expect(Math.abs(fromJd(eclipse.timings.maximum)-Date.parse('2024-04-08T18:17:15Z'))).toBeLessThan(60000);
});
it('returns only locally visible eclipses with ordered, separately flagged contacts',()=>{
 const dallas={...places[0],id:'dallas',name:'Dallas',english:'Dallas',latitude:32.7767,longitude:-96.797,timeZone:'America/Chicago'};
 const eclipses=calendar.year(2024,dallas),solar=eclipses.find(e=>e.body==='solar'&&dateAt(e.maximum,dallas.timeZone)==='2024-04-08');
 expect(solar?.kind).toBe('total');expect(solar?.maximumVisible).toBe(true);expect(solar?.contacts.find(c=>c.name==='totalityBegin')?.visible).toBe(true);
 for(const eclipse of eclipses){expect(eclipse.contacts.some(c=>c.visible)).toBe(true);for(let i=1;i<eclipse.contacts.length;i++)expect(eclipse.contacts[i].at).toBeGreaterThan(eclipse.contacts[i-1].at);}
 const hyderabad=calendar.year(2024,places[0]);expect(hyderabad.some(e=>e.body==='solar'&&dateAt(e.maximum,places[0].timeZone)==='2024-04-08')).toBe(false);
});
it('supports both endpoints and rejects unsupported eclipse years',()=>{
 expect(()=>calendar.year(2010,places[0])).not.toThrow();expect(()=>calendar.year(2110,places[0])).not.toThrow();expect(()=>calendar.year(2111,places[0])).toThrow();
});

it('clips Holika windows to Purnima and excludes all intersecting Bhadra spans',()=>{expect(allowedWindows({start:10,end:20},[{start:8,end:18}],[{start:9,end:12},{start:14,end:16}])).toEqual([{start:12,end:14},{start:16,end:18}]);expect(allowedWindows({start:10,end:20},[{start:8,end:18}],[{start:8,end:19}])).toEqual([]);});

it('shows both calculated Tuesday Durmuhurta intervals in the daily timing card',()=>{const day=engine.calculate('2026-12-08',places[0]);const html=renderToStaticMarkup(createElement(TimingSections,{day,place:places[0],display:{hour24:true}}));expect(html).toContain('దుర్ముహూర్తం 1');expect(html).toContain('దుర్ముహూర్తం 2');expect(html).toContain('22:');});
