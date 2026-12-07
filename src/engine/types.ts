import type { Choghadiya } from './daily-extras';
export type SunriseConvention = 'apparent'|'hindu';
export interface Place { sunriseConvention?:SunriseConvention; id:string; name:string; english:string; latitude:number; longitude:number; timeZone:string; altitude:number }
export const places:Place[] = [
 {id:'hyderabad',name:'హైదరాబాద్',english:'Hyderabad',latitude:17.385,longitude:78.4867,timeZone:'Asia/Kolkata',altitude:0},
 {id:'new-delhi',name:'న్యూఢిల్లీ',english:'New Delhi',latitude:28.6139,longitude:77.209,timeZone:'Asia/Kolkata',altitude:0},
 {id:'vijayawada',name:'విజయవాడ',english:'Vijayawada',latitude:16.5062,longitude:80.648,timeZone:'Asia/Kolkata',altitude:0},
 {id:'tirupati',name:'తిరుపతి',english:'Tirupati',latitude:13.6288,longitude:79.4192,timeZone:'Asia/Kolkata',altitude:0},
 {id:'visakhapatnam',name:'విశాఖపట్నం',english:'Visakhapatnam',latitude:17.6868,longitude:83.2185,timeZone:'Asia/Kolkata',altitude:0},
 {id:'chennai',name:'చెన్నై',english:'Chennai',latitude:13.0827,longitude:80.2707,timeZone:'Asia/Kolkata',altitude:0},
 {id:'bengaluru',name:'బెంగళూరు',english:'Bengaluru',latitude:12.9716,longitude:77.5946,timeZone:'Asia/Kolkata',altitude:0},
 {id:'new-york',name:'న్యూయార్క్',english:'New York',latitude:40.7128,longitude:-74.006,timeZone:'America/New_York',altitude:0},
 {id:'london',name:'లండన్',english:'London',latitude:51.5074,longitude:-0.1278,timeZone:'Europe/London',altitude:0},
 {id:'sydney',name:'సిడ్నీ',english:'Sydney',latitude:-33.8688,longitude:151.2093,timeZone:'Australia/Sydney',altitude:0},
];
export type AngaKind = 'tithi'|'nakshatra'|'yoga'|'karana';
export interface AngaPeriod { index:number; start:number; end:number }
export interface LunarMonth { index:number; adhika:boolean; omittedMonth:number|null; start:number; end:number }
export interface TimePeriod { start:number; end:number }
export interface PanchangDay {
 date:string; weekday:number; sunrise:number; sunset:number; nextSunrise:number;
 moonrise:number|null; moonset:number|null;
 panchangMoonrise:number|null; panchangMoonset:number|null;
 angas:Record<AngaKind,AngaPeriod[]>; month:LunarMonth; monthAtMidnight:LunarMonth;
 lunarYear:number; saka:number; samvatsara:number;
 monthTransition:null|{at:number;month:LunarMonth;lunarYear:number;saka:number;samvatsara:number};
 rahu:TimePeriod; yamaganda:TimePeriod; gulika:TimePeriod;
 varjyam:TimePeriod[];
 durmuhurta:TimePeriod[];
 amrita:TimePeriod[]; abhijit:TimePeriod|null; brahma:TimePeriod;
 dayChoghadiya:Choghadiya[]; nightChoghadiya:Choghadiya[];
 sunLongitude:number; moonLongitude:number; tropicalSunLongitude:number;
 nakshatraPada:number; illumination:number; elongation:number;
 solarIngress:null|{at:number;sign:number};
 ayanamsa:number; ephemeris:'swiss';
}
