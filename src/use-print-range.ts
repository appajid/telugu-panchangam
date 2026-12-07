import {useEffect,useState} from 'react';
import {calculateDays,calculateFestivals} from './engine/client';
import {groupPrintPages,validatePrintRange,type CalendarPrintPage,type MonthRange} from './print-range';
import type {Place,PanchangDay} from './engine/types';
import type {Festival,Tradition} from './engine/festivals';
export function usePrintRange({active,range,place,mode,tradition}:{active:boolean;range:MonthRange;place:Place;mode:'gregorian'|'telugu'|'vedic';tradition:Tradition}){
 const [state,setState]=useState<{pages:CalendarPrintPage[];events:Festival[];busy:boolean;error:string;done:number;total:number}>({pages:[],events:[],busy:false,error:'',done:0,total:0});
 useEffect(()=>{
  if(!active)return;let live=true;
  setState({pages:[],events:[],busy:true,error:'',done:0,total:0});
  void(async()=>{
   const {start,end,months}=validatePrintRange(range),all:PanchangDay[]=[];
   if(live)setState(s=>({...s,total:months}));
   for(let i=0;i<months;i++){
    const first=start.add({months:i}),dates=Array.from({length:first.daysInMonth},(_,d)=>first.add({days:d}).toString());
    const days=await calculateDays(dates,place);if(!live)return;all.push(...days);setState(s=>({...s,done:i+1}));
   }
   const events:Festival[]=[];
   for(let year=start.year;year<=end.year;year++){events.push(...await calculateFestivals(year,place,tradition));if(!live)return;}
   setState({pages:groupPrintPages(all,mode),events,busy:false,error:'',done:months,total:months});
  })().catch(error=>{if(live)setState(s=>({...s,busy:false,error:error instanceof Error?error.message:String(error)}));});
  return()=>{live=false;};
 },[active,range.from,range.to,place,mode,tradition]);
 return state;
}
