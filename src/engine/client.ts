import type { PanchangDay, Place } from './types';
import type { Festival, Tradition } from './festivals';
let worker:Worker|undefined;
let sequence=0;
const pending=new Map<number,{resolve:(result:unknown)=>void;reject:(error:Error)=>void}>();
function request<T>(payload:Record<string,unknown>):Promise<T> {
 if(!worker) {
  worker=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{
   const request=pending.get(data.id);if(!request)return;
   pending.delete(data.id);
   if(data.error)request.reject(new Error(data.error));else request.resolve(data.result);
  };
  worker.onerror=()=>{
   for(const request of pending.values())request.reject(new Error('Calculation engine could not start. Please reload the application.'));
   pending.clear();worker?.terminate();worker=undefined;
  };
 }
 const id=++sequence;
 return new Promise<T>((resolve,reject)=>{pending.set(id,{resolve:result=>resolve(result as T),reject});worker!.postMessage({id,...payload});});
}
export const calculateDays=(dates:string[],place:Place)=>request<PanchangDay[]>({kind:'days',dates,place});
export const calculateFestivals=(year:number,place:Place,tradition:Tradition)=>request<Festival[]>({kind:'festivals',year,place,tradition});

export const calculateEclipses=(year:number,place:Place)=>request<import('./eclipses').LocalEclipse[]>({kind:'eclipses',year,place});

export const calculateMuhurtams=(query:import('./muhurtams').MuhurtaRequest)=>request<import('./muhurtams').MuhurtaResult>({kind:'muhurtams',query});
