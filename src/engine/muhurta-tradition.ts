import {Temporal} from '@js-temporal/polyfill';
export interface TraditionOptions {
 regional:'telugu'|'base';
 simhastha?:'review'|'outside'|'between'|'strict';meshaException?:boolean;
 age:'review'|'traditional'|'custom';
 ageUnit:'days'|'months'|'years';minAge:number;maxAge:number;
 annaprashanaMonths:'raman'|'even'|'odd';upanayanamYear:8|11|12;
}
export const DEFAULT_TRADITION:TraditionOptions={regional:'telugu',simhastha:'review',meshaException:false,age:'review',ageUnit:'years',minAge:0,maxAge:120,annaprashanaMonths:'raman',upanayanamYear:8};
export interface TraditionCheck {key:string;pass:boolean|null;counts?:number[]}
export function validateTradition(options?:TraditionOptions){
 if(!options)return;
 if(options.simhastha!==undefined&&!['review','outside','between','strict'].includes(options.simhastha)||options.meshaException!==undefined&&typeof options.meshaException!=='boolean')throw new Error('MUHURTA_OPTIONS');
 if(!['telugu','base'].includes(options.regional)||!['review','traditional','custom'].includes(options.age)||!['days','months','years'].includes(options.ageUnit)||!Number.isInteger(options.minAge)||!Number.isInteger(options.maxAge)||options.minAge<0||options.maxAge<options.minAge||options.maxAge>100000||!['raman','even','odd'].includes(options.annaprashanaMonths)||![8,11,12].includes(options.upanayanamYear))throw new Error('MUHURTA_OPTIONS');
}
/** Civil calendar age; running day/month/year counts birth as day/month/year 1.
 * Conception-based ages are not inferred. Explicit custom ranges use completed units. */
export function ceremonyAge(birth:string,date:string){
 const b=Temporal.PlainDate.from(birth),d=Temporal.PlainDate.from(date);
 if(Temporal.PlainDate.compare(d,b)<0)throw new Error('MUHURTA_BIRTH_AFTER');
 let years=d.year-b.year,months=(d.year-b.year)*12+d.month-b.month;
 // Clamp anniversaries to month-end (29 February → 28 February in a common year).
 if(Temporal.PlainDate.compare(d,b.add({years}))<0)years--;
 if(Temporal.PlainDate.compare(d,b.add({months}))<0)months--;
 return {days:d.since(b,{largestUnit:'days'}).days,months,years};
}
export function ageCheck(activity:string,birth:string,date:string,options:TraditionOptions=DEFAULT_TRADITION):TraditionCheck{
 const age=ceremonyAge(birth,date);
 if(options.age==='custom')return {key:'Custom completed-age range',pass:age[options.ageUnit]>=options.minAge&&age[options.ageUnit]<=options.maxAge,counts:[age[options.ageUnit],options.minAge,options.maxAge]};
 if(options.age!=='traditional')return {key:'Age rule not applied',pass:null,counts:[age.years]};
 if(activity==='namakarana')return {key:'Namakarana: running day 10, 12 or 16 (Raman)',pass:[10,12,16].includes(age.days+1),counts:[age.days+1]};
 if(activity==='annaprashana'){
  const allowed=options.annaprashanaMonths==='even'?[6,8,10,12]:options.annaprashanaMonths==='odd'?[5,7,9,11]:[6,8,9,12];
  return {key:'Annaprashana: selected running months',pass:allowed.includes(age.months+1),counts:[age.months+1,...allowed]};
 }
 if(activity==='aksharabhyasam')return {key:'Aksharabhyasam: running year 5',pass:age.years+1===5,counts:[age.years+1]};
 if(activity==='upanayanam')return {key:'Upanayanam: selected running year',pass:age.years+1===options.upanayanamYear,counts:[age.years+1,options.upanayanamYear]};
 return {key:'No ceremony-age preset for this activity',pass:null,counts:[age.years]};
}
export function regionalChecks(activity:string,month:number,nakshatra:number,eldest:(boolean|undefined)[],regional:TraditionOptions['regional']):TraditionCheck[]{
 if(regional!=='telugu'||activity!=='marriage')return [];
 return [{key:'Eldest-child Jyeshtha restriction (Raman)',pass:month!==2&&nakshatra!==17?true:eldest.slice(0,2).some(e=>e===true)?false:eldest.slice(0,2).some(e=>e===undefined)?null:true}];
}

/** Family-selected Simhastha practice; never inferred from state borders or venue coordinates.
 * Dharmasindhu / Muhurta Chintamani excerpt reviewed in docs/ASHTAKUTA.md. */
export function simhasthaChecks(activity:string,jupiter:number,sun:number,options:TraditionOptions):TraditionCheck[]{
 if(options.regional!=='telugu'||!['marriage','upanayanam','grihapravesh'].includes(activity))return [];
 const leo=jupiter>=120&&jupiter<150,firstFive=jupiter<120+50/3;
 if(!leo)return [{key:'Simhastha: Guru outside Simha',pass:true}];
 if(!options.simhastha||options.simhastha==='review')return [{key:'Simhastha: select the family regional rule',pass:null}];
 if(options.meshaException&&sun>=0&&sun<30)return [{key:'Simhastha: selected Mesha Ravi exception',pass:true}];
 const restricted=firstFive||(activity!=='grihapravesh'&&options.simhastha!=='outside');
 return [{key:firstFive?'Simhastha: first five Guru padas':'Simhastha: selected family region',pass:!restricted}];
}
