import {karanaIndex} from './names';
import {allowedWindows} from './observances';
import { addDays, MAX_DATE, MIN_DATE, plainDate } from './dates';
import type { PanchangEngine } from './panchang';
import type { PanchangDay, Place, TimePeriod } from './types';
export type Tradition='smarta'|'vaishnava';
export interface Festival {id:string;name:string;date:string;description:string;category:'festival'|'ekadashi';rule:string;parana?:TimePeriod;paranaNote?:string;observance?:TimePeriod[];reviewNote?:string}
type Anchor='sunrise'|'midday'|'afternoon'|'sunset'|'midnight'|'dawn'|'moonrise';
interface Rule {id:string;name:string;month:number;tithi:number;anchor:Anchor;description:string}
const rules:Rule[]=[
 ['ugadi','ఉగాది',0,0,'sunrise','తెలుగు సంవత్సరాది; చైత్ర మాస శుక్ల పాడ్యమి.'],
 ['chaitra-navaratri','వసంత నవరాత్రుల ప్రారంభం',0,0,'sunrise','చైత్ర మాస శుక్ల పాడ్యమి నుంచి వసంత నవరాత్రులు.'],
 ['rama-navami','శ్రీరామ నవమి',0,8,'midday','చైత్ర మాస శుక్ల నవమి మధ్యాహ్న వ్యాప్తి.'],
 ['hanuman-north','హనుమజ్జయంతి (ఉత్తర భారత)',0,14,'sunrise','ఉత్తర భారత పద్ధతి: చైత్ర మాస పౌర్ణమి.'],
 ['akshaya-tritiya','అక్షయ తృతీయ',1,2,'sunrise','వైశాఖ మాస శుక్ల తదియ.'],
 ['narasimha','నృసింహ జయంతి',1,13,'sunset','వైశాఖ మాస శుక్ల చతుర్దశి సాయంకాల వ్యాప్తి.'],
 ['buddha','బుద్ధ పౌర్ణమి',1,14,'sunrise','వైశాఖ మాస పౌర్ణమి.'],
 ['hanuman-telugu','హనుమజ్జయంతి (తెలుగు)',1,24,'sunrise','తెలుగు ఆచారం: వైశాఖ మాస బహుళ దశమి.'],
 ['ratha-yatra','జగన్నాథ రథయాత్ర',3,1,'sunrise','ఆషాఢ మాస శుక్ల విదియ.'],
 ['guru-purnima','గురు పౌర్ణమి',3,14,'sunrise','ఆషాఢ మాస పౌర్ణమి; వ్యాస పౌర్ణమి.'],
 ['naga-panchami','నాగ పంచమి',4,4,'sunrise','శ్రావణ మాస శుక్ల పంచమి.'],
 ['raksha-bandhan','రక్షాబంధన్',4,14,'afternoon','శ్రావణ మాస పౌర్ణమి అపరాహ్న వ్యాప్తి; భద్రా ముహూర్తం వేరుగా నిర్ణయించాలి.'],
 ['janmashtami','శ్రీకృష్ణ జన్మాష్టమి',4,22,'midnight','శ్రావణ మాస బహుళ అష్టమి నిశీథ వ్యాప్తి.'],
 ['hartalika','హరితాళిక వ్రతం',5,2,'sunrise','భాద్రపద మాస శుక్ల తదియ.'],
 ['ganesha','వినాయక చవితి',5,3,'midday','భాద్రపద మాస శుక్ల చవితి మధ్యాహ్న వ్యాప్తి.'],
 ['radha','రాధాష్టమి',5,7,'midday','భాద్రపద మాస శుక్ల అష్టమి మధ్యాహ్న వ్యాప్తి.'],
 ['ananta','అనంత పద్మనాభ వ్రతం',5,13,'sunrise','భాద్రపద మాస శుక్ల చతుర్దశి.'],
 ['mahalaya','మహాలయ అమావాస్య',5,29,'afternoon','భాద్రపద మాస అమావాస్య అపరాహ్న వ్యాప్తి.'],
 ['navaratri','శరన్నవరాత్రుల ప్రారంభం',6,0,'sunrise','ఆశ్వయుజ మాస శుక్ల పాడ్యమి.'],
 ['durga-ashtami','దుర్గాష్టమి',6,7,'sunrise','ఆశ్వయుజ మాస శుక్ల అష్టమి.'],
 ['maha-navami','మహానవమి',6,8,'sunrise','ఆశ్వయుజ మాస శుక్ల నవమి.'],
 ['vijayadashami','విజయదశమి',6,9,'afternoon','ఆశ్వయుజ మాస శుక్ల దశమి అపరాహ్న వ్యాప్తి.'],
 ['sharad-purnima','శరత్ పౌర్ణమి',6,14,'midnight','ఆశ్వయుజ మాస పౌర్ణమి రాత్రి వ్యాప్తి.'],
 ['karwa-chauth','కర్వా చౌత్',6,18,'moonrise','ఆశ్వయుజ మాస బహుళ చవితి చంద్రోదయ వ్యాప్తి.'],
 ['dhanteras','ధన త్రయోదశి',6,27,'sunset','ఆశ్వయుజ మాస బహుళ త్రయోదశి ప్రదోష వ్యాప్తి.'],
 ['naraka','నరక చతుర్దశి',6,28,'dawn','ఆశ్వయుజ మాస బహుళ చతుర్దశి అరుణోదయ వ్యాప్తి.'],
 ['deepavali','దీపావళి',6,29,'sunset','ఆశ్వయుజ మాస అమావాస్య ప్రదోష వ్యాప్తి.'],
 ['govardhan','బలి పాడ్యమి / గోవర్ధన పూజ',7,0,'sunrise','కార్తీక మాస శుక్ల పాడ్యమి.'],
 ['bhagini','భగినీ హస్త భోజనం',7,1,'afternoon','కార్తీక మాస శుక్ల విదియ.'],
 ['nagula','నాగుల చవితి',7,3,'sunrise','కార్తీక మాస శుక్ల చవితి; తెలుగు ఆచారం.'],
 ['chhath','ఛఠ్ పూజ',7,5,'sunset','కార్తీక మాస శుక్ల షష్ఠి సాయంకాల సూర్యార్ఘ్యం.'],
 ['tulsi','తులసీ వివాహం',7,11,'sunset','కార్తీక మాస శుక్ల ద్వాదశి; ప్రాంతీయ ఆచారాలు మారవచ్చు.'],
 ['kartika-purnima','కార్తీక మాస పౌర్ణమి',7,14,'sunrise','కార్తీక మాస పౌర్ణమి; దీపోత్సవం.'],
 ['gita','గీతా జయంతి',8,10,'sunrise','మార్గశిర మాస శుక్ల ఏకాదశి.'],
 ['dattatreya','దత్తాత్రేయ జయంతి',8,14,'sunset','మార్గశిర మాస పౌర్ణమి ప్రదోష వ్యాప్తి.'],
 ['vasanta-panchami','వసంత పంచమి',10,4,'sunrise','మాఘ మాస శుక్ల పంచమి.'],
 ['ratha-saptami','రథ సప్తమి',10,6,'sunrise','మాఘ మాస శుక్ల సప్తమి.'],
 ['shivaratri','మహాశివరాత్రి',10,28,'midnight','మాఘ మాస బహుళ చతుర్దశి నిశీథ వ్యాప్తి.'],
 ['holika','హోలికా దహనం',11,14,'sunset','ఫాల్గుణ మాస పౌర్ణమి ప్రదోష వ్యాప్తి ఆధారిత తేదీ; భద్రా మరియు ప్రాంతీయ ప్రత్యేక నియమాలు వేరుగా సమీక్షించాలి.'],
].map(([id,name,month,tithi,anchor,description])=>({id,name,month,tithi,anchor,description})) as Rule[];
const shukla=['కామద','మోహినీ','నిర్జల','శయనీ','పుత్రదా','పరివర్తినీ','పాపాంకుశ','ప్రబోధినీ','మోక్షద','పుత్రదా','జయ','ఆమలకీ'];
const krishna=['వరూథినీ','అపరా','యోగినీ','కామికా','అజా','ఇందిరా','రమా','ఉత్పన్న','సఫలా','షట్తిలా','విజయా','పాపమోచనీ'];
function anchorWindow(day:PanchangDay,anchor:Anchor):TimePeriod {
 const d=day.sunset-day.sunrise,n=day.nextSunrise-day.sunset;
 if(anchor==='midday')return {start:day.sunrise+d*2/5,end:day.sunrise+d*3/5};
 if(anchor==='afternoon')return {start:day.sunrise+d*3/5,end:day.sunrise+d*4/5};
 if(anchor==='sunset')return {start:day.sunset,end:day.sunset+n/5};
 if(anchor==='midnight')return {start:(day.sunset+day.nextSunrise)/2-n/30,end:(day.sunset+day.nextSunrise)/2+n/30};
 if(anchor==='dawn')return {start:day.sunrise-96/1440,end:day.sunrise};
 const point=anchor==='moonrise'&&day.moonrise!==null?day.moonrise:day.sunrise;
 return {start:point,end:point+1/86400};
}
const overlap=(a:TimePeriod,b:TimePeriod)=>Math.max(0,Math.min(a.end,b.end)-Math.max(a.start,b.start));
export function festivalYear(days:PanchangDay[],engine:PanchangEngine,place:Place,tradition:Tradition='smarta'):Festival[] {
 const selected=new Map<string,{event:Festival;score:number}>();
 const ekadashis=new Map<string,{day:PanchangDay;index:number;start:number;end:number;atSunrise:boolean;month:ReturnType<PanchangEngine['lunarMonth']>}[]>();
 for(const day of days) {
  const spans=engine.periods(day.sunrise-96/1440,day.nextSunrise,'tithi');
  for(const p of spans) {
   const clipEnd=Math.min(p.end,day.nextSunrise),sample=(Math.max(p.start,day.sunrise)+clipEnd)/2;
   const month=engine.lunarMonth(sample);
   for(const rule of rules) {
    if(rule.month!==month.index||rule.tithi!==p.index||month.adhika)continue;
    const anchor=anchorWindow(day,rule.anchor);
    const primary=overlap(p,anchor)/(anchor.end-anchor.start);
    const score=primary>0?100+primary:overlap(p,{start:day.sunrise,end:day.nextSunrise});
    if(score<=0)continue;
    const key=`${rule.id}:${Math.round(month.start)}`;
    const current=selected.get(key);
    if(!current||score>current.score+1e-7)selected.set(key,{score,event:{id:rule.id,name:rule.name,date:day.date,description:rule.description,category:'festival',rule:rule.anchor}});
   }
   if((p.index===10||p.index===25)&&overlap(p,{start:day.sunrise,end:day.nextSunrise})>0) {
    const key=`${Math.round(month.start)}:${p.index}`;
    const group=ekadashis.get(key)??[];
    group.push({day,index:p.index,start:p.start,end:p.end,atSunrise:day.angas.tithi[0].index===p.index,month});ekadashis.set(key,group);
   }
  }
 }
 const events=[...selected.values()].map(s=>s.event);
 const byDate=new Map(days.map(d=>[d.date,d]));
 for(const group of ekadashis.values()) {
  const sunriseCandidates=group.filter(c=>c.atSunrise);
  let chosen=tradition==='vaishnava'?sunriseCandidates.at(-1):sunriseCandidates[0];
  let fastingDate:string;
  if(chosen) {
   fastingDate=chosen.day.date;
   if(tradition==='vaishnava'&&Math.floor(engine.angle(chosen.day.sunrise-96/1440,'tithi')/12)!==chosen.index)fastingDate=addDays(fastingDate,1);
  } else {chosen=group.at(-1)!;fastingDate=addDays(chosen.day.date,1);}
  if(fastingDate<MIN_DATE||fastingDate>MAX_DATE)continue;
  const name=chosen.month.adhika?(chosen.index===10?'పద్మినీ':'పరమా'):(chosen.index===10?shukla:krishna)[chosen.month.index];
  const event:Festival={id:`ekadashi-${chosen.index}-${Math.round(chosen.month.start)}`,name:`${name} ఏకాదశి`,date:fastingDate,description:chosen.index===10?'శుక్ల పక్ష ఏకాదశి':'బహుళ పక్ష ఏకాదశి',category:'ekadashi',rule:tradition};
  const nextDay=byDate.get(addDays(fastingDate,1));
  if(nextDay) {
   // Recover the complete Dwadashi from the end of this Ekadashi.
   const dwadashiStart=chosen.end,dwadashiEnd=engine.nextBoundary(dwadashiStart+1/86400,'tithi');
   const start=Math.max(nextDay.sunrise,dwadashiStart+(dwadashiEnd-dwadashiStart)/4);
   const end=Math.min(nextDay.sunrise+(nextDay.sunset-nextDay.sunrise)/3,dwadashiEnd);
   if(end>start)event.parana={start,end};
   else event.paranaNote='సాధారణ ఉదయ పారణ విరామం లేదు; ప్రత్యేక ద్వాదశి నియమం వర్తిస్తుంది.';
  }
  events.push(event);
  const fastingDay=byDate.get(fastingDate);
  if(chosen.index===10&&fastingDay&&fastingDay.sunLongitude>=240&&fastingDay.sunLongitude<270)events.push({...event,id:'vaikuntha',name:'వైకుంఠ ఏకాదశి',category:'festival',description:'ధనుర్మాస శుక్ల ఏకాదశి.'});
 }
 for(const day of days)if(day.solarIngress) {
  const ingress=day.solarIngress;
  if(ingress.sign===9) {
   const date=ingress.at>day.sunset?addDays(day.date,1):day.date;
   for(const [offset,id,name] of [[-1,'bhogi','భోగి'],[0,'sankranti','మకర సంక్రాంతి'],[0,'pongal','పొంగల్'],[1,'kanuma','కనుమ'],[2,'mukkanuma','ముక్కనుమ'],[-1,'lohri','లోహ్రీ']] as const)events.push({id,name,date:addDays(date,offset),category:'festival',description:'మకర సంక్రమణాన్ని అనుసరించే సౌర పండుగ.',rule:'solar-ingress'});
  }
  if(ingress.sign===0) {
   events.push({id:'vaisakhi',name:'వైశాఖీ',date:day.date,category:'festival',description:'మేష సంక్రమణ సౌర సంవత్సరాది.',rule:'solar-ingress'});
   events.push({id:'vishu',name:'విషు',date:ingress.at>day.sunrise?addDays(day.date,1):day.date,category:'festival',description:'మేష సంక్రమణం తరువాతి సూర్యోదయం.',rule:'solar-sunrise'});
  }
 }
 for(const full of events.filter(e=>e.id==='raksha-bandhan')) {
  let date=full.date;while(plainDate(date).dayOfWeek!==5)date=addDays(date,-1);
  events.push({id:'varalakshmi',name:'వరలక్ష్మీ వ్రతం',date,category:'festival',description:'శ్రావణ మాస పౌర్ణమికి ముందు లేదా అదే రోజు వచ్చే శుక్రవారం.',rule:'friday-before-purnima'});
 }
 for(const holika of events.filter(e=>e.id==='holika')) {
  const day=byDate.get(holika.date);
  if(day){const anchor=anchorWindow(day,'sunset');const purnima=engine.periods(anchor.start,anchor.end,'tithi').filter(p=>p.index===14);const bhadra=engine.periods(anchor.start,anchor.end,'karana').filter(p=>karanaIndex(p.index)===6);holika.observance=allowedWindows(anchor,purnima,bhadra);holika.reviewNote=holika.observance.length?'భద్రా లేని ప్రదోష విరామం మాత్రమే; ప్రాంతీయ ఆచార సమీక్ష అవసరం.':'సాధారణ భద్రా రహిత ప్రదోష విరామం లేదు. భద్రా పుచ్ఛం, నిశీథం, గ్రహణ ప్రత్యేక నియమాలకు ఆచార సమీక్ష అవసరం.';}
 }
 for(const holika of events.filter(e=>e.id==='holika'))events.push({id:'holi',name:'హోలీ',date:addDays(holika.date,1),category:'festival',description:'హోలికా దహనం తరువాతి రోజు; ప్రాంతీయ ఆచారాలు మారవచ్చు.',rule:'after-holika'});
 // Onam: Shravana nakshatra at sunrise in the sidereal solar Simha month.
 const onam=days.find(d=>Math.floor(d.sunLongitude/30)===4&&d.angas.nakshatra[0].index===21);
 if(onam)events.push({id:'onam',name:'ఓణం / తిరువోణం',date:onam.date,category:'festival',description:'సింహ సౌర మాసంలో సూర్యోదయ శ్రవణ నక్షత్రం.',rule:'solar-nakshatra'});
 const year=days[0]?.date.slice(0,4);
 return events.filter(e=>e.date.slice(0,4)===year).sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name,'te'));
}
