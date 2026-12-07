import {createSwissEph} from '@kuntay/swisseph';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {PanchangEngine} from '../src/engine/panchang';
import {plainDate} from '../src/engine/dates';
import {places,type AngaKind} from '../src/engine/types';
const files=Object.fromEntries(await Promise.all(['sepl_18.se1','semo_18.se1'].map(async name=>[name,new Uint8Array(await readFile(`public/ephe/${name}`))])));
const engine=new PanchangEngine(await createSwissEph({files}));
let count=0,adhika=0,omitted=0,previousEnd=0;const began=Date.now();
const months=new Set<number>();
for(let year=2010;year<=2110;year++){
 const first=plainDate(`${year}-01-01`);
 for(let i=0;i<first.daysInYear;i++){
  const date=first.add({days:i}).toString(),day=engine.calculate(date,places[0]);count++;
  assert(day.sunrise<day.sunset&&day.sunset<day.nextSunrise,date);
  if(previousEnd)assert(Math.abs(day.sunrise-previousEnd)<1/86400,`Sunrise continuity ${date}`);previousEnd=day.nextSunrise;
  assert(day.month.start<=day.sunrise&&day.sunrise<day.month.end,`Month containment ${date}`);
  assert(day.month.end-day.month.start>29&&day.month.end-day.month.start<30,`Lunation ${date}`);
  assert(day.saka===day.lunarYear-78&&day.samvatsara>=0&&day.samvatsara<60,`Year ${date}`);
  if(!months.has(day.month.start)){months.add(day.month.start);if(day.month.adhika)adhika++;if(day.month.omittedMonth!==null)omitted++;}
  for(const kind of ['tithi','nakshatra','yoga','karana'] as AngaKind[]){
   const n=kind==='tithi'?30:kind==='karana'?60:27,periods=day.angas[kind];
   assert(periods[0].start===day.sunrise&&periods.at(-1)!.end>=day.nextSunrise,`Coverage ${date} ${kind}`);
   for(const p of periods){assert(p.index>=0&&p.index<n&&p.start<p.end,`Range ${date} ${kind}`);assert(Math.floor(engine.angle(p.end-1/86400,kind)/(360/n))===p.index,`Before boundary ${date} ${kind}`);assert(Math.floor(engine.angle(p.end+1/86400,kind)/(360/n))===(p.index+1)%n,`After boundary ${date} ${kind}`);}
  }
  for(const p of [...day.varjyam,...day.amrita,...day.durmuhurta])assert(p.start<p.end&&p.start<day.nextSunrise&&p.end>day.sunrise,`Timing ${date}`);
 }
 if(year%5===0||year===2110)console.log(`${year}: ${count} days checked`);
}
const result={profile:'telugu-amanta-drik-lahiri-v1',place:places[0],range:['2010-01-01','2110-12-31'],days:count,lunations:months.size,adhikaMonths:adhika,omittedMonths:omitted,seconds:Math.round((Date.now()-began)/1000),scope:'Exhaustive numerical invariants and angular transition roots at Hyderabad. This is not independent religious-rule certification.'};
await writeFile('docs/century-validation.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
