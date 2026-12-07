import type {TimePeriod} from './types';
/** Intersect the ritual anchor with its Tithi and subtract forbidden periods.
 * This does not choose a regional Bhadra-puccha/midnight exception.
 */
export function allowedWindows(anchor:TimePeriod,tithis:TimePeriod[],forbidden:TimePeriod[]):TimePeriod[]{
 return tithis.flatMap(t=>{
  let windows=[{start:Math.max(anchor.start,t.start),end:Math.min(anchor.end,t.end)}].filter(p=>p.end>p.start);
  for(const bad of forbidden)windows=windows.flatMap(p=>bad.end<=p.start||bad.start>=p.end?[p]:[{start:p.start,end:Math.min(p.end,bad.start)},{start:Math.max(p.start,bad.end),end:p.end}].filter(w=>w.end>w.start));
  return windows;
 });
}
