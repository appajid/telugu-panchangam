import {beforeAll,expect,it} from 'vitest';
import {createSwissEph} from '@kuntay/swisseph';
import {readFile} from 'node:fs/promises';
import {PanchangEngine} from '../src/engine/panchang';
import {places} from '../src/engine/types';
import {fromJd} from '../src/engine/dates';
import {referenceLinks,tithiSunriseNotes} from '../src/comparison';
import {calculationKeys} from '../src/i18n/calculation-messages';
import fixtures from './published-comparison.json';
import type {AngaKind} from '../src/engine/types';
import {languages,translate} from '../src/i18n';
let engine:PanchangEngine;
beforeAll(async()=>{const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async name=>[name,new Uint8Array(await readFile(`public/ephe/${name}`))])));engine=new PanchangEngine(await createSwissEph({files}));});
it('applies the Hindu sunrise convention consistently without changing lunar roots or moon events',()=>{
 for(const date of ['2010-01-01','2026-03-19','2026-06-21','2026-12-07','2110-12-31']){
  const apparent=engine.calculate(date,places[0]),hindu=engine.calculate(date,{...places[0],sunriseConvention:'hindu'});
  expect(hindu.sunrise).toBeGreaterThan(apparent.sunrise);expect(hindu.sunset).toBeLessThan(apparent.sunset);
  expect(hindu.moonrise).toBe(apparent.moonrise);expect(hindu.moonset).toBe(apparent.moonset);
  expect(hindu.angas.tithi[0].end).toBeCloseTo(apparent.angas.tithi[0].end,5);
  expect((hindu.rahu.end-hindu.rahu.start)*8).toBeCloseTo(hindu.sunset-hindu.sunrise,7);
  expect(engine.calculate(date,places[0])).toBe(apparent);
 }
});
it('detects the Ugadi skipped Pratipada and Adhika Sravana repeated Tritiya',()=>{
 expect(tithiSunriseNotes(engine.calculate('2026-03-19',places[0]))).toContainEqual({kind:'kshaya',index:0});
 expect(tithiSunriseNotes(engine.calculate('2023-07-20',places[0]))).toContainEqual({kind:'vriddhi',index:2});
 expect(tithiSunriseNotes(engine.calculate('2026-12-07',places[0]))).toEqual([]);
});
it('cross-checks published lunar boundaries with source-specific tolerances',()=>{
 for(const ref of fixtures){const day=engine.calculate(ref.date,places[0]);for(const [kind,at]of Object.entries(ref.ends)){if(at)expect(Math.abs(fromJd(day.angas[kind as AngaKind][0].end)-Date.parse(at))/1000,`${ref.source} ${ref.date} ${kind}`).toBeLessThanOrEqual(ref.toleranceSeconds);}}
});
it('keeps external comparisons on the selected date and avoids a false city for custom places',()=>{
 const links=referenceLinks('2026-12-07',places[0]);expect(links).toHaveLength(3);links.forEach(link=>expect(link.url).toContain('1269843'));
 expect(links[0].url).toContain('07%2F12%2F2026');
 referenceLinks('2026-12-07',{...places[0],id:'custom'}).forEach(link=>expect(link.url).not.toContain('1269843'));
});
it('translates all new calculation controls in every supported language',()=>{
 for(const {id}of languages.filter(l=>l.id!=='en'))for(const key of calculationKeys){expect(translate(key,id),`${id}: ${key}`).not.toBe(key);expect(translate(key,id)).not.toMatch(/[0-9٠-٩०-९]/);}
});

it('checks the alternate solar profile at four seasons throughout 2010–2110',()=>{
 const place={...places[0],sunriseConvention:'hindu' as const};
 for(let y=2010;y<=2110;y++)for(const md of ['01-15','04-15','07-15','10-15']){const day=engine.calculate(`${y}-${md}`,place);expect(day.sunrise).toBeLessThan(day.sunset);expect(day.sunset).toBeLessThan(day.nextSunrise);for(const kind of ['tithi','nakshatra','yoga','karana'] as const){expect(day.angas[kind][0].start).toBe(day.sunrise);expect(day.angas[kind].at(-1)!.end).toBeGreaterThanOrEqual(day.nextSunrise);}}
},60000);
