import {matchingKeys}from '../src/i18n/matching-messages';
import {writeFile}from 'node:fs/promises';
import {english}from '../src/i18n/english';
import descriptions from '../src/i18n/festival-descriptions.json';
import {languages,translate}from '../src/i18n';
import {proseKeys}from '../src/i18n/prose';
const locales=languages.filter(l=>l.id!=='en'&&l.id!=='te').map(({id,name})=>{
 const missingMatching=matchingKeys.filter(key=>translate(key,id)===key||/[A-Za-z]{2,}/.test(translate(key,id)));
 const untranslated=Object.keys(english).filter(key=>translate(key,id)===translate(key,'en'));
 const missingFestivalProse=Object.keys(descriptions).filter(key=>/[\u0c00-\u0c7f]|[A-Za-z]{3,}/.test(translate(key,id)));
 return {id,name,explanatoryEntries:proseKeys.length,festivalRuleDescriptions:Object.keys(descriptions).length,untranslated,missingFestivalProse,muhurtaMatchingEntries:matchingKeys.length,missingMatching,editorialReview:'Native-speaker review pending; coverage checks do not certify linguistic accuracy.'};
});
await writeFile('docs/localization-coverage.json',JSON.stringify({scope:'In-app explanatory/control catalogs and festival-rule descriptions. Proper names, international identifiers and supplied image lettering are preserved.',locales},null,2)+'\n');
if(locales.some(l=>l.untranslated.length||l.missingFestivalProse.length||l.missingMatching.length))throw new Error('Localization coverage is incomplete.');
console.log(`${locales.length} regional catalogs: ${proseKeys.length} explanatory entries and ${Object.keys(descriptions).length} festival descriptions and ${matchingKeys.length} Muhurtams matching entries each; no English fallback in these catalogs.`);
