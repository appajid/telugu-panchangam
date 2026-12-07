import {plainDate,validateDate} from './engine/dates';
import type {PanchangDay} from './engine/types';
export interface MonthRange {from:string;to:string}
export interface CalendarPrintPage {days:PanchangDay[];selected:PanchangDay}
export const MAX_PRINT_MONTHS=24;
export function validatePrintRange(range:MonthRange){
 if(!/^\d{4}-\d{2}$/.test(range.from)||!/^\d{4}-\d{2}$/.test(range.to))throw new Error('Choose valid start and end months.');
 const start=plainDate(`${range.from}-01`),last=plainDate(`${range.to}-01`),end=last.with({day:last.daysInMonth});
 validateDate(start.toString());validateDate(end.toString());
 const months=(last.year-start.year)*12+last.month-start.month+1;
 if(months<1)throw new Error('The end month must be on or after the start month.');
 if(months>MAX_PRINT_MONTHS)throw new Error(`Print up to ${MAX_PRINT_MONTHS} months per PDF. Split longer ranges into separate files.`);
 return {start,end,months};
}
export function groupPrintPages(days:PanchangDay[],mode:'gregorian'|'telugu'|'vedic'):CalendarPrintPage[]{
 const groups=new Map<string,PanchangDay[]>();
 for(const day of days){const key=mode==='gregorian'?day.date.slice(0,7):String(day.month.start);const group=groups.get(key)??[];group.push(day);groups.set(key,group);}
 return [...groups.values()].map(days=>({days,selected:days[0]}));
}
