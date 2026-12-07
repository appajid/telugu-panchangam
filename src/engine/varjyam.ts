import type { TimePeriod } from './types';

// Elapsed ghatis on a 60-ghati nakshatra span, followed by four ghatis.
// Mula includes the additional Telugu-tradition 20–24 window as well as 56–60.
// References: Drik Panchang's Nakshatra Thyajyam table (ordinal 51–54
// means elapsed 50–54), and HinduCalendar.today's Telugu double-Mula rule.
export const VARJYAM_OFFSETS:readonly (readonly number[])[] = [
 [50],[24],[30],[40],[14],[21],[30],[20],[32],
 [30],[20],[18],[21],[20],[14],[14],[10],[14],
 [20,56],[24],[20],[10],[10],[18],[16],[24],[30],
];
export function nakshatraVarjyam(index:number,start:number,end:number):TimePeriod[] {
 return VARJYAM_OFFSETS[index].map(offset=>({start:start+(end-start)*offset/60,end:start+(end-start)*(offset+4)/60}));
}
export const AMRITA_OFFSETS=[42,48,54,52,38,35,54,44,56,54,44,42,45,44,38,38,34,38,44,48,44,34,34,42,40,48,54];
export function nakshatraAmrita(index:number,start:number,end:number):TimePeriod {
 const offset=AMRITA_OFFSETS[index];
 return {start:start+(end-start)*offset/60,end:start+(end-start)*(offset+4)/60};
}
