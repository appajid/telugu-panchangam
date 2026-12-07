import type {PanchangDay,Place} from './engine/types';
import {validateDate} from './engine/dates';
// Only externally verified reference-city IDs are prefilled.
const cityIds:Record<string,number>={'hyderabad':1269843};
const monthNames=['january','february','march','april','may','june','july','august','september','october','november','december'];
export function referenceLinks(date:string,place:Place){
 validateDate(date);const [y,m,d]=date.split('-'),id=cityIds[place.id];
 // Custom coordinates cannot safely be represented by a city's identifier.
 if(!id)return [{name:'Drik Panchang',url:'https://www.drikpanchang.com/panchang/day-panchang.html'},{name:'Prokerala',url:'https://www.prokerala.com/astrology/telugu-panchangam/'},{name:'MyPanchang',url:'https://www.mypanchang.com/'}];
 return [{name:'Drik Panchang',url:`https://www.drikpanchang.com/panchang/day-panchang.html?date=${d}%2F${m}%2F${y}&geoname-id=${id}`},{name:'Prokerala',url:`https://www.prokerala.com/astrology/telugu-panchangam/${y}-${monthNames[Number(m)-1]}-${d}.html?loc=${id}`},{name:'MyPanchang',url:`https://www.mypanchang.com/en/panchang/${y}/${m}/${d}/loc/${id}`}];
}
export function tithiSunriseNotes(day:Pick<PanchangDay,'sunrise'|'nextSunrise'|'angas'>){
 const notes:{kind:'kshaya'|'vriddhi';index:number}[]=[];
 for(const p of day.angas.tithi){
  if(p.start>day.sunrise&&p.end<day.nextSunrise)notes.push({kind:'kshaya',index:p.index});
  if(p.start===day.sunrise&&p.end>day.nextSunrise)notes.push({kind:'vriddhi',index:p.index});
 }
 return notes;
}
