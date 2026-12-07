import type { TimePeriod } from './types';
export const ritus=['వసంత ఋతువు','గ్రీష్మ ఋతువు','వర్ష ఋతువు','శరద్ ఋతువు','హేమంత ఋతువు','శిశిర ఋతువు'];
export const rashis=['మేషం','వృషభం','మిథునం','కర్కాటకం','సింహం','కన్య','తుల','వృశ్చికం','ధనుస్సు','మకరం','కుంభం','మీనం'];
export interface Choghadiya extends TimePeriod {name:string;quality:'best'|'good'|'avoid'}
const dayNames=['ఉద్వేగ','చర','లాభ','అమృత','కాల','శుభ','రోగ'];
const nightNames=['శుభ','అమృత','చర','రోగ','కాల','లాభ','ఉద్వేగ'];
export function choghadiya(weekday:number,start:number,end:number,night=false):Choghadiya[] {
 const names=night?nightNames:dayNames;
 const offset=weekday*(night?2:3)%7;
 return Array.from({length:8},(_,i)=>{
  const name=names[(offset+i)%7];
  return {name,quality:name==='అమృత'?'best':['చర','లాభ','శుభ'].includes(name)?'good':'avoid',start:start+(end-start)*i/8,end:start+(end-start)*(i+1)/8};
 });
}
export function dayMuhurtas(sunrise:number,sunset:number,previousSunset:number,weekday:number) {
 const day=sunset-sunrise,night=sunrise-previousSunset,mid=(sunrise+sunset)/2;
 return {abhijit:weekday===3?null:{start:mid-day/30,end:mid+day/30},brahma:{start:sunrise-night*2/15,end:sunrise-night/15}};
}
export function ghatiText(days:number) {
 const total=Math.round(days*60*60);
 return `${Math.floor(total/60)} ఘడియలు ${total%60} విఘడియలు`;
}
/** 1-based weekday Muhurtas; Tuesday also has the seventh night Muhurta.
 * Published Hyderabad Drik Panchang fixtures: 2026-12-06 and 2026-12-08.
 */
export function durmuhurtas(weekday:number,sunrise:number,sunset:number,nextSunrise:number):TimePeriod[] {
 const indices=[[14],[9,12],[4],[8],[6,12],[4,9],[1,2]][weekday];
 if(!indices||!(sunrise<sunset&&sunset<nextSunrise))throw new Error('Invalid Durmuhurta day.');
 const day=(sunset-sunrise)/15,night=(nextSunrise-sunset)/15;
 const periods=indices.map(index=>({start:sunrise+(index-1)*day,end:sunrise+index*day}));
 if(weekday===2)periods.push({start:sunset+6*night,end:sunset+7*night});
 // Saturday's two contiguous Muhurtas form one continuous avoidance window.
 return periods.reduce<TimePeriod[]>((result,p)=>{const last=result.at(-1);if(last&&Math.abs(last.end-p.start)<1/86400)last.end=p.end;else result.push({...p});return result;},[]);
}
