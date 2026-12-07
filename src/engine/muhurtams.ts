import {ageCheck,regionalChecks,simhasthaChecks,validateTradition,DEFAULT_TRADITION,type TraditionOptions,type TraditionCheck} from './muhurta-tradition';
import {horoscope,pairReview,electionSlots,electionChecks,type Horoscope,type PairReview,type ElectionSlot,type ElectionCheck} from './horoscope';
import {Body} from '@kuntay/swisseph';
import {Temporal} from '@js-temporal/polyfill';
import {PanchangEngine} from './panchang';
import {EclipseCalendar} from './eclipses';
import {addDays,dateAt,fromJd,MAX_DATE,MIN_DATE,mod,plainDate,startOfLocalDay,toJd,validateDate} from './dates';
import {karanaIndex} from './names';
import type {Place,TimePeriod} from './types';
export type {MuhurtaActivity} from './muhurta-activities';
import {MUHURTA_RULES,type MuhurtaActivity} from './muhurta-activities';
export {MUHURTA_RULES} from './muhurta-activities';
export interface BirthPerson {eldest?:boolean;name:string;date:string;time:string;place:Place}
export interface MuhurtaRequest {tradition?:TraditionOptions;activity:MuhurtaActivity;from:string;to:string;place:Place;people:BirthPerson[];minutes:number;night:boolean;notBefore?:number;includeChartReview?:boolean}
export interface BirthProfile {name:string;nakshatra:number;rashi:number;pada:number;chart:Horoscope}
export interface MuhurtaCandidate extends TimePeriod {traditionChecks:TraditionCheck[];date:string;panchangDate:string;tithi:number;nakshatra:number;yoga:number;karana:number;moonRashi:number;personal:{tara:number;chandra:number}[];elections:ElectionSlot[];review?:{at:number;chart:Horoscope;checks:ElectionCheck[]}}
export interface MuhurtaResult {tradition:TraditionOptions;excludedAgeDates:string[];excludedRegionalDates:string[];profiles:BirthProfile[];candidates:MuhurtaCandidate[];daysSearched:number;excludedEclipseDates:string[];profile:'telugu-personal-muhurta-screen-v3';pair?:PairReview}
export const MUHURTA_BAD_YOGAS=[0,5,8,9,12,14,16,18,26];
export function personalStrength(birth:Pick<BirthProfile,'nakshatra'|'rashi'>,nakshatra:number,rashi:number){return {tara:mod(nakshatra-birth.nakshatra,27)%9+1,chandra:mod(rashi-birth.rashi,12)+1};}
export const strengthPasses=(p:{tara:number;chandra:number})=>[2,4,6,8,9].includes(p.tara)&&[1,3,6,7,10,11].includes(p.chandra);
export function birthInstant(person:BirthPerson){
 try{
  if(!person.name.trim()||person.name.length>100||!/^\d{4}-\d{2}-\d{2}$/.test(person.date)||person.date<'1900-01-01'||person.date>MAX_DATE||!/^\d{2}:\d{2}(:\d{2})?$/.test(person.time))throw new Error();
  if(!person.place.name.trim()||!Number.isFinite(person.place.latitude)||Math.abs(person.place.latitude)>90||!Number.isFinite(person.place.longitude)||Math.abs(person.place.longitude)>180)throw new Error();
  const dt=Temporal.PlainDateTime.from(`${person.date}T${person.time}`,{overflow:'reject'});
  // Never silently move nonexistent times or choose one occurrence of a repeated DST hour.
  try{return toJd(dt.toZonedDateTime(person.place.timeZone,{disambiguation:'reject'}).epochMilliseconds);}catch{throw new Error('MUHURTA_BIRTH_TIME_ZONE');}
 }catch(e){if(e instanceof Error&&e.message==='MUHURTA_BIRTH_TIME_ZONE')throw e;throw new Error('MUHURTA_BIRTH_INVALID');}
}
export function validateMuhurtaRequest(q:MuhurtaRequest){
 validateTradition(q.tradition);
 try{validateDate(q.from);validateDate(q.to);}catch{throw new Error('MUHURTA_RANGE');}
 if(q.includeChartReview!==undefined&&typeof q.includeChartReview!=='boolean')throw new Error('MUHURTA_OPTIONS');
 if(q.notBefore!==undefined&&!Number.isFinite(q.notBefore))throw new Error('MUHURTA_OPTIONS');
 try{if(!q.place.name.trim()||!Number.isFinite(q.place.latitude)||Math.abs(q.place.latitude)>90||!Number.isFinite(q.place.longitude)||Math.abs(q.place.longitude)>180)throw new Error();new Intl.DateTimeFormat('en',{timeZone:q.place.timeZone});}catch{throw new Error('MUHURTA_OPTIONS');}
 const days=plainDate(q.to).since(plainDate(q.from)).days+1;
 if(days<1||days>366)throw new Error('MUHURTA_RANGE');
 if(!Object.hasOwn(MUHURTA_RULES,q.activity)||!Number.isInteger(q.minutes)||q.minutes<15||q.minutes>240||typeof q.night!=='boolean')throw new Error('MUHURTA_OPTIONS');
 const minimum=q.activity==='marriage'?2:1;
 if(!Array.isArray(q.people)||q.people.length<minimum||q.people.length>6)throw new Error('MUHURTA_PEOPLE');
 q.people.forEach(person=>{if(person.eldest!==undefined&&typeof person.eldest!=='boolean')throw new Error('MUHURTA_OPTIONS');birthInstant(person);if(person.date>q.from)throw new Error('MUHURTA_BIRTH_AFTER');});
 return days;
}
function crossings(start:number,end:number,f:(jd:number)=>number){
 const points:number[]=[];
 for(let a=start;a<end;a=Math.min(end,a+1/8)){
  const b=Math.min(end,a+1/8),fa=f(a),fb=f(b);
  if(fa===0)points.push(a);
  if(fa*fb<0){let lo=a,hi=b,left=fa;while(hi-lo>0.05/86400){const mid=(lo+hi)/2,value=f(mid);if(left*value<=0)hi=mid;else{lo=mid;left=value;}}points.push((lo+hi)/2);}
 }
 return points;
}
export class MuhurtaFinder {
 constructor(private engine:PanchangEngine,private eclipses:EclipseCalendar){}
 profile(person:BirthPerson):BirthProfile {const jd=birthInstant(person),moon=this.engine.longitude(jd,Body.Moon,true);return {chart:horoscope(this.engine,jd,person.place),name:person.name.trim(),nakshatra:Math.floor(moon/(360/27)),rashi:Math.floor(moon/30),pada:Math.floor(mod(moon,360/27)/(360/108))+1};}
 search(q:MuhurtaRequest):MuhurtaResult {
  const days=validateMuhurtaRequest(q),profiles=q.people.map(p=>this.profile(p)),candidates:MuhurtaCandidate[]=[];
  const tradition=q.tradition??DEFAULT_TRADITION,excludedAgeDates=new Set<string>(),excludedRegionalDates=new Set<string>();
  const eclipseDates=new Set<string>();
  for(let year=Number(q.from.slice(0,4));year<=Number(q.to.slice(0,4));year++)for(const event of this.eclipses.year(year,q.place)){
   const dates=event.contacts.filter(c=>c.visible).map(c=>dateAt(c.at,q.place.timeZone));dates.push(dateAt(event.maximum,q.place.timeZone));dates.forEach(d=>eclipseDates.add(d));
  }
  const rangeStart=Math.max(startOfLocalDay(q.from,q.place.timeZone),q.notBefore??-Infinity,...q.people.map(birthInstant)),rangeEnd=startOfLocalDay(addDays(q.to,1),q.place.timeZone);
  const rules=MUHURTA_RULES[q.activity];
  const sep=(jd:number,body:number)=>{const d=mod(this.engine.longitude(jd,body)-this.engine.longitude(jd,Body.Sun),360);return Math.min(d,360-d);};
  for(let i=0;i<days;i++){
   const date=addDays(q.from,i),day=this.engine.calculate(date,q.place);
   if(!(rules.weekdays as readonly number[]).includes(day.weekday))continue;
   const start=Math.max(day.sunrise,rangeStart),end=Math.min(q.night&&!rules.daylightOnly?day.nextSunrise:day.sunset,rangeEnd);
   if(end<=start)continue;
   const forbidden:TimePeriod[]=[day.rahu,day.yamaganda,day.gulika,...day.durmuhurta,...day.varjyam];
   const cuts=[start,end,...Object.values(day.angas).flatMap(periods=>periods.flatMap(p=>[p.start,p.end]))];
   for(const kind of (q.activity==='marriage'?['moon-sign','moon-pada']:['moon-sign'])){let at=start;for(let n=0;n<8;n++){at=this.engine.nextBoundary(at,'nakshatra',kind==='moon-sign'?30:360/108);if(at>=end)break;cuts.push(at);at+=0.1/86400;}}
   // Split both the month boundary and local midnight; checks are made per interval.
   cuts.push(day.month.end,startOfLocalDay(addDays(date,1),q.place.timeZone));
   for(const near of [-1,0,1]){const d=addDays(date,near);if(d<MIN_DATE||d>MAX_DATE)continue;const ingress=this.engine.calculate(d,q.place).solarIngress;if(ingress)forbidden.push({start:ingress.at-.25,end:ingress.at+.25});}
   // Conservative Venus orb is 10° even in retrograde (no 8° exception).
   for(const [body,orb]of [[Body.Jupiter,11],[Body.Venus,10]])cuts.push(...crossings(start,end,jd=>sep(jd,body)-orb));
   if(tradition.regional==='telugu'&&['marriage','upanayanam','grihapravesh'].includes(q.activity)){
    const stations=crossings(start,end,jd=>this.engine.longitudeSpeed(jd,Body.Jupiter));
    const segments=[start,...stations,end].sort((a,b)=>a-b);
    for(let j=0;j<segments.length-1;j++)for(const boundary of [120,120+50/3,150])cuts.push(...crossings(segments[j],segments[j+1],jd=>this.engine.longitude(jd,Body.Jupiter,true)-boundary));
    if(tradition.meshaException)for(const boundary of [0,30])cuts.push(...crossings(start,end,jd=>Math.sin((this.engine.longitude(jd,Body.Sun,true)-boundary)*Math.PI/180)));
   }
   cuts.push(...forbidden.flatMap(p=>[p.start,p.end]));
   const points=[...new Set(cuts.filter(t=>t>=start&&t<=end))].sort((a,b)=>a-b);
   for(let n=0;n<points.length-1;n++){
    const a=points[n],b=points[n+1];if((b-a)*1440<q.minutes-1e-6)continue;
    const mid=(a+b)/2;
    if(eclipseDates.has(dateAt(mid,q.place.timeZone))||forbidden.some(p=>p.start<b&&p.end>a))continue;
    const age=ageCheck(q.activity,q.people[0].date,dateAt(mid,q.place.timeZone),tradition);
    if(age.pass===false){excludedAgeDates.add(dateAt(mid,q.place.timeZone));continue;}
    const tithi=Math.floor(this.engine.angle(mid,'tithi')/12),nakshatra=Math.floor(this.engine.angle(mid,'nakshatra')/(360/27)),yoga=Math.floor(this.engine.angle(mid,'yoga')/(360/27)),karana=karanaIndex(Math.floor(this.engine.angle(mid,'karana')/6));
    const moon=this.engine.longitude(mid,Body.Moon,true),moonRashi=Math.floor(moon/30),pada=Math.floor(mod(moon,360/27)/(360/108));
    if(!(rules.tithis as readonly number[]).includes(tithi%15+1)||tithi===29||MUHURTA_BAD_YOGAS.includes(yoga)||[6,7,8,9].includes(karana))continue;
    if(rules.waxingOnly&&tithi>=15)continue;
    if(rules.solarUttarayana&&![9,10,11,0,1,2].includes(Math.floor(this.engine.longitude(mid,Body.Sun,true)/30)))continue;
    if(rules.nakshatras&&!(rules.nakshatras as readonly number[]).includes(nakshatra))continue;
    const month=this.engine.lunarMonth(mid);
    const regional=[...regionalChecks(q.activity,month.index,nakshatra,q.people.map(p=>p.eldest),tradition.regional),...simhasthaChecks(q.activity,this.engine.longitude(mid,Body.Jupiter,true),this.engine.longitude(mid,Body.Sun,true),tradition)];
    if(regional.some(c=>c.pass===false)){excludedRegionalDates.add(dateAt(mid,q.place.timeZone));continue;}
    if(month.adhika||month.omittedMonth!==null)continue;
    if(rules.months&&!(rules.months as readonly number[]).includes(month.index))continue;
    if(q.activity==='marriage'){
     const solar=Math.floor(this.engine.longitude(mid,Body.Sun,true)/30);
     if(![0,1,2,7,9,10].includes(solar))continue;
     if((month.index===3&&tithi>=10)||[4,5,6].includes(month.index)||(month.index===7&&tithi<10))continue;
     if(([9,18].includes(nakshatra)&&pada===0)||(nakshatra===26&&pada===3))continue;
    }
    if(sep(mid,Body.Jupiter)<=11||sep(mid,Body.Venus)<=10)continue;
    const personal=profiles.map(p=>personalStrength(p,nakshatra,moonRashi));if(!personal.every(strengthPasses))continue;
    // Keep every astronomical cut: a returned window never hides an anga/pada change.
    const safeStart=toJd((Math.ceil(fromJd(a)/1000)+1)*1000),safeEnd=toJd((Math.floor(fromJd(b)/1000)-1)*1000);
    if((safeEnd-safeStart)*1440<q.minutes-1e-6)continue;
    const elections=electionSlots(this.engine,{start:safeStart,end:safeEnd},q.place,profiles,q.activity,tithi,nakshatra,day.weekday,q.minutes,rules.eventLagnas);
    if(!elections.length&&!q.includeChartReview)continue;
    const reviewChart=!elections.length?horoscope(this.engine,(safeStart+safeEnd)/2,q.place):undefined;
    const review=reviewChart?{at:(safeStart+safeEnd)/2,chart:reviewChart,checks:electionChecks(reviewChart,profiles,q.activity,tithi,nakshatra,day.weekday,rules.eventLagnas).checks}:undefined;
    candidates.push({traditionChecks:[age,...regional],elections,review,panchangDate:date,date:dateAt(safeStart,q.place.timeZone),start:safeStart,end:safeEnd,tithi,nakshatra,yoga,karana,moonRashi,personal});
   }
  }
  return {tradition,excludedRegionalDates:[...excludedRegionalDates].sort(),excludedAgeDates:[...excludedAgeDates].sort(),profiles,candidates,daysSearched:days,excludedEclipseDates:[...eclipseDates].filter(d=>d>=q.from&&d<=q.to).sort(),profile:'telugu-personal-muhurta-screen-v3',pair:q.activity==='marriage'?pairReview(profiles[0],profiles[1]):undefined};
 }
}
