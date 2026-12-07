import type { Festival } from './engine/festivals';
import type { Place } from './engine/types';
import { plainDate } from './engine/dates';
const escape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function fold(line:string) {
 const encoder=new TextEncoder();let result='',bytes=0;
 for(const char of line){const size=encoder.encode(char).length;if(bytes+size>75){result+='\r\n ';bytes=1;}result+=char;bytes+=size;}
 return result;
}
export function festivalIcs(events:Festival[],place:Place,created=new Date()) {
 const stamp=created.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Telugu Panchangam//AGPL//TE','CALSCALE:GREGORIAN'];
 for(const e of events)rows.push('BEGIN:VEVENT',`UID:${e.id}-${e.date}-${place.id}-${place.latitude.toFixed(3)}-${place.longitude.toFixed(3)}@telugupanchangam.local`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${e.date.replaceAll('-','')}`,`DTEND;VALUE=DATE:${plainDate(e.date).add({days:1}).toString().replaceAll('-','')}`,`SUMMARY:${escape(e.name)}`,`DESCRIPTION:${escape(e.description+' · '+place.name)}`,'END:VEVENT');
 rows.push('END:VCALENDAR');return rows.map(fold).join('\r\n')+'\r\n';
}
