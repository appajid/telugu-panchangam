import {matchingMessages} from './matching-messages';
import {horoscopeMessages} from './horoscope-messages';
import {muhurtaMessages} from './muhurta-messages';
import {calculationMessages} from './calculation-messages';
import { core,coreKeys } from './core';
import {proseTerms} from './prose';
import {uiMessages} from './ui-messages';
import {festivalProse} from './festival-prose';
import festivalDescriptions from './festival-descriptions.json';
import { english } from './english';
import { namedTerms } from './names';
import { festivalTerms } from './festivals';
import {extendedTerms,calendarNames} from './extended';
import {gregorianMonths,weekdays,weekdayShort} from '../engine/names';
import {places} from '../engine/types';
export const languages=[{id:'te',name:'తెలుగు',english:'Telugu'},{id:'en',name:'English',english:'English'},{id:'hi',name:'हिन्दी',english:'Hindi'},{id:'ta',name:'தமிழ்',english:'Tamil'},{id:'kn',name:'ಕನ್ನಡ',english:'Kannada'},{id:'ml',name:'മലയാളം',english:'Malayalam'},{id:'mr',name:'मराठी',english:'Marathi'},{id:'bn',name:'বাংলা',english:'Bengali'},{id:'gu',name:'ગુજરાતી',english:'Gujarati'},{id:'pa',name:'ਪੰਜਾਬੀ',english:'Punjabi'},{id:'or',name:'ଓଡ଼ିଆ',english:'Odia'}] as const;
export type Language=typeof languages[number]['id'];
export function isLanguage(value:unknown):value is Language{return languages.some(l=>l.id===value);}
let language:Language='te';
try{const saved=localStorage.getItem('panchang-language-v1');if(isLanguage(saved))language=saved;}catch{/* Storage is optional. */}
const listeners=new Set<()=>void>();
export const getLanguage=()=>language;
export function setLanguage(value:Language){if(!isLanguage(value)||value===language)return;language=value;try{localStorage.setItem('panchang-language-v1',value);}catch{}listeners.forEach(fn=>fn());}
export const subscribeLanguage=(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener);};};
interface Catalog {terms:Record<string,string>;pattern:RegExp}
const catalogs=new Map<Language,Catalog>();
const escape=(key:string)=>key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function catalog(lang:Language):Catalog {
 const cached=catalogs.get(lang);if(cached)return cached;
 const terms:Record<string,string>={...english,...festivalDescriptions,...namedTerms(lang),...festivalTerms(lang),...extendedTerms(lang),...proseTerms(lang)};
 const regional=core[lang]??core.en;
 coreKeys.forEach((key,i)=>terms[key]=regional[i]);
 Object.assign(terms,festivalProse(lang,key=>terms[key]??key));
 const locale=`${lang}-IN-u-nu-latn`;
 gregorianMonths.forEach((key,i)=>terms[key]=calendarNames[lang]?.months[i]??new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,i,1))));
 weekdays.forEach((key,i)=>{const day=new Date(Date.UTC(2026,11,6+i));terms[key]=calendarNames[lang]?.weekdays[i]??new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'}).format(day);terms[weekdayShort[i]]=calendarNames[lang]?.short[i]??new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'}).format(day);});
 places.forEach(p=>terms[p.name]=p.english);
 const pattern=new RegExp(Object.keys(terms).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu');
 const result={terms,pattern};catalogs.set(lang,result);return result;
}
/** Translation at presentation boundaries only; engine identities stay Telugu. */
export function translate(text:string,lang:Language=language):string {
 const explicit=matchingMessages(lang)[text]??horoscopeMessages(lang)[text]??muhurtaMessages(lang)[text]??calculationMessages(lang)[text]??uiMessages(lang)[text];if(explicit)return explicit;
 if(lang==='te'||!/[\u0c00-\u0c7f]/u.test(text))return text;
 const {terms,pattern}=catalog(lang);
 return text.replace(pattern,key=>terms[key]);
}
/** Accepts renderable expressions without changing numbers, objects or JSX. */
export function t<T>(value:T):T{return (typeof value==='string'?translate(value):value) as T;}
