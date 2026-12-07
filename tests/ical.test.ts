import { expect,it } from 'vitest';
import { festivalIcs } from '../src/ical';
import { places } from '../src/engine/types';
it('exports valid all-day events and folds Telugu UTF-8 lines without splitting characters',()=>{
 const result=festivalIcs([{id:'ugadi',name:'ఉగాది',date:'2026-03-19',description:'చైత్ర మాసం; తెలుగు సంవత్సరాది, పాడ్యమి. '.repeat(8),category:'festival',rule:'sunrise'}],places[0],new Date('2026-12-06T12:00:00Z'));
 expect(result).toContain('DTSTART;VALUE=DATE:20260319\r\n');expect(result).toContain('DTEND;VALUE=DATE:20260320\r\n');
 expect(result).toContain('DTSTAMP:20261206T120000Z');expect(result).toContain('SUMMARY:ఉగాది');
 for(const line of result.split('\r\n'))expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
 expect(result.replace(/\r\n /g,'')).toContain('చైత్ర మాసం\\; తెలుగు సంవత్సరాది\\, పాడ్యమి.');
 expect(result).not.toContain('�');
});
