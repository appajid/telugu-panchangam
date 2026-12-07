import {expect,it} from 'vitest';
import {ashtakuta,MAITRI,YONI_TABLE,kujaExceptions} from '../src/engine/ashtakuta';
import {ageCheck,ceremonyAge,regionalChecks,validateTradition,DEFAULT_TRADITION,type TraditionOptions} from '../src/engine/muhurta-tradition';
import type {ChartBirth,Horoscope} from '../src/engine/horoscope';
const chart=(moonSign=0):Horoscope=>({lagna:0,navamsaLagna:0,lagnaLongitude:0,planets:['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].map((name,i)=>({name:name as Horoscope['planets'][number]['name'],longitude:(i===1?moonSign:2)*30,sign:i===1?moonSign:2,navamsa:i===1?moonSign:2,house:3,navamsaHouse:3})),kuja:{lagna:{house:3,pattern:false},moon:{house:3,pattern:false},venus:{house:3,pattern:false}}});
const birth=(nakshatra:number,rashi:number):ChartBirth=>({nakshatra,rashi,chart:chart(rashi)});
it('scores all eight factors without inflating raw points for cancellation rules',()=>{
 const r=ashtakuta(birth(0,0),birth(0,0));expect(r.factors.map(f=>f.score)).toEqual([1,2,3,4,5,6,7,0]);expect(r.total).toBe(28);expect(r.factors.map(f=>f.max)).toEqual([1,2,3,4,5,6,7,8]);expect(r.factors[7].cancellations).toEqual([]);
});
it('matches a hand-calculated UOU fixture: Mrigashira/Taurus groom, Dhanishta/Capricorn bride',()=>{
 const r=ashtakuta(birth(4,1),birth(22,9));expect(r.factors.map(f=>f.score)).toEqual([1,1,3,2,5,0,0,0]);expect(r.total).toBe(12);expect(r.factors[6].cancellations).toContain('Bhakoot: same or friendly Moon-sign lords');expect(r.factors[6].score).toBe(0);
});
it('retains explicitly directional Gana, Varna and published Yoni cells',()=>{
 expect(ashtakuta(birth(0,0),birth(3,1)).factors[5].score).toBe(5);expect(ashtakuta(birth(3,1),birth(0,0)).factors[5].score).toBe(4);
 expect(ashtakuta(birth(0,0),birth(6,3)).factors[0].score).toBe(0);expect(ashtakuta(birth(6,3),birth(0,0)).factors[0].score).toBe(1);
 const a=ashtakuta(birth(0,0),birth(16,7)),b=ashtakuta(birth(16,7),birth(0,0));expect(a.yoniDirectional).toBe(true);expect(a.factors[3].score).toBe(1);expect(b.factors[3].score).toBe(3);
});
it('bounds all nakshatra pairs across all groom signs and retains half-point relationships',()=>{
 expect(MAITRI[1][5]).toBe(.5);expect(MAITRI[1][3]).toBe(1);expect(YONI_TABLE).toHaveLength(14);
 for(let g=0;g<27;g++)for(let b=0;b<27;b++)for(let gr=0;gr<12;gr++){
  const r=ashtakuta(birth(g,gr),birth(b,(gr+b)%12));expect(r.total).toBeGreaterThanOrEqual(0);expect(r.total).toBeLessThanOrEqual(36);expect(r.total*2%1).toBe(0);
  for(const f of r.factors){expect(f.score).toBeGreaterThanOrEqual(0);expect(f.score).toBeLessThanOrEqual(f.max);}
 }
 expect(()=>ashtakuta(birth(27,0),birth(0,0))).toThrow('ASHTAKUTA_INPUT');
});
it('annotates Nadi exceptions separately and does not cancel identical star/sign pairs',()=>{
 const r=ashtakuta(birth(0,0),birth(5,0));expect(r.factors[7].score).toBe(0);expect(r.factors[7].cancellations).toContain('Nadi: same sign, different stars');
 expect(ashtakuta(birth(2,0),birth(2,1)).factors[7].cancellations).toContain('Nadi: same star, different signs');expect(ashtakuta(birth(0,0),birth(0,0)).factors[7].cancellations).toHaveLength(0);
});
it('applies Kuja exceptions per anchor without erasing original patterns',()=>{
 const c=chart();c.planets[4].sign=6;c.planets[2].sign=2;c.kuja.lagna={house:2,pattern:true};c.kuja.moon={house:8,pattern:true};c.kuja.venus={house:12,pattern:true};
 const r=kujaExceptions(c);expect(r.anchors[0].exceptions).toContain('Kuja house/sign exception');expect(r.anchors[1].raw).toBe(true);expect(r.anchors[1].exceptions).toEqual([]);expect(r.remaining).toBe(true);expect(c.kuja.lagna.pattern).toBe(true);
});
it('handles leap days and month-end anniversaries using civil calendar ages',()=>{
 expect(ceremonyAge('2024-02-29','2025-02-28')).toEqual({days:365,months:12,years:1});expect(ceremonyAge('2026-01-31','2026-02-28').months).toBe(1);expect(()=>ceremonyAge('2026-02-01','2026-01-31')).toThrow();
});
it('checks running ritual ages and inclusive completed-age ranges',()=>{
 const traditional={...DEFAULT_TRADITION,age:'traditional' as const};
 expect(ageCheck('namakarana','2026-12-01','2026-12-10',traditional).pass).toBe(true);expect(ageCheck('namakarana','2026-12-01','2026-12-11',traditional).pass).toBe(false);
 expect(ageCheck('annaprashana','2026-01-01','2026-06-01',traditional).pass).toBe(true);expect(ageCheck('annaprashana','2026-01-01','2026-07-01',traditional).pass).toBe(false);
 expect(ageCheck('annaprashana','2026-01-01','2026-05-01',{...traditional,annaprashanaMonths:'odd'}).pass).toBe(true);
 expect(ageCheck('aksharabhyasam','2022-01-01','2026-01-01',traditional).pass).toBe(true);expect(ageCheck('upanayanam','2019-01-01','2026-01-01',traditional).pass).toBe(true);
 const custom={...traditional,age:'custom' as const,ageUnit:'days' as const,minAge:10,maxAge:12};
 expect(ageCheck('general','2026-12-01','2026-12-11',custom).pass).toBe(true);expect(ageCheck('general','2026-12-01','2026-12-13',custom).pass).toBe(true);expect(ageCheck('general','2026-12-01','2026-12-14',custom).pass).toBe(false);
 expect(ageCheck('marriage','2000-01-01','2026-01-01',traditional).pass).toBe(null);expect(ageCheck('namakarana','2000-01-01','2026-01-01').pass).toBe(null);
});
it('never infers eldest status and confines the regional restriction to marriage',()=>{
 expect(regionalChecks('marriage',2,0,[true,false],'telugu')[0].pass).toBe(false);expect(regionalChecks('marriage',0,17,[false,true],'telugu')[0].pass).toBe(false);
 expect(regionalChecks('marriage',2,17,[false,false],'telugu')[0].pass).toBe(true);expect(regionalChecks('marriage',2,17,[undefined,false],'telugu')[0].pass).toBe(null);
 expect(regionalChecks('marriage',0,0,[undefined,undefined],'telugu')[0].pass).toBe(true);expect(regionalChecks('general',2,17,[true],'telugu')).toEqual([]);expect(regionalChecks('marriage',2,17,[true,true],'base')).toEqual([]);
});
it('rejects malformed age and regional options',()=>{
 for(const patch of [{minAge:-1},{maxAge:-1},{minAge:5,maxAge:2},{age:'invalid'},{ageUnit:'weeks'},{upanayanamYear:7},{regional:'all'}])expect(()=>validateTradition({...DEFAULT_TRADITION,...patch} as never)).toThrow('MUHURTA_OPTIONS');
});

it('assigns zero to all seven mutually hostile Yoni pairs in both directions',()=>{
 for(const [a,b] of [[0,8],[1,13],[2,11],[3,12],[4,10],[5,6],[7,9]]){expect(YONI_TABLE[a][b]).toBe(0);expect(YONI_TABLE[b][a]).toBe(0);}
});
it('applies family-selected Simhastha rules at exact Guru pada/sign boundaries',async()=>{
 const {simhasthaChecks}=await import('../src/engine/muhurta-tradition');
 const outside={...DEFAULT_TRADITION,simhastha:'outside' as const};
 const pass=(activity:string,j:number,s=50,options:TraditionOptions=outside)=>simhasthaChecks(activity,j,s,options)[0]?.pass;
 expect(pass('marriage',119.999)).toBe(true);expect(pass('marriage',120)).toBe(false);expect(pass('marriage',120+50/3-1e-7)).toBe(false);expect(pass('marriage',120+50/3)).toBe(true);expect(pass('marriage',149.999)).toBe(true);expect(pass('marriage',150)).toBe(true);
 expect(pass('marriage',140,50,{...outside,simhastha:'between'})).toBe(false);expect(pass('upanayanam',140,50,{...outside,simhastha:'strict'})).toBe(false);expect(pass('grihapravesh',140,50,{...outside,simhastha:'between'})).toBe(true);
 expect(pass('marriage',125,0,{...outside,meshaException:true})).toBe(true);expect(pass('marriage',125,29.999,{...outside,meshaException:true})).toBe(true);expect(pass('marriage',125,30,{...outside,meshaException:true})).toBe(false);
 expect(simhasthaChecks('marriage',125,15,DEFAULT_TRADITION)[0].pass).toBe(null);expect(simhasthaChecks('annaprashana',125,50,outside)).toEqual([]);expect(simhasthaChecks('marriage',125,50,{...outside,regional:'base'})).toEqual([]);
});
it('localizes matching and age controls in every supported language with Western digits',async()=>{
 const {matchingInterfaceKeys}=await import('../src/i18n/matching-messages');const {translate,languages}=await import('../src/i18n');
 for(const {id} of languages.filter(l=>l.id!=='en'))for(const key of matchingInterfaceKeys){expect(translate(key,id),`${id}: ${key}`).not.toBe(key);expect(translate(key,id)).not.toMatch(/[\u0966-\u096f\u0c66-\u0c6f\u09e6-\u09ef]/);}
});
it('translates every new explanation and category without English fallback or changing numeric rules',async()=>{
 const {matchingKeys,matchingMessages}=await import('../src/i18n/matching-messages');const {translate,languages}=await import('../src/i18n');
 const scripts:Record<string,RegExp>={te:/[\u0c00-\u0c7f]/,hi:/[\u0900-\u097f]/,mr:/[\u0900-\u097f]/,ta:/[\u0b80-\u0bff]/,kn:/[\u0c80-\u0cff]/,ml:/[\u0d00-\u0d7f]/,bn:/[\u0980-\u09ff]/,gu:/[\u0a80-\u0aff]/,pa:/[\u0a00-\u0a7f]/,or:/[\u0b00-\u0b7f]/};
 expect(new Set(matchingKeys).size).toBe(matchingKeys.length);
 for(const {id} of languages.filter(l=>l.id!=='en'))for(const key of matchingKeys){
  const value=translate(key,id);expect(matchingMessages(id)[key],`${id}: missing ${key}`).toBeTruthy();expect(value,`${id}: ${key}`).not.toBe(key);expect(value).toMatch(scripts[id]);expect(value).not.toMatch(/[A-Za-z]{2,}/);
  expect(value.match(/\p{Decimal_Number}+/gu)??[],`${id}: numeric rule ${key}`).toEqual(key.match(/[0-9]+/g)??[]);
 }
});
it('keeps the new Muhurtams static control and explanation strings in the complete catalogs',async()=>{
 const {readFileSync}=await import('node:fs');const ts=await import('typescript');const {translate,languages}=await import('../src/i18n');
 for(const file of ['src/components/AshtakutaPanel.tsx','src/components/TraditionControls.tsx','src/components/MuhurtaPrint.tsx','src/components/MuhurtaReport.tsx']){
  const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function visit(node:import('typescript').Node){if(ts.isCallExpression(node)&&node.expression.getText(source)==='t'&&node.arguments.length===1&&ts.isStringLiteral(node.arguments[0])){
   const key=node.arguments[0].text;for(const {id} of languages.filter(l=>l.id!=='en'&&!(l.id==='te'&&/[\u0c00-\u0c7f]/.test(key))))expect(translate(key,id),`${id}: ${file}: ${key}`).not.toBe(key);
  }ts.forEachChild(node,visit);}visit(source);
 }
});
