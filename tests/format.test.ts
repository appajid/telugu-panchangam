import {expect,it} from 'vitest';
import {compactTime,time} from '../src/format';
import {toJd} from '../src/engine/dates';
const jd=(iso:string)=>toJd(Date.parse(iso));
it('rounds minute displays consistently instead of truncating seconds',()=>{
 const instant=jd('2026-12-07T02:16:49Z');
 expect(time(instant,'Asia/Kolkata',{hour24:true},'2026-12-07')).toBe('07:47');
 expect(compactTime(instant,'Asia/Kolkata',{hour24:false},'2026-12-07')).toBe('7:47a');
 expect(compactTime(instant,'Asia/Kolkata',{hour24:true,seconds:true},'2026-12-07')).toBe('7:46:49');
});
it('carries midnight rounding into both the clock and the next-day indicator',()=>{
 const instant=jd('2026-12-07T18:29:50Z');
 expect(compactTime(instant,'Asia/Kolkata',{hour24:true},'2026-12-07')).toBe('0:00+1');
 expect(time(instant,'Asia/Kolkata',{hour24:true},'2026-12-07')).toBe('00:00 (8 డిసెంబర్)');
 expect(compactTime(instant,'Asia/Kolkata',{hour24:true,seconds:true},'2026-12-07')).toBe('23:59:50');
});
it('handles the DST clock jump using the rounded instant',()=>{
 expect(compactTime(jd('2026-03-08T06:59:45Z'),'America/New_York',{hour24:true},'2026-03-08')).toBe('3:00');
 expect(time(null,'Asia/Kolkata',{hour24:true})).toBe('—');
});
