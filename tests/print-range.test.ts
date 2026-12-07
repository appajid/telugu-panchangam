import {expect,it} from 'vitest';
import {validatePrintRange,groupPrintPages} from '../src/print-range';
import type {PanchangDay} from '../src/engine/types';
it('includes full boundary months and leap days within the supported range',()=>{
 const range=validatePrintRange({from:'2023-12',to:'2024-02'});expect(range.months).toBe(3);expect(range.end.toString()).toBe('2024-02-29');
 expect(validatePrintRange({from:'2010-01',to:'2011-12'}).months).toBe(24);expect(validatePrintRange({from:'2110-12',to:'2110-12'}).end.toString()).toBe('2110-12-31');
});
it('rejects inverted, excessive and unsupported print ranges',()=>{
 for(const range of [{from:'2026-03',to:'2026-01'},{from:'2009-12',to:'2010-01'},{from:'2110-12',to:'2111-01'},{from:'2020-01',to:'2022-01'},{from:'bad',to:'2026-01'}])expect(()=>validatePrintRange(range)).toThrow();
});
it('groups Gregorian pages by civil month and lunar pages by lunation without duplicating days',()=>{
 const days=[{date:'2026-12-08',month:{start:100}},{date:'2026-12-09',month:{start:130}},{date:'2027-01-01',month:{start:130}}] as PanchangDay[];
 expect(groupPrintPages(days,'gregorian').map(p=>p.days.map(d=>d.date))).toEqual([['2026-12-08','2026-12-09'],['2027-01-01']]);
 for(const mode of ['telugu','vedic'] as const){const pages=groupPrintPages(days,mode);expect(pages.map(p=>p.days.length)).toEqual([1,2]);expect(pages.flatMap(p=>p.days)).toEqual(days);}
});
