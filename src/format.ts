import { fromJd, toJd, dateAt, plainDate } from './engine/dates';
import { gregorianMonths } from './engine/names';
export interface DisplaySettings {hour24:boolean;seconds?:boolean}
export const defaults:DisplaySettings={hour24:false};
export function numbers(value:string|number,settings:DisplaySettings) {
 return String(value);
}
/** Round the displayed instant once, including its date, before formatting. */
export function displayInstant(jd:number,settings:DisplaySettings) {
 const step=settings.seconds?1000:60000;
 const ms=Math.round(fromJd(jd)/step)*step;
 return {date:new Date(ms),jd:toJd(ms)};
}
export function time(jd:number|null,tz:string,settings:DisplaySettings,reference?:string) {
 if(jd===null)return '—';
 const instant=displayInstant(jd,settings);
 const text=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',...(settings.seconds?{second:'2-digit'}:{}),hour12:!settings.hour24}).format(instant.date);
 const suffix=reference&&dateAt(instant.jd,tz)!==reference?` (${shortDate(dateAt(instant.jd,tz),settings)})`:'';
 return numbers(text,settings)+suffix;
}
export function shortDate(date:string,s:DisplaySettings) {
 const [y,m,d]=date.split('-').map(Number);
 return `${numbers(d,s)} ${gregorianMonths[m-1]}${y!==new Date().getFullYear()?` ${numbers(y,s)}`:''}`;
}
export function compactTime(jd:number,tz:string,settings:DisplaySettings,reference:string) {
 const instant=displayInstant(jd,settings);
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'numeric',minute:'2-digit',...(settings.seconds?{second:'2-digit'}:{}),hour12:!settings.hour24}).formatToParts(instant.date);
 const get=(type:string)=>parts.find(p=>p.type===type)?.value??'';
 const hour=settings.hour24?get('hour'):String(Number(get('hour')));
 const offset=plainDate(dateAt(instant.jd,tz)).since(plainDate(reference)).days;
 return `${hour}:${get('minute')}${settings.seconds?`:${get('second')}`:''}${settings.hour24?'':get('dayPeriod').toLowerCase().startsWith('a')?'a':'p'}${offset===0?'':offset>0?`+${offset}`:String(offset)}`;
}
