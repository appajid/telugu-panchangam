import { Ayanamsa, Body, Flag, HouseSystem, RiseTransit, type SwissEph } from '@kuntay/swisseph';
import { addDays, dateAt, mod, plainDate, startOfLocalDay, validateDate } from './dates';
import type { AngaKind, AngaPeriod, LunarMonth, PanchangDay, Place } from './types';
import { nakshatraVarjyam, nakshatraAmrita } from './varjyam';
import { choghadiya, dayMuhurtas, durmuhurtas } from './daily-extras';

// Apparent, geocentric ecliptic longitudes. Lahiri sidereal positions are
// requested from Swiss Ephemeris itself; ayanamsa is not subtracted twice.
export class PanchangEngine {
 private lunations=new Map<number,LunarMonth>();
 private years=new Map<number,number>();
 private cache=new Map<string,PanchangDay>();
 constructor(private swe:SwissEph) { swe.setSiderealMode(Ayanamsa.Lahiri); }
 longitude(jd:number,body:number,sidereal=false) {
  const p=this.swe.calc(jd,body,{ephemeris:'swiss',flags:sidereal?Flag.Sidereal:0});
  if(p.ephemeris!=='swiss'||p.warning) throw new Error(`Swiss ephemeris data unavailable: ${p.warning??p.ephemeris}`);
  return p.longitude;
 }
 longitudeSpeed(jd:number,body:number) {
  const p=this.swe.calc(jd,body,{ephemeris:'swiss',flags:Flag.Speed|Flag.Sidereal});
  if(p.ephemeris!=='swiss'||p.warning)throw new Error('Swiss ephemeris data unavailable.');
  return p.longitudeSpeed;
 }
 ascendant(jd:number,place:Place) {
  const houses=this.swe.houses(jd,place.latitude,place.longitude,HouseSystem.EqualWholeSign,{flags:Flag.Sidereal,ephemeris:'swiss'});
  if(houses.substituted||houses.warning||!Number.isFinite(houses.ascendant))throw new Error('HOROSCOPE_LOCATION');
  return mod(houses.ascendant,360);
 }
 nextAscendantBoundary(jd:number,place:Place,width=360/108) {
  if(Math.abs(place.latitude)>=66)throw new Error('HOROSCOPE_LOCATION');
  const initial=this.ascendant(jd,place),target=width-mod(initial,width);
  let lo=jd,hi=jd;
  for(let i=1;i<=1500;i++){
   hi=jd+i/1440;
   if(mod(this.ascendant(hi,place)-initial,360)>=target){
    while(hi-lo>0.05/86400){const mid=(hi+lo)/2;if(mod(this.ascendant(mid,place)-initial,360)>=target)hi=mid;else lo=mid;}
    return (lo+hi)/2;
   }
   lo=hi;
  }
  throw new Error('HOROSCOPE_LOCATION');
 }
 angle(jd:number,kind:AngaKind) {
  if(kind==='tithi'||kind==='karana') return mod(this.longitude(jd,Body.Moon)-this.longitude(jd,Body.Sun),360);
  if(kind==='nakshatra') return this.longitude(jd,Body.Moon,true);
  return mod(this.longitude(jd,Body.Moon,true)+this.longitude(jd,Body.Sun,true),360);
 }
 private width(kind:AngaKind) { return kind==='tithi'?12:kind==='karana'?6:360/27; }
 // Bracket an increasing angle with short steps, then solve to < 0.1 second.
 // The positive angle distance handles the 360° wrap without discontinuity.
 nextBoundary(jd:number,kind:AngaKind,width=this.width(kind)) {
  const initial=this.angle(jd,kind);
  const target=width-mod(initial,width);
  let lo=jd,hi=jd,progress=0,loAngle=initial;
  let bracketed=false;
  for(let i=0;i<360;i++) {
   hi=jd+(i+1)/8;
   const hiAngle=this.angle(hi,kind);
   const step=mod(hiAngle-loAngle,360);
   if(progress+step>=target) {bracketed=true;break;}
   progress+=step;lo=hi;loAngle=hiAngle;
  }
  if(!bracketed) throw new Error('Unable to bracket an astronomical transition.');
  const bracketAngle=loAngle;
  while(hi-lo>0.05/86400) {
   const mid=(lo+hi)/2;
   if(progress+mod(this.angle(mid,kind)-bracketAngle,360)<target) lo=mid; else hi=mid;
  }
  return (lo+hi)/2;
 }
 periods(jd:number,end:number,kind:AngaKind):AngaPeriod[] {
  const periods:AngaPeriod[]=[];
  let cursor=jd,index=Math.floor(this.angle(jd,kind)/this.width(kind));
  const count=Math.round(360/this.width(kind));
  while(cursor<end) {
   // Sample beyond the solved boundary to avoid solving it twice, but retain
   // the boundary as the displayed interval start. A transition within 0.2 s
   // of next sunrise must still produce its short final Anga interval.
   const boundary=this.nextBoundary(cursor===jd?cursor:cursor+0.2/86400,kind);
   periods.push({index,start:cursor,end:boundary});
   cursor=boundary;index=(index+1)%count;
   if(periods.length>5) throw new Error('Unexpected number of anga transitions.');
  }
  return periods;
 }
 lunarMonth(jd:number):LunarMonth {
  for(const month of this.lunations.values()) if(jd>=month.start&&jd<month.end) return month;
  let previous=this.nextBoundary(jd-33,'tithi',360);
  let next=this.nextBoundary(previous+1/86400,'tithi',360);
  while(next<=jd) {previous=next;next=this.nextBoundary(next+1/86400,'tithi',360);}
  const sign=Math.floor(this.longitude(previous,Body.Sun,true)/30);
  const nextSign=Math.floor(this.longitude(next,Body.Sun,true)/30);
  const crossings=mod(nextSign-sign,12);
  const month={index:(sign+1)%12,adhika:crossings===0,omittedMonth:crossings===2?(sign+2)%12:null,start:previous,end:next};
  this.lunations.set(previous,month);
  return month;
 }
 private lunarYear(month:LunarMonth) {
  const cached=this.years.get(month.start);
  if(cached!==undefined) return cached;
  let cursor=month;
  for(let i=0;i<15;i++) {
   if(cursor.index===0) {
    const year=this.swe.calendarDate(cursor.start).year;
    this.years.set(month.start,year);
    return year;
   }
   cursor=this.lunarMonth(cursor.start-1/86400);
  }
  throw new Error('Unable to identify the Chaitra year boundary.');
 }
 private nakshatraWindows(sunrise:number,nextSunrise:number) {
  // Start far enough back to recover the full containing nakshatra, not
  // just its remaining duration after sunrise. Retain windows overlapping
  // the sunrise day, including a window already running at sunrise.
  let start=this.nextBoundary(sunrise-3,'nakshatra');
  const windows=[],amrita=[];
  while(start<nextSunrise) {
   const end=this.nextBoundary(start+1/86400,'nakshatra');
   const index=Math.floor(this.angle(start+1/86400,'nakshatra')/(360/27));
   for(const window of nakshatraVarjyam(index,start,end))if(window.start<nextSunrise&&window.end>sunrise)windows.push(window);
   const nectar=nakshatraAmrita(index,start,end);
   if(nectar.start<nextSunrise&&nectar.end>sunrise)amrita.push(nectar);
   start=end;
  }
  return {varjyam:windows.sort((a,b)=>a.start-b.start),amrita:amrita.sort((a,b)=>a.start-b.start)};
 }
 calculate(date:string,place:Place):PanchangDay {
  validateDate(date);
  if(!Number.isFinite(place.latitude)||Math.abs(place.latitude)>90||!Number.isFinite(place.longitude)||Math.abs(place.longitude)>180||!Number.isFinite(place.altitude)) throw new Error('Invalid geographic coordinates.');
  const key=JSON.stringify([date,place.latitude,place.longitude,place.timeZone,place.altitude,place.sunriseConvention??'apparent']);
  const cached=this.cache.get(key);if(cached) return cached;
  const midnight=startOfLocalDay(date,place.timeZone);
  const tomorrow=startOfLocalDay(addDays(date,1),place.timeZone);
  // Solar convention applies consistently to sunrise, sunset and derived periods.
  // Moon events retain observational upper-limb/refraction settings.
  if(place.sunriseConvention!==undefined&&!['apparent','hindu'].includes(place.sunriseConvention))throw new Error('Invalid sunrise convention.');
  const solarFlags=place.sunriseConvention==='hindu'?RiseTransit.HinduRising:0;
  const rise=(jd:number,body:number,event:number)=>this.swe.riseTransit(jd,body,place,event|(body===Body.Sun?solarFlags:0),{ephemeris:'swiss',pressure:1013.25,temperature:15}).jd;
  const sunrise=rise(midnight,Body.Sun,RiseTransit.Rise);
  const nextSunrise=rise(tomorrow,Body.Sun,RiseTransit.Rise);
  if(sunrise===null||nextSunrise===null||dateAt(sunrise,place.timeZone)!==date||dateAt(nextSunrise,place.timeZone)!==addDays(date,1)) throw new Error('ఈ ప్రదేశంలో సూర్యోదయం లేదు. Sunrise-based Panchangam is unavailable for this date and location.');
  // Check both files before using any derived event from swe_rise_trans.
  this.longitude(sunrise,Body.Sun);this.longitude(sunrise,Body.Moon);
  const sunset=rise(sunrise,Body.Sun,RiseTransit.Set);
  if(sunset===null||sunset>=nextSunrise) throw new Error('No sunset between consecutive sunrises at this location.');
  const moonEvent=(event:number)=>{const result=rise(midnight,Body.Moon,event);return result!==null&&result<tomorrow?result:null;};
  const panchangMoonEvent=(event:number)=>{const result=rise(sunrise,Body.Moon,event);return result!==null&&result<nextSunrise?result:null;};
  const weekday=plainDate(date).dayOfWeek%7;
  const segment=(n:number)=>({start:sunrise+(sunset-sunrise)*(n-1)/8,end:sunrise+(sunset-sunrise)*n/8});
  const month=this.lunarMonth(sunrise);
  const lunarYear=this.lunarYear(month);
  const nextMonth=month.end<nextSunrise?this.lunarMonth(month.end+1/86400):null;
  const nextYear=nextMonth?this.lunarYear(nextMonth):null;
  const previousSunset=rise(startOfLocalDay(addDays(date,-1),place.timeZone),Body.Sun,RiseTransit.Set);
  if(previousSunset===null||previousSunset>=sunrise)throw new Error('Previous sunset unavailable for night-based muhurta calculations.');
  const solar=this.longitude(sunrise,Body.Sun,true),moon=this.longitude(sunrise,Body.Moon,true);
  const elongation=this.angle(sunrise,'tithi');
  let solarIngress:PanchangDay['solarIngress']=null;
  const initialSun=this.longitude(midnight,Body.Sun,true),endSun=this.longitude(tomorrow,Body.Sun,true);
  if(Math.floor(initialSun/30)!==Math.floor(endSun/30)) {
   const target=30-mod(initialSun,30);let lo=midnight,hi=tomorrow;
   while(hi-lo>0.05/86400){const mid=(lo+hi)/2;if(mod(this.longitude(mid,Body.Sun,true)-initialSun,360)<target)lo=mid;else hi=mid;}
   solarIngress={at:(lo+hi)/2,sign:Math.floor(endSun/30)};
  }
  const result:PanchangDay={date,weekday,sunrise,sunset,nextSunrise,moonrise:moonEvent(RiseTransit.Rise),moonset:moonEvent(RiseTransit.Set),
   panchangMoonrise:panchangMoonEvent(RiseTransit.Rise),panchangMoonset:panchangMoonEvent(RiseTransit.Set),
   angas:{tithi:this.periods(sunrise,nextSunrise,'tithi'),nakshatra:this.periods(sunrise,nextSunrise,'nakshatra'),yoga:this.periods(sunrise,nextSunrise,'yoga'),karana:this.periods(sunrise,nextSunrise,'karana')},
   month,monthAtMidnight:this.lunarMonth(midnight),lunarYear,saka:lunarYear-78,samvatsara:mod(lunarYear-1987,60),
   monthTransition:nextMonth&&nextYear!==null?{at:month.end,month:nextMonth,lunarYear:nextYear,saka:nextYear-78,samvatsara:mod(nextYear-1987,60)}:null,
   rahu:segment([8,2,7,5,6,4,3][weekday]),yamaganda:segment([5,4,3,2,1,7,6][weekday]),gulika:segment([7,6,5,4,3,2,1][weekday]),
   durmuhurta:durmuhurtas(weekday,sunrise,sunset,nextSunrise),
   ...this.nakshatraWindows(sunrise,nextSunrise),...dayMuhurtas(sunrise,sunset,previousSunset,weekday),
   dayChoghadiya:choghadiya(weekday,sunrise,sunset),nightChoghadiya:choghadiya(weekday,sunset,nextSunrise,true),
   sunLongitude:solar,moonLongitude:moon,tropicalSunLongitude:this.longitude(sunrise,Body.Sun),nakshatraPada:Math.floor(mod(moon,360/27)/(360/108))+1,
   elongation,illumination:(1-Math.cos(elongation*Math.PI/180))/2,solarIngress,
   ayanamsa:this.swe.ayanamsa(sunrise,'swiss'),ephemeris:'swiss'};
  this.cache.set(key,result);
  if(this.cache.size>1500) this.cache.delete(this.cache.keys().next().value!);
  return result;
 }
}
