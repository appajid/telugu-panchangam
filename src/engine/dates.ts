import { Temporal } from '@js-temporal/polyfill';
export const MIN_DATE='2010-01-01';
export const MAX_DATE='2110-12-31';
export const DAY_MS=86400000;
export const mod=(n:number,d:number)=>((n%d)+d)%d;
export const toJd=(ms:number)=>ms/DAY_MS+2440587.5;
export const fromJd=(jd:number)=>(jd-2440587.5)*DAY_MS;
export function plainDate(date:string) { return Temporal.PlainDate.from(date); }
export function validateDate(date:string) {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Use an ISO calendar date.');
 plainDate(date);
 if(date<MIN_DATE||date>MAX_DATE) throw new Error('Supported dates: 2010-01-01 through 2110-12-31.');
}
export const addDays=(date:string,days:number)=>plainDate(date).add({days}).toString();
export const clampDate=(date:string)=>date<MIN_DATE?MIN_DATE:date>MAX_DATE?MAX_DATE:date;
export function startOfLocalDay(date:string,timeZone:string) {
 return toJd(plainDate(date).toZonedDateTime(timeZone).epochMilliseconds);
}
export function dateAt(jd:number,timeZone:string) {
 return Temporal.Instant.fromEpochMilliseconds(Math.round(fromJd(jd))).toZonedDateTimeISO(timeZone).toPlainDate().toString();
}
export function today(timeZone:string) { return Temporal.Now.plainDateISO(timeZone).toString(); }
export function weekDates(date:string) {
 const start=plainDate(date).subtract({days:plainDate(date).dayOfWeek%7});
 return Array.from({length:7},(_,i)=>start.add({days:i}).toString());
}
export function monthDates(date:string) {
 const start=plainDate(date).with({day:1});
 return Array.from({length:start.daysInMonth},(_,i)=>start.add({days:i}).toString());
}
