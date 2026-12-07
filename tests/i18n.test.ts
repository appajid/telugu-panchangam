import {expect,it} from 'vitest';
import {translate,languages,setLanguage,getLanguage,t,subscribeLanguage,isLanguage} from '../src/i18n';
import {core,coreKeys} from '../src/i18n/core';
import {months,nakshatras,samvatsaras,tithiName} from '../src/engine/names';
import {fitPrintScale,DEFAULT_PRINT_SETTINGS,printContentPixels} from '../src/printing';
it('has a complete essential interface catalog for every supported language',()=>{
 for(const language of languages){
  if(language.id==='te')continue;
  expect(core[language.id],language.id).toHaveLength(coreKeys.length);
  for(const key of coreKeys){const value=translate(key,language.id);expect(value).toBeTruthy();expect(value,`${language.id}: ${key}`).not.toMatch(/[\u0c00-\u0c7f]/);}
 }
});
it('translates dynamic dates and every traditional name without changing the Telugu engine data',()=>{
 const original=months.slice();
 for(const {id}of languages){
  if(id==='te')continue;
  for(const name of [...months,...nakshatras,...samvatsaras,...Array.from({length:30},(_,i)=>tithiName(i))])expect(translate(name,id),`${id}: ${name}`).not.toMatch(/[\u0c00-\u0c7f]/);
  const text=translate('2026 డిసెంబర్ 6 · వర్జ్యం 7:44p–9:29p',id);
  expect(text).toContain('2026');expect(text).toContain('7:44p–9:29p');
  expect(text).not.toMatch(/[\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0ce6-\u0cef\u0d66-\u0d6f]/);
 }
 expect(months).toEqual(original);expect(translate(months[7],'en')).toBe('Kartika Masam');
});
it('changes presentation language through a subscribable store and keeps non-text render values intact',()=>{
 let calls=0;const unsubscribe=subscribeLanguage(()=>calls++);
 setLanguage('hi');expect(getLanguage()).toBe('hi');expect(t('ఈ రోజు')).toBe('आज');
 expect(t(2026)).toBe(2026);const value={date:'2026-12-06'};expect(t(value)).toBe(value);
 unsubscribe();setLanguage('te');expect(calls).toBe(1);expect(t('ఈ రోజు')).toBe('ఈ రోజు');
 expect(isLanguage('bad')).toBe(false);
});
it('measured print fitting handles a taller translated calendar',()=>{
 const content={width:1062,height:1100},scale=fitPrintScale(content,DEFAULT_PRINT_SETTINGS)/100,available=printContentPixels(DEFAULT_PRINT_SETTINGS);
 expect(content.height*scale).toBeLessThanOrEqual(available.height);
});
it('keeps source interface strings and festival descriptions free of untranslated Telugu in the English fallback',async()=>{
 const {readFileSync}=await import('node:fs');const ts=await import('typescript');
 for(const file of ['src/App.tsx','src/components/ReferencePanels.tsx','src/components/PrintCalendar.tsx','src/components/PrintSettings.tsx','src/engine/festivals.ts','src/components/EclipsePanel.tsx','src/components/Muhurtams.tsx','src/components/HoroscopePanels.tsx']){
  const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  function visit(node:import('typescript').Node){
   if((ts.isStringLiteral(node)||ts.isJsxText(node))&&/[\u0c00-\u0c7f]/.test(node.text))expect(translate(node.text,'en'),`${file}: ${node.text}`).not.toMatch(/[\u0c00-\u0c7f]/);
   ts.forEachChild(node,visit);
  }visit(source);
 }
});
it('uses native Punjabi and Odia calendar names even when browser ICU data is incomplete',()=>{
 expect(translate('డిసెంబర్','pa')).toBe('ਦਸੰਬਰ');expect(translate('ఆదివారం','or')).toBe('ରବିବାର');
});
it('has real regional translations for every explanatory entry rather than English fallback',async()=>{
 const {english}=await import('../src/i18n/english');const {proseKeys,proseCatalogs}=await import('../src/i18n/prose');
 const scripts:Record<string,RegExp>={hi:/[\u0900-\u097f]/,mr:/[\u0900-\u097f]/,ta:/[\u0b80-\u0bff]/,kn:/[\u0c80-\u0cff]/,ml:/[\u0d00-\u0d7f]/,bn:/[\u0980-\u09ff]/,gu:/[\u0a80-\u0aff]/,pa:/[\u0a00-\u0a7f]/,or:/[\u0b00-\u0b7f]/};
 const identifiers=new Set(['Swiss','Ephemeris','AGPL','PDF','DST','IANA','TTD','Asia','Kolkata','America','New','York','hPa','ics']);
 for(const language of languages.filter(l=>l.id!=='en'&&l.id!=='te')){
  expect(proseCatalogs[language.id]).toHaveLength(proseKeys.length);
  for(const key of Object.keys(english)){
   const value=translate(key,language.id);expect(value,`${language.id}: ${key}`).not.toBe(translate(key,'en'));expect(value).not.toMatch(/[\u0c00-\u0c7f]/);
  }
  for(const value of proseCatalogs[language.id]){
   expect(value).toMatch(scripts[language.id]);
   expect((value.match(/\p{Decimal_Number}/gu)??[]).every(d=>/[0-9]/.test(d))).toBe(true);
   for(const word of value.match(/[A-Za-z]{3,}/g)??[])expect(identifiers.has(word),`${language.id}: unexpected English word ${word}`).toBe(true);
  }
 }
});
it('localizes all festival-rule descriptions and preserves their Telugu calendar identities',async()=>{
 const descriptions=(await import('../src/i18n/festival-descriptions.json')).default;
 for(const {id}of languages.filter(l=>l.id!=='en'&&l.id!=='te'))for(const key of Object.keys(descriptions)){
  const value=translate(key,id);expect(value).not.toBe(translate(key,'en'));expect(value).not.toMatch(/[\u0c00-\u0c7f]|[A-Za-z]{3,}/);
 }
 expect(translate(Object.keys(descriptions)[0],'hi')).toContain('चैत्र मासम्');
 expect(translate(Object.keys(descriptions)[11],'hi')).toContain('भद्रा');
});
it('preserves technical constants and translates print-validation errors including Telugu',async()=>{
 const {proseKeys}=await import('../src/i18n/prose');const {uiMessageKeys}=await import('../src/i18n/ui-messages');
 for(const {id}of languages.filter(l=>l.id!=='en')){
  for(const key of uiMessageKeys)expect(translate(key,id)).not.toBe(key);
  const sunrise=translate(proseKeys[73],id);expect(sunrise).toContain('1013.25');expect(sunrise).toContain('15°C');
  expect(translate(proseKeys[70],id)).toContain('2.10.03');
  expect(translate(proseKeys[158],id)).toContain('24');
 }
 expect(translate('Print up to 24 months per PDF. Split longer ranges into separate files.','te')).toContain('24');
});
