import {Muhurtams} from './components/Muhurtams';
import {usePrintRange} from './use-print-range';
import type {MonthRange} from './print-range';
import {CalculationPanel} from './components/CalculationPanel';
import {EclipsePanel} from './components/EclipsePanel';
import {MoonMarker} from './components/MoonMarker';
import { t, getLanguage, setLanguage, subscribeLanguage, languages } from './i18n';
import { PrintSettings } from './components/PrintSettings';
import { DEFAULT_PRINT_SETTINGS, fitPrintScale, printContentPixels } from './printing';
import { PrintCalendar } from './components/PrintCalendar';
import { HomeHero, TimingSections, ChoghadiyaPanel, VedicPanel, CalendarHighlights, FestivalView, importantDays } from './components/ReferencePanels';
import type { Festival, Tradition } from './engine/festivals';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowDownToLine, Printer, ArrowLeft, ArrowRight, CalendarDays, CalendarRange, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, Globe2, Home, Flag, BookOpen, Search, Navigation, Leaf, MapPin, Moon, Star, Orbit, Layers, Settings2, Sun, Sunrise, Sunset, X } from 'lucide-react';
import { calculateDays, calculateFestivals } from './engine/client';
import { addDays, clampDate, dateAt, MAX_DATE, MIN_DATE, monthDates, plainDate, startOfLocalDay, today, validateDate, weekDates } from './engine/dates';
import { angaName, gregorianMonths, months, samvatsaras, weekdayShort, weekdays } from './engine/names';
import { places, type AngaKind, type PanchangDay, type Place, type TimePeriod } from './engine/types';
import { compactTime, defaults, numbers, shortDate, time, type DisplaySettings } from './format';

type View='home'|'month'|'week'|'day'|'festivals'|'muhurtams';
function route(){const match=location.hash.match(/^#\/(home|month|week|day|festivals|muhurtams)\/(\d{4}-\d{2}-\d{2})(?:\/(gregorian|telugu|vedic))?$/);if(match){try{validateDate(match[2]);return {view:match[1] as View,date:match[2],calendar:match[3] as CalendarMode|undefined};}catch{}}return null;}
type CalendarMode='gregorian'|'telugu'|'vedic';
type Preferences={place:Place;display:DisplaySettings;calendar:CalendarMode;theme:'light'|'dark';tradition:Tradition};
function loadPreferences():Preferences {
 try {
  const p=JSON.parse(localStorage.getItem('panchang-preferences-v1')??'null');
  if(p&&typeof p.place?.timeZone==='string'&&typeof p.place?.name==='string'&&Number.isFinite(p.place.latitude)&&Math.abs(p.place.latitude)<=90&&Number.isFinite(p.place.longitude)&&Math.abs(p.place.longitude)<=180&&Number.isFinite(p.place.altitude)) {
   new Intl.DateTimeFormat('en',{timeZone:p.place.timeZone});
   return {place:{...p.place,sunriseConvention:p.place.sunriseConvention==='hindu'?'hindu':'apparent'},display:{hour24:p.display?.hour24===true,seconds:p.display?.seconds===true},calendar:route()?.calendar??(p.calendar==='vedic'?'vedic':p.calendar==='telugu'?'telugu':'gregorian'),theme:p.theme==='dark'?'dark':'light',tradition:p.tradition==='vaishnava'?'vaishnava':'smarta'};
  }
 } catch {/* Private browsing or obsolete preferences: use defaults. */}
 return {place:places[0],display:defaults,calendar:route()?.calendar??'gregorian',theme:'light',tradition:'smarta'};
}
const angaLabels:Record<AngaKind,[string,string]>={tithi:['తిథి','TITHI'],nakshatra:['నక్షత్రం','NAKSHATRA'],yoga:['యోగం','YOGA'],karana:['కరణం','KARANA']};
function lunarTitle(day:PanchangDay) {return `${day.month.adhika?'అధిక ':''}${months[day.month.index]}`;}

export default function App() {
 const language=useSyncExternalStore(subscribeLanguage,getLanguage,getLanguage);
 useEffect(()=>{document.documentElement.lang=language;},[language]);
 const [prefs,setPrefs]=useState(loadPreferences);
 const {place,display,calendar}=prefs;
 useEffect(()=>{document.documentElement.dataset.theme=prefs.theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',prefs.theme==='dark'?'#151618':'#f5f4f1');},[prefs.theme]);
 const [date,setDate]=useState(()=>route()?.date??clampDate(today(prefs.place.timeZone)));
 const [view,setView]=useState<View>(()=>route()?.view??'home');
 const [days,setDays]=useState<PanchangDay[]>([]);
 const [selected,setSelected]=useState<PanchangDay|null>(null);
 const [busy,setBusy]=useState(true);
 const [error,setError]=useState('');
 const [dialog,setDialog]=useState<'settings'|'about'|'location'|'print'|null>(null);
 const [offlineReady,setOfflineReady]=useState(false);
 const [update,setUpdate]=useState<ServiceWorkerRegistration|null>(null);
 const [online,setOnline]=useState(navigator.onLine);
 const [events,setEvents]=useState<Festival[]>([]);
 const [eventsBusy,setEventsBusy]=useState(true);
 const [eventsError,setEventsError]=useState('');
 const [calendarLayout,setCalendarLayout]=useState<'rows'|'grid'>('rows');
 const [printSettings,setPrintSettings]=useState(DEFAULT_PRINT_SETTINGS);
 const [printScale,setPrintScale]=useState(100);
 const [printPreparing,setPrintPreparing]=useState(false);
 const [printScope,setPrintScope]=useState<'current'|'range'>('current');
 const [printRange,setPrintRange]=useState<MonthRange>(()=>({from:date.slice(0,7),to:date.slice(0,7)}));
 const rangePrint=usePrintRange({active:dialog==='print'&&printScope==='range',range:printRange,place,mode:calendar,tradition:prefs.tradition});
 const printablePages=printScope==='range'?rangePrint.pages:selected&&days.length?[{days,selected}]:[];
 const printRangeBusy=printScope==='range'&&rangePrint.busy;
 useEffect(()=>{setPrintScope('current');},[date,calendar,place]);
 function openPrint(){setPrintScope('current');setPrintRange({from:date.slice(0,7),to:date.slice(0,7)});setPrintPreparing(true);setDialog('print');}

 useEffect(()=>{
  if(dialog!=='print')return;
  if(printRangeBusy){setPrintPreparing(true);return;}
  let active=true;
  const calendars=[...document.querySelectorAll<HTMLElement>('.print-calendar')];
  if(!calendars.length){setPrintPreparing(false);return;}
  setPrintPreparing(true);
  void(async()=>{
   await document.fonts.ready;if(!active)return;
   calendars.forEach(c=>c.classList.add('print-measure'));
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
   if(!active)return;
   let scale=Math.min(...calendars.map(c=>{const content=c.querySelector<HTMLElement>('.print-calendar-content')!;const rect=content.getBoundingClientRect(),page=c.getBoundingClientRect();return fitPrintScale({width:Math.max(rect.width,content.scrollWidth),height:Math.max(rect.height,content.scrollHeight),reservedHeight:Math.max(0,page.height-rect.height)},printSettings);}));
   // Font/border rounding after zoom can add a few pixels on small paper.
   // Verify the actual scaled layout, then reduce the common scale as needed.
   const original=calendars.map(c=>c.className);
   const trial=(candidate:number)=>calendars.forEach(c=>{c.className=c.className.replace(/print-scale-\d+/g,`print-scale-${candidate}`).replace('print-measure','print-verify');});
   if(printSettings.fit){
    const height=printContentPixels(printSettings).height-4;
    trial(scale);
    while(scale>20&&calendars.some(c=>c.getBoundingClientRect().height>height)){scale--;trial(scale);}
   }
   calendars.forEach((c,i)=>{c.className=original[i];c.classList.remove('print-measure','print-verify');});setPrintScale(scale);setPrintPreparing(false);
  })();
  return()=>{active=false;calendars.forEach(c=>c.classList.remove('print-measure','print-verify'));};
 },[dialog,printSettings,days,events,calendar,language,rangePrint.pages,rangePrint.events,printScope,printRangeBusy,display,place]);


 useEffect(()=>{const read=()=>{const r=route();if(r){setDate(r.date);setView(r.view);if(r.calendar)setPrefs(p=>({...p,calendar:r.calendar!}));}};window.addEventListener('hashchange',read);window.addEventListener('popstate',read);return()=>{window.removeEventListener('hashchange',read);window.removeEventListener('popstate',read);};},[]);
 useEffect(()=>{const hash=`#/${view}/${date}${view==='month'?`/${calendar}`:''}`;if(location.hash!==hash)history.pushState(null,'',hash);},[view,date,calendar]);
 const eventYears=[Number(date.slice(0,4)),Number(days[0]?.date.slice(0,4)??date.slice(0,4)),Number(days.at(-1)?.date.slice(0,4)??date.slice(0,4))].filter((y,i,a)=>a.indexOf(y)===i&&y>=2010&&y<=2110).sort().join(',');
 useEffect(()=>{let active=true;setEventsBusy(true);setEventsError('');void Promise.all(eventYears.split(',').map(y=>calculateFestivals(Number(y),place,prefs.tradition))).then(results=>{if(active)setEvents(results.flat().sort((a,b)=>a.date.localeCompare(b.date)));}).catch(e=>{if(active){setEventsError(e.message);setEvents([]);}}).finally(()=>{if(active)setEventsBusy(false);});return()=>{active=false;};},[eventYears,place,prefs.tradition]);
 const request=useRef(0);
 const n=(value:string|number)=>numbers(value,display);
 const fmt=(jd:number|null,reference=date)=>time(jd,place.timeZone,display,reference);
 useEffect(()=>{try{localStorage.setItem('panchang-preferences-v1',JSON.stringify(prefs));}catch{}},[prefs]);
 useEffect(()=>{
  const sync=()=>setOnline(navigator.onLine);
  window.addEventListener('online',sync);window.addEventListener('offline',sync);
  if(import.meta.env.PROD&&'serviceWorker'in navigator) {
   void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then(reg=>{
    if(reg.active)setOfflineReady(true);
    if(reg.waiting)setUpdate(reg);
    reg.addEventListener('updatefound',()=>{
     const installing=reg.installing;
     installing?.addEventListener('statechange',()=>{
      if(installing.state==='installed') {setOfflineReady(true);if(navigator.serviceWorker.controller)setUpdate(reg);}
     });
    });
   }).catch(()=>{});
  }
  return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
 },[]);
 useEffect(()=>{
  const id=++request.current;
  if(view==='muhurtams')return;
  setBusy(true);setError('');
  void(async()=>{
   const [day]=await calculateDays([date],place);
   let dates:string[];
   if(view==='day'||view==='home'||view==='festivals')dates=[date];
   else if(view==='week')dates=weekDates(date);
   else if(calendar==='gregorian')dates=monthDates(date);
   else {
    const first=dateAt(day.month.start,place.timeZone);
    const last=dateAt(day.month.end,place.timeZone);
    dates=Array.from({length:plainDate(last).since(plainDate(first)).days+1},(_,i)=>addDays(first,i));
   }
   dates=dates.filter(d=>d>=MIN_DATE&&d<=MAX_DATE);
   let result=await calculateDays(dates,place);
   if(view==='month'&&calendar!=='gregorian')result=result.filter(d=>d.sunrise>=day.month.start&&d.sunrise<day.month.end);
   if(id===request.current){setDays(result);setSelected(day);}
  })().catch(e=>{if(id===request.current){setError(e.message);setDays([]);setSelected(null);}}).finally(()=>{if(id===request.current)setBusy(false);});
 },[date,place,view,calendar]);
 const civil=plainDate(date);
 useEffect(()=>{const title=view==='muhurtams'?'Muhurtams':view==='home'?'నేటి పంచాంగం':view==='festivals'?`${civil.year} సంవత్సర పండుగలు`:view==='month'?(calendar==='vedic'?'వైదిక పంచాంగం':calendar==='telugu'&&selected?lunarTitle(selected):`${gregorianMonths[civil.month-1]} ${civil.year}`):`${civil.day} ${gregorianMonths[civil.month-1]} ${civil.year}`;document.title=`${t(title)} · ${t("తెలుగు పంచాంగం")}`;},[view,date,calendar,selected,language]);
 const heading=view==='festivals'?`${civil.year} సంవత్సర పండుగలు`:view==='day'||view==='home'?`${n(civil.day)} ${gregorianMonths[civil.month-1]}`:view==='week'?`${shortDate(clampDate(weekDates(date)[0]),display)} – ${shortDate(clampDate(weekDates(date)[6]),display)}`:calendar!=='gregorian'&&selected?lunarTitle(selected):gregorianMonths[civil.month-1];
 const range=days.length?`${shortDate(days[0].date,display)} — ${shortDate(days[days.length-1].date,display)}`:'';
 function navigate(direction:number) {
  let next:string;
  if(view==='festivals')next=civil.add({years:direction}).toString();
  else if(view==='day'||view==='home')next=addDays(date,direction);
  else if(view==='week')next=addDays(date,direction*7);
  else if(calendar!=='gregorian'&&selected)next=direction<0?addDays(dateAt(selected.month.start,place.timeZone),-1):addDays(dateAt(selected.month.end,place.timeZone),1);
  else next=civil.add({months:direction}).toString();
  setDate(clampDate(next));
 }
 const canPrev=view==='festivals'?civil.year>2010:view==='month'&&calendar==='gregorian'?date.slice(0,7)>'2010-01':view==='month'&&calendar!=='gregorian'?!!selected&&dateAt(selected.month.start,place.timeZone)>MIN_DATE:view==='week'?weekDates(date)[0]>MIN_DATE:date>MIN_DATE;
 const canNext=view==='festivals'?civil.year<2110:view==='month'&&calendar==='gregorian'?date.slice(0,7)<'2110-12':view==='month'&&calendar!=='gregorian'?!!selected&&dateAt(selected.month.end,place.timeZone)<MAX_DATE:view==='week'?weekDates(date)[6]<MAX_DATE:date<MAX_DATE;
 const monthCells=useMemo(()=>days.length?[...Array.from({length:days[0].weekday},()=>null),...days]:[],[days]);
 const selectDate=(value:string)=>{try{validateDate(value);setDate(value);}catch{}};
 async function printCalendar(){if(busy||eventsBusy||printPreparing||printRangeBusy||(printScope==='range'&&rangePrint.error)||!printablePages.length)return;setDialog(null);await document.fonts.ready;await Promise.all([...document.querySelectorAll<HTMLImageElement>('.print-calendar img')].map(image=>image.decode().catch(()=>{})));await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));window.print();}
 function download() {
  if(!days.length||busy)return;
  const blob=new Blob([JSON.stringify({profile:'telugu-amanta-drik-lahiri-v1',place,days},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`panchangam-${date}-${view}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <><div className={`app-shell view-${view}`}><a href="#main-content" className="skip-link" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>{t("విషయానికి వెళ్ళండి")}</a>
  <aside className="sidebar">
   <a className="brand" href="#" onClick={e=>{e.preventDefault();setView('home');setDate(clampDate(today(place.timeZone)));}} aria-label={t("తెలుగు పంచాంగం హోమ్")}><span className="brand-symbol"><img src={import.meta.env.BASE_URL+"icon-192.png"} alt="" width="46" height="46"/></span><span>{t("తెలుగు పంచాంగం")}<small>{t("100 Years Panchangam")} · 2010–2110</small></span></a>
   <div className="sidebar-caption">{t("కాలంతో అనుబంధం")}</div>
   <nav className="view-nav" aria-label={t("పంచాంగం వీక్షణ")}>
    {([['home','హోమ్','Home',Home],['day','పంచాంగం','Daily',Sunrise],['month','నెల క్యాలెండర్','Monthly',CalendarDays],['week','వారం క్యాలెండర్','Weekly',CalendarRange],['festivals','పండుగలు','Festivals',Flag],['muhurtams','Muhurtams','Muhurtams',Clock3]] as const).map(([id,label,en,Icon])=><button key={id} aria-label={language==='te'?t(label==='Muhurtams'?'Muhurtams':`${label} ${en}`):t(label)} className={view===id?'active':''} onClick={()=>setView(id)} aria-current={view===id?'page':undefined}><Icon size={20}/><span>{t(label)}{language==='te'&&<small>{en}</small>}</span>{view===id&&<span className="nav-dot"/>}</button>)}
   </nav>
   <div className="sidebar-rule"/>
   <div className="sidebar-profile"><span className="eyebrow">{t("మన సంప్రదాయం · మన గణితం")}</span><p>{t("తెలుగు అమాంత పంచాంగం")}</p><span>{t("దృక్ గణితం · లాహిరి అయనాంశం")}</span><div className="range-chip">{t(n('2010 — 2110'))}</div></div>
   <div className="sidebar-bottom"><div className="small-sun"><Sun size={35}/></div><p>{t("ప్రతి రోజుకీ")}<br/>{t("ఒక ప్రత్యేకత.")}</p><button onClick={()=>setDialog('about')}><CircleHelp size={17}/>{t(" పంచాంగం గురించి")}</button></div>
  </aside>
  <main>
   <header className="topbar"><span className="topbar-label">{t("మీ రోజు, మన పంచాంగం.")}</span><div className="top-actions"><button className="location-control location-trigger" aria-label={t("ప్రదేశం ఎంచుకోండి")} onClick={()=>setDialog('location')}><MapPin size={16}/>{t(place.name)}<ChevronRight size={13}/></button><label className="language-control"><Globe2 size={16}/><select aria-label={t("భాష")} data-testid="language-picker" value={language} onChange={e=>{const next=languages.find(l=>l.id===e.target.value);if(next)setLanguage(next.id);}}>{languages.map(l=><option key={l.id} value={l.id} lang={l.id}>{l.name}{l.name!==l.english?` · ${l.english}`:''}</option>)}</select></label><button className="icon-button settings-button theme-button" aria-label={t(prefs.theme==='light'?'డార్క్ మోడ్':'లైట్ మోడ్')} onClick={()=>setPrefs(p=>({...p,theme:p.theme==='light'?'dark':'light'}))}>{prefs.theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button><button className="icon-button settings-button" aria-label={t("సెట్టింగులు")} onClick={()=>setDialog('settings')}><Settings2 size={19}/></button></div></header>
   <div className="main-content" id="main-content" tabIndex={-1}>
    {view==='muhurtams'?<Muhurtams place={place} display={display} open={d=>{setDate(d);setView('day');}}/>:<>
    <div className="page-intro"><div><div className="eyebrow green">{t("తెలుగు పంచాంగం / ")}{t(view==='home'?'హోమ్':view==='festivals'?'పండుగలు':view==='month'?'క్యాలెండర్':view==='week'?'వారం క్యాలెండర్':'రోజువారీ')}</div><h1>{t(view==='festivals'?`${civil.year} సంవత్సర పండుగలు`:view==='month'?(calendar==='gregorian'?`${gregorianMonths[civil.month-1]} ${civil.year}`:calendar==='telugu'&&selected?`${lunarTitle(selected)} · ${samvatsaras[selected.samvatsara]}`:'వైదిక పంచాంగం'):view==='week'?'వారం క్యాలెండర్':`${weekdays[civil.dayOfWeek%7]}, ${civil.day} ${gregorianMonths[civil.month-1]} ${civil.year}`)}</h1><p>{t("తిథి నుంచి నక్షత్రం వరకు, మీ ప్రదేశానికి అనుగుణంగా.")}</p></div><div className="page-actions">{view==='month'&&<button className="print-button" aria-label={t("క్యాలెండర్ ప్రింట్ చేయండి")} title="Print / Save as PDF" onClick={openPrint} disabled={busy||eventsBusy||!days.length}><Printer size={17}/><span>{t("ప్రింట్ / PDF")}</span></button>}<button className="export-button" aria-label={t("డౌన్‌లోడ్")} onClick={download} disabled={busy||!days.length}><ArrowDownToLine size={16}/><span>{t("డౌన్‌లోడ్")}</span></button></div></div>
    {view==='home'&&selected&&<HomeHero day={selected} place={place} display={display} openDaily={()=>setView('day')} openCalendar={()=>setView('month')}/>}
    <section className="year-banner" aria-label={t("తెలుగు సంవత్సరం")}><div className="banner-ornament" aria-hidden="true"><Sun/></div><div className="banner-year"><span className="eyebrow">{t("సూర్యోదయం వద్ద పంచాంగం")}</span><h2>{t(selected?samvatsaras[selected.samvatsara]:'…')} <span>{t("నామ సంవత్సరం")}</span></h2><p>{t(selected?`${lunarTitle(selected)} · ${selected.angas.tithi[0].index<15?'శుక్ల పక్షం':'బహుళ పక్షం'}`:'పంచాంగం గణిస్తున్నాము…')}</p>{selected?.monthTransition&&<div className="banner-transition">{t(fmt(selected.monthTransition.at))}{t(" నుంచి ")}{t(selected.monthTransition.month.adhika?'అధిక ':'')}{t(months[selected.monthTransition.month.index])}{t(selected.monthTransition.lunarYear!==selected.lunarYear?` · ${samvatsaras[selected.monthTransition.samvatsara]} · శకం ${n(selected.monthTransition.saka)}`:'')}</div>}</div><div className="banner-stat"><span>{t("శాలివాహన శకం")}</span><strong>{t(selected?n(selected.saka):'—')}</strong><small>{t("చాంద్రమాన సంవత్సరం")}</small></div><div className="banner-stat desktop-stat"><span>{t("గణన పద్ధతి")}</span><strong className="method">{t("దృక్ సిద్ధాంతం")}</strong><small>{t("లాహిరి / చిత్రపక్ష అయనాంశం")}</small></div></section>
    {view==='month'&&<div className="calendar-system-switch" role="tablist" aria-label={t("క్యాలెండర్ వ్యవస్థ")}>{([['gregorian','Gregorian','గ్రెగోరియన్ తేదీలు'],['telugu','తెలుగు','అమాంత మాసాలు · శకం'],['vedic','వైదిక','సంకల్పం · ఘడియలు']] as const).map(([mode,label,detail])=><button key={mode} role="tab" aria-selected={calendar===mode} className={`calendar-tab-${mode}${calendar===mode?' active':''}`} onClick={()=>setPrefs(p=>({...p,calendar:mode}))}><span>{t(label)}</span><small>{t(detail)}</small></button>)}</div>}
    {view==='month'&&calendar==='vedic'&&selected&&<div className="vedic-mode-banner"><BookOpen size={19}/><span>{t("శ్వేతవరాహ కల్పం · వైవస్వత మన్వంతరం · కలియుగం · కలి సంవత్సరం ")}{t(selected.lunarYear+3101)}</span></div>}
    <div className="calendar-toolbar"><div className="calendar-heading"><h2>{t(heading)} <span>{t(view==='month'&&calendar==='telugu'&&selected?`${n(selected.saka)} శకం`:view==='month'&&calendar==='vedic'&&selected?`${n(selected.lunarYear+3101)} కలి`:view!=='week'?n(civil.year):'')}</span></h2>{view==='month'&&calendar!=='gregorian'&&<small>{t(range)}</small>}</div><div className="calendar-controls">{view==='month'&&<div className="month-jump" role="group" aria-label={t("నెల, సంవత్సరం ఎంచుకోండి")}><label>{t("సంవత్సరం")}<select aria-label={t("క్యాలెండర్ సంవత్సరం")} value={civil.year} onChange={e=>setDate(`${e.target.value}-${String(civil.month).padStart(2,'0')}-01`)}>{Array.from({length:101},(_,i)=><option key={i} value={2010+i}>{t(2010+i)}</option>)}</select></label><label>{t(calendar==='gregorian'?'నెల':'గ్రెగోరియన్ నెల')}<select aria-label={t("క్యాలెండర్ నెల")} value={civil.month} onChange={e=>setDate(`${civil.year}-${e.target.value.padStart(2,'0')}-01`)}>{gregorianMonths.map((month,i)=><option key={month} value={i+1}>{t(month)}</option>)}</select></label>{calendar!=='gregorian'&&<small>{t("ఎంచుకున్న నెల మొదటి తేదీకి చెందిన ")}{t(calendar==='telugu'?'తెలుగు':'వైదిక')}{t(" క్యాలెండర్.")}</small>}</div>}{view==='festivals' &&<select className="calendar-mode" aria-label={t("సంవత్సరం ఎంచుకోండి")} value={civil.year} onChange={e=>setDate(clampDate(civil.with({year:Number(e.target.value)}).toString()))}>{Array.from({length:101},(_,i)=><option key={i} value={2010+i}>{t(2010+i)}</option>)}</select>}<div className="arrow-controls"><button className="icon-button" aria-label={t("మునుపటి కాలం")} disabled={busy||!canPrev} onClick={()=>navigate(-1)}><ChevronLeft size={18}/></button><button className="today-button" onClick={()=>setDate(clampDate(today(place.timeZone)))}>{t("ఈ రోజు")}</button><button className="icon-button" aria-label={t("తరువాతి కాలం")} disabled={busy||!canNext} onClick={()=>navigate(1)}><ChevronRight size={18}/></button></div><input aria-label={t("తేదీ ఎంచుకోండి")} className="date-picker" type="date" min={MIN_DATE} max={MAX_DATE} value={date} onChange={e=>selectDate(e.target.value)}/>{view==='month'&&<div className="segmented calendar-layout-control"><button className={calendarLayout==='rows'?'active':''} onClick={()=>setCalendarLayout('rows')} aria-label={t("వారాల వరుసలు")}>{t("వరుసలు")}</button><button className={calendarLayout==='grid'?'active':''} onClick={()=>setCalendarLayout('grid')} aria-label={t("సాధారణ క్యాలెండర్ గ్రిడ్")}>{t("గ్రిడ్")}</button></div>}</div></div>
    {view==='month'&&calendar==='gregorian'&&!busy&&!error&&<section className="lunar-month-ranges" aria-label={t("ఈ నెలలో తెలుగు మాసాలు")}><div className="lunar-ranges-heading"><Moon size={16}/><h3>{t("ఈ నెలలో తెలుగు మాసాలు")}</h3><small>{t("అమావాస్యాంత మాస సరిహద్దులు · స్థానిక సమయం")}</small></div><div className="lunar-range-grid">{[...new Map(days.flatMap(day=>[[day.monthAtMidnight.start,day.monthAtMidnight] as const,[day.month.start,day.month] as const,...(day.monthTransition?[[day.monthTransition.month.start,day.monthTransition.month] as const]:[])
])).values()].filter(month=>month.start<startOfLocalDay(addDays(days[days.length-1].date,1),place.timeZone)&&month.end>startOfLocalDay(days[0].date,place.timeZone)).map(month=><div className="lunar-range" key={month.start}><strong>{t(month.adhika?'అధిక ':'')}{t(months[month.index])}</strong><div><span>{t("ప్రారంభం")}</span><p>{t(shortDate(dateAt(month.start,place.timeZone),display))} <small>{t(fmt(month.start,dateAt(month.start,place.timeZone)))}</small></p></div><div><span>{t("ముగింపు")}</span><p>{t(shortDate(dateAt(month.end,place.timeZone),display))} <small>{t(fmt(month.end,dateAt(month.end,place.timeZone)))}</small></p></div></div>)}</div></section>}
    {error?<div className="error-card" role="alert"><CircleHelp/><h2>{t("గణన అందుబాటులో లేదు")}</h2><p>{t(error)}</p><button onClick={()=>location.reload()}>{t("మళ్లీ ప్రయత్నించండి")}</button></div>:<div className={`view-content ${busy?'is-loading':''}`} aria-busy={busy}>
     {busy&&<div className="loading-bar" role="status">{t("పంచాంగం గణిస్తున్నాము…")}</div>}
     {view==='month'&&<div className="month-layout"><MonthCalendar days={days} date={date} place={place} display={display} layout={calendarLayout} mode={calendar} events={events} select={d=>{setDate(d);setView('day');}}/><aside className="selected-panel"><CalendarHighlights days={days} events={events.filter(e=>e.category==='festival'&&e.date>=(days[0]?.date??date)&&e.date<=(days.at(-1)?.date??date))} busy={eventsBusy} display={display} open={d=>{setDate(d);setView('day');}}/>{eventsError&&<p className="notice" role="alert">{t("పండుగలు: ")}{t(eventsError)}</p>}{selected&&<DaySummary day={selected} place={place} display={display} onOpen={()=>setView('day')}/>}</aside></div>}
     {view==='month'&&calendar==='vedic'&&selected&&<VedicPanel day={selected} place={place} display={display}/>}
     {view==='week'&&<div className="week-list">{days.map(day=><button key={day.date} className={`week-day ${day.date===date?'selected':''}`} onClick={()=>{setDate(day.date);setView('day');}}><div className="week-date"><span>{t(weekdays[day.weekday])}</span><strong>{t(n(plainDate(day.date).day))}</strong><small>{t(gregorianMonths[plainDate(day.date).month-1])}</small></div><div className="week-angas">{(Object.keys(angaLabels) as AngaKind[]).map(kind=><div key={kind}><span>{t(angaLabels[kind][0])}</span><strong>{t(angaName(kind,day.angas[kind][0].index))}</strong><small>{t(fmt(day.angas[kind][0].end,day.date))}{t(" వరకు")}</small></div>)}<div className="week-varjyam"><span>{t("వర్జ్యం")}</span>{day.varjyam.length?day.varjyam.map(period=><small key={period.start}>{t(fmt(period.start,day.date))} – {t(fmt(period.end,day.date))}</small>):<small>{t("ఈ సూర్యోదయ దినంలో లేదు")}</small>}</div></div><ArrowRight size={18}/></button>)}</div>}
     {(view==='day'||view==='home')&&selected&&<div className="daily-layout"><div className="daily-main"><div className="section-title"><h2>{t("పంచాంగం · ఐదు అంగాలు")}</h2><span>{t("సూర్యోదయం నుంచి మరుసటి సూర్యోదయం వరకు")}</span></div>{selected.monthTransition&&<div className="notice month-transition-note"><strong>{t("రోజులో మాస మార్పు")}</strong><p>{t(fmt(selected.monthTransition.at))}{t(" నుంచి ")}{t(selected.monthTransition.month.adhika?'అధిక ':'')}{t(months[selected.monthTransition.month.index])}. {t(selected.monthTransition.lunarYear!==selected.lunarYear?`${samvatsaras[selected.monthTransition.samvatsara]} నామ సంవత్సరం · శాలివాహన శకం ${n(selected.monthTransition.saka)} ప్రారంభం.`:'')}</p></div>}<div className="anga-grid"><div className="anga-card vara-card"><span className="anga-symbol" aria-hidden="true"><CalendarDays size={22}/></span><span className="eyebrow">VĀRA</span><h3>{t("వారం")}</h3><strong>{t(weekdays[selected.weekday])}</strong><p>{t(fmt(selected.sunrise))} — {t(fmt(selected.nextSunrise))}</p></div>{(Object.keys(angaLabels) as AngaKind[]).map(kind=><div className="anga-card" key={kind}><span className="anga-symbol" aria-hidden="true">{kind==='tithi'?<Moon size={22}/>:kind==='nakshatra'?<Star size={22}/>:kind==='yoga'?<Orbit size={22}/>:<Layers size={22}/>}</span><span className="eyebrow">{t(angaLabels[kind][1])}</span><h3>{t(angaLabels[kind][0])}</h3>{selected.angas[kind].map((period,i)=><div className="anga-transition" key={period.start}><strong>{t(angaName(kind,period.index))}</strong>{kind==='nakshatra'&&i===0&&<small className="nakshatra-pada">{t("పాదం ")}{t(selected.nakshatraPada)}</small>}<p>{t(i===0?'సూర్యోదయం నుంచి':`${fmt(period.start)} నుంచి`)}<br/><b>{t(fmt(period.end))}</b>{t(" వరకు")}</p></div>)}</div>)}</div><section className="timing-card"><div className="section-title"><h2>{t("రోజులో ముఖ్య సమయాలు")}</h2><Clock3 size={18}/></div><div className="period-grid"><Period label="రాహుకాలం" period={selected.rahu} fmt={fmt}/><Period label="యమగండం" period={selected.yamaganda} fmt={fmt}/><Period label="గుళిక కాలం" period={selected.gulika} fmt={fmt}/>{selected.varjyam.map((period,i)=><Period key={period.start} label={selected.varjyam.length>1?`వర్జ్యం ${i+1}`:'వర్జ్యం'} period={period} fmt={fmt}/>)}{selected.varjyam.length===0&&<div className="period"><span>{t("వర్జ్యం")}</span><strong>{t("ఈ సూర్యోదయ దినంలో లేదు")}</strong></div>}</div></section><section className="method-note"><Leaf size={20}/><div><h3>{t("మీ ప్రదేశానికి ప్రత్యేకంగా")}</h3><p>{t("ఈ సమయాలు ")}{t(place.name)}{t(" ప్రదేశానికి గణించబడ్డాయి. సూర్యోదయ సమయంలో ఉన్న అంగంతో రోజు ప్రారంభమవుతుంది. మాసం లేదా సంవత్సరం రోజులో మారితే ఆ సమయం ప్రత్యేకంగా చూపిస్తాము. అంగం ముగింపు మరుసటి తేదీన ఉంటే ఆ తేదీని కూడా చూపిస్తాము.")}</p></div></section>{selected.month.omittedMonth!==null&&<p className="notice">{t("ఈ చాంద్రమాసంలో రెండు సౌర సంక్రాంతులు ఉన్నాయి; క్షయ మాసం: ")}{t(months[selected.month.omittedMonth])}.</p>}</div><aside><DaySummary day={selected} place={place} display={display}/></aside></div>}
     {(view==='day'||view==='home')&&selected&&<><TimingSections day={selected} place={place} display={display}/>{view==='day'&&<><CalculationPanel day={selected} place={place} display={display}/><ChoghadiyaPanel day={selected} place={place} display={display}/><VedicPanel day={selected} place={place} display={display}/></>}{view==='home'&&<section className="home-detail-cta"><h2>{t("రోజుకు పూర్తి కాలక్రమం")}</h2><p>{t("వైదిక నిర్మాణం, సంకల్ప సారాంశం, ఘడియలు, చౌఘడియా వివరాలతో.")}</p><button className="outline-button" onClick={()=>setView('day')}>{t("రోజువారీ వివరాలు ")}<ArrowRight size={17}/></button></section>}</>}
     {(view==='festivals'||view==='day')&&<EclipsePanel year={civil.year} place={place} display={display} date={view==='day'?date:undefined}/>}
     {view==='festivals'&&<>{eventsError&&<p className="notice" role="alert">{t(eventsError)}</p>}<FestivalView year={civil.year} events={events.filter(e=>e.date.startsWith(String(civil.year)))} busy={eventsBusy} place={place} display={display} tradition={prefs.tradition} setTradition={tradition=>setPrefs(p=>({...p,tradition}))} open={d=>{setDate(d);setView('day');}}/></>}
    </div>}
    </>}
    <div className="site-footer-links"><div><span className="brand-footer"><img src={import.meta.env.BASE_URL+"icon-192.png"} alt="" width="28" height="28"/>{t(" తెలుగు పంచాంగం")}</span><p>{t("దృక్ గణితం · లాహిరి · తెలుగు అమాంత")}</p><small>{t(place.name)} · 2010–2110</small></div><div><h3>{t("త్వరిత లింకులు")}</h3>{([['home','హోమ్'],['day','పంచాంగం'],['month','క్యాలెండర్'],['week','వారం క్యాలెండర్'],['festivals','పండుగలు'],['muhurtams','Muhurtams']] as const).map(([v,label])=><button key={v} onClick={()=>setView(v)}>{t(label)}</button>)}</div><div><h3>{t("క్యాలెండర్")}</h3>{[0,1,2].map(offset=>{const d=clampDate(civil.add({months:offset}).toString());return <button key={offset} onClick={()=>{setDate(d);setView('month');}}>{t(gregorianMonths[plainDate(d).month-1])} {t(plainDate(d).year)}</button>;})}</div><div><h3>{t("మన పంచాంగం")}</h3><button onClick={()=>{setView('day');setTimeout(()=>document.querySelector('.vedic-panel')?.scrollIntoView({behavior:'smooth'}),100);}}>{t("వైదిక కాల నిర్మాణం")}</button><button onClick={()=>setDialog('settings')}>{t("ప్రదర్శన సెట్టింగులు")}</button><button onClick={()=>setDialog('about')}>{t("గణన పద్ధతి · AGPL")}</button></div></div>
    <div className="bottom-note"><span><Globe2 size={14}/>{t(place.english)} · {t(place.timeZone)}</span><span className={offlineReady?'ready-status':''}><i/>{t(offlineReady?'ఆఫ్‌లైన్ వినియోగానికి సిద్ధం':online?'స్థానికంగా గణించబడుతుంది':'ఆఫ్‌లైన్')}</span></div>
    <footer><span>{t("సంప్రదాయానికి సాంకేతికత తోడు.")}</span><span className="creator-credit">{t("Credits")}: <strong>Appaji Ambarisha Darbha · Rajesh Yukta</strong></span><button onClick={()=>setDialog('about')}>{t("గణన వివరాలు · AGPL")}</button></footer>
    {update&&<div className="update-toast">{t("కొత్త సంస్కరణ సిద్ధంగా ఉంది. ")}<button onClick={()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});update.waiting?.postMessage({type:'SKIP_WAITING'});}}>{t("అప్‌డేట్ చేయండి")}</button></div>}
   </div>
  </main>
  {dialog&&<Modal title={t(dialog==='print'?'ముద్రణ సెట్టింగులు':dialog==='settings'?'సెట్టింగులు':dialog==='location'?'ప్రదేశం ఎంచుకోండి':'పంచాంగం గురించి')} close={()=>setDialog(null)}>{dialog==='print'?<PrintSettings settings={printSettings} change={setPrintSettings} scale={printScale} preparing={printPreparing||printRangeBusy||!!(printScope==='range'&&rangePrint.error)} print={()=>void printCalendar()} scope={printScope} changeScope={scope=>{setPrintPreparing(true);setPrintScope(scope);}} range={printRange} changeRange={range=>{setPrintPreparing(true);setPrintRange(range);}} pageCount={printablePages.length} progress={printRangeBusy?`${t('క్యాలెండర్లు సిద్ధం చేస్తున్నాము…')} ${rangePrint.done}/${rangePrint.total}`:''} error={printScope==='range'?rangePrint.error:''}/>:dialog==='location'?<LocationPicker current={place} choose={p=>{setPrefs(old=>({...old,place:{...p,sunriseConvention:old.place.sunriseConvention}}));setDialog(null);}} custom={()=>setDialog('settings')}/>:dialog==='settings'?<Settings prefs={prefs} save={value=>{setPrefs(value);setDialog(null);}}/>:<About place={place} display={display}/>}</Modal>}
 </div>{view==='month'&&!busy&&printablePages.map((page,i)=><PrintCalendar key={`${printScope}-${page.days[0].date}`} days={page.days} selected={page.selected} place={place} display={display} mode={calendar} events={printScope==='range'?rangePrint.events:events} settings={printSettings} scale={printScale} range={printScope==='range'?printRange:undefined} pageNumber={i+1} pageCount={printablePages.length}/>)}</>;
}
function MonthCalendar({days,date,place,display,layout,mode,events,select}:{days:PanchangDay[];date:string;place:Place;display:DisplaySettings;layout:'rows'|'grid';mode:CalendarMode;events:Festival[];select:(date:string)=>void}) {
 const cells:(PanchangDay|null)[]=days.length?[...Array.from({length:days[0].weekday},()=>null),...days]:[];
 const count=Math.ceil(cells.length/7);while(cells.length<count*7)cells.push(null);
 const important=importantDays(days);
 function cell(day:PanchangDay|null,key:number|string) {
  if(!day)return <div key={key} className="empty-cell"/>;
  const marks=important.filter(e=>e.date===day.date),festivals=events.filter(e=>e.date===day.date&&e.category==='festival');
  const ct=(jd:number)=>compactTime(jd,place.timeZone,display,day.date);
  const description=`${day.date}, ${angaName('tithi',day.angas.tithi[0].index)} ${ct(day.angas.tithi[0].end)}, ${angaName('nakshatra',day.angas.nakshatra[0].index)} ${ct(day.angas.nakshatra[0].end)}, వర్జ్యం ${day.varjyam.map(p=>`${ct(p.start)}–${ct(p.end)}`).join(', ')||'లేదు'}`;
  return <button key={day.date} data-date={day.date} className={`day-cell ${day.date===date?'selected':''} ${day.date===today(place.timeZone)?'is-today':''} ${day.weekday===0?'sunday':''} ${marks.some(e=>e.name==='ఏకాదశి')?'ekadashi-day':''}`} onClick={()=>select(day.date)} aria-label={t(description)} aria-pressed={day.date===date}><span className="cell-day">{t(mode==='gregorian'?plainDate(day.date).day:day.angas.tithi[0].index%15+1)}{day.date===today(place.timeZone)&&<span className="today-dot"/>}{marks.some(e=>e.name==='పౌర్ణమి'||e.name==='అమావాస్య')&&<MoonMarker newMoon={marks.some(e=>e.name==='అమావాస్య')}/>}</span>{mode!=='gregorian'&&<span className="cell-civil-date">{t(plainDate(day.date).day)} {t(gregorianMonths[plainDate(day.date).month-1])}</span>}<DailyDetails day={day} place={place} display={display}/>{mode==='vedic'&&<span className="cell-pada">{t("నక్షత్ర పాదం ")}{t(day.nakshatraPada)}</span>}{marks.filter(e=>e.name!=='ఏకాదశి').map(mark=><span className="moon-marker" key={mark.name}>{t(mark.name)}{t(mark.skipped?' (క్షయ)':'')}</span>)}{festivals.map(e=><span key={e.id} className="cell-festival">{t(e.name)}</span>)}</button>;
 }
 return <><section className={`month-card calendar-${layout}`} aria-label={t("నెల క్యాలెండర్")}>{layout==='grid'?<><div className="weekday-row">{weekdayShort.map((w,i)=><div key={w} className={i===0?'sunday':''}>{t(w)}</div>)}</div><div className="month-grid">{t(cells.map((d,i)=>cell(d,i)))}</div></>:<div className="calendar-scroll" tabIndex={0} aria-label={t("క్యాలెండర్ వరుసలు; చిన్న తెరపై అడ్డంగా స్క్రోల్ చేయండి")}><div className={`weekday-rows weeks-${count}`}>{weekdayShort.map((w,i)=><div className="weekday-calendar-row" key={w}><div className={`weekday-row-label ${i===0?'sunday':''}`}>{t(w)}</div>{t(Array.from({length:count},(_,week)=>cell(cells[week*7+i],`${i}-${week}`)))}</div>)}</div></div>}<div className="calendar-legend"><span><i className="legend-dot"/>{t("ఈ రోజు")}</span><span className="ekadashi-legend">{t("ఏకాదశి")}</span><span><MoonMarker/>{t(" పౌర్ణమి")}</span><span><MoonMarker newMoon/>{t(" అమావాస్య")}</span><span><Flag size={12}/>{t(" పండుగ")}</span><span>{t("a = ఉదయం · p = మధ్యాహ్నం/రాత్రి · +1 = మరుసటి తేదీ · −1 = మునుపటి తేదీ")}</span></div></section></>;
}
function LocationPicker({current,choose,custom}:{current:Place;choose:(p:Place)=>void;custom:()=>void}) {
 const [query,setQuery]=useState(''),[error,setError]=useState(''),[locating,setLocating]=useState(false);
 const filtered=places.filter(p=>`${t(p.name)} ${p.name} ${p.english}`.toLocaleLowerCase().includes(query.trim().toLowerCase()));
 function locate() {
  if(!navigator.geolocation){setError('ఈ పరికరంలో ప్రదేశ గుర్తింపు అందుబాటులో లేదు.');return;}
  setLocating(true);setError('');navigator.geolocation.getCurrentPosition(position=>{setLocating(false);choose({id:'custom',name:'నా ప్రదేశం',english:'Current location',latitude:position.coords.latitude,longitude:position.coords.longitude,altitude:0,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone});},()=>{setLocating(false);setError('ప్రదేశాన్ని గుర్తించలేకపోయాము. నగరం ఎంచుకోండి లేదా అక్షాంశం ఇవ్వండి.');},{timeout:10000,maximumAge:300000});
 }
 return <div className="location-picker"><label className="search-control"><Search size={18}/><input autoFocus aria-label={t("ప్రదేశం వెతకండి")} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("నగరం పేరు / Search city")}/></label><button className="outline-button locate-button" onClick={locate} disabled={locating}><Navigation size={16}/>{t(locating?'ప్రదేశం గుర్తిస్తున్నాము…':'నా ప్రస్తుత ప్రదేశం')}</button><small className="card-footnote">{t("ప్రస్తుత ప్రదేశానికి పరికరం కాలమండలం వర్తిస్తుంది; సెట్టింగుల్లో సవరించవచ్చు.")}</small><h3>{t("నగరాలు")}</h3><div className="city-grid">{filtered.map(p=><button key={p.id} className={current.id===p.id?'chosen':''} onClick={()=>choose(p)}><MapPin size={15}/><span>{t(p.name)}<small>{t(p.english)}</small></span>{current.id===p.id&&<Check size={15}/>}</button>)}</div>{!filtered.length&&<p className="card-footnote">{t("ఈ జాబితాలో నగరం లేదు. సొంత అక్షాంశం, రేఖాంశం ఇవ్వవచ్చు.")}</p>}<button className="location-custom" onClick={custom}><Globe2 size={16}/>{t(" అక్షాంశం, రేఖాంశం ద్వారా ప్రదేశం జోడించండి ")}<ArrowRight size={15}/></button>{error&&<p className="error-text" role="alert">{t(error)}</p>}</div>;
}
function DailyDetails({day,place,display}:{day:PanchangDay;place:Place;display:DisplaySettings}) {
 const ct=(jd:number)=>compactTime(jd,place.timeZone,display,day.date);
 return <><span className="cell-details"><span className="cell-detail-row"><span className="cell-tithi">{t(angaName('tithi',day.angas.tithi[0].index))}</span><span className="compact-time tithi-end">{t(ct(day.angas.tithi[0].end))}</span></span><span className="cell-detail-row"><span className="cell-star">{t(angaName('nakshatra',day.angas.nakshatra[0].index))}</span><span className="compact-time nakshatra-end">{t(ct(day.angas.nakshatra[0].end))}</span></span><span className="cell-detail-row cell-varjyam"><span className="cell-detail-label">{t("వర్జ్యం")}</span>{day.varjyam.length?day.varjyam.map(period=><span className="compact-range" key={period.start}><span className="compact-time">{t(ct(period.start))}</span><span className="range-separator">–</span><span className="compact-time">{t(ct(period.end))}</span></span>):<span className="no-varjyam">{t("లేదు")}</span>}</span></span></>;
}
function VarjyamSummary({day,place,display}:{day:PanchangDay;place:Place;display:DisplaySettings}) {
 const fmt=(jd:number)=>time(jd,place.timeZone,display,day.date);
 return <><div className="varjyam-summary"><span>{t("వర్జ్యం")}</span>{day.varjyam.length?day.varjyam.map(period=><strong key={period.start}>{t(fmt(period.start))} – {t(fmt(period.end))}</strong>):<small>{t("ఈ సూర్యోదయ దినంలో లేదు")}</small>}</div></>;
}
function Period({label,period,fmt}:{label:string;period:TimePeriod;fmt:(jd:number)=>string}) {return <><div className="period"><span>{t(label)}</span><strong>{t(fmt(period.start))} – {t(fmt(period.end))}</strong></div></>;}
function DaySummary({day,place,display,onOpen}:{day:PanchangDay;place:Place;display:DisplaySettings;onOpen?:()=>void}) {
 const fmt=(jd:number|null)=>time(jd,place.timeZone,display,day.date);
 const n=(v:string|number)=>numbers(v,display);
 return <><div className="summary-card"><div className="summary-head"><span className="eyebrow">{t("ఎంచుకున్న రోజు")}</span><div className="summary-date"><strong>{t(n(plainDate(day.date).day))}</strong><div><h3>{t(weekdays[day.weekday])}</h3><span>{t(gregorianMonths[plainDate(day.date).month-1])} {t(n(plainDate(day.date).year))}</span></div><Sun size={30}/></div><p>{t(lunarTitle(day))} · {t(angaName('tithi',day.angas.tithi[0].index))}</p></div><div className="summary-body"><div className="sun-times"><div><Sunrise size={22}/><span>{t("సూర్యోదయం")}</span><strong>{t(fmt(day.sunrise))}</strong></div><div><Sunset size={22}/><span>{t("సూర్యాస్తమయం")}</span><strong>{t(fmt(day.sunset))}</strong></div></div><div className="summary-angas"><div><span>{t("వారం")}</span><strong>{t(weekdays[day.weekday])}</strong></div>{(Object.keys(angaLabels) as AngaKind[]).map(kind=><div key={kind}><span>{t(angaLabels[kind][0])}</span><div><strong>{t(angaName(kind,day.angas[kind][0].index))}</strong><small>{t(fmt(day.angas[kind][0].end))}{t(" వరకు")}</small></div></div>)}</div><div className="summary-rahu"><Clock3 size={16}/><div><span>{t("రాహుకాలం")}</span><strong>{t(fmt(day.rahu.start))} – {t(fmt(day.rahu.end))}</strong></div></div><VarjyamSummary day={day} place={place} display={display}/>{!onOpen&&<div className="moon-times"><div><span>{t("చంద్రోదయం")}</span><strong>{t(fmt(day.moonrise))}</strong></div><div><span>{t("చంద్రాస్తమయం")}</span><strong>{t(fmt(day.moonset))}</strong></div><small>{t("— : ఈ పౌర తేదీలో సంఘటన లేదు")}</small></div>}{onOpen&&<button className="detail-button" onClick={onOpen}>{t("పూర్తి పంచాంగం ")}<ArrowRight size={16}/></button>}</div></div></>;
}
function Modal({title,close,children}:{title:string;close:()=>void;children:React.ReactNode}) {
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current!;d.showModal();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();close();}};d.addEventListener('keydown',key);return()=>{d.removeEventListener('keydown',key);d.close();};},[close]);
 return <dialog ref={ref} className="modal" onClick={e=>{if(e.target===e.currentTarget)close();}}><div className="modal-header"><h2>{t(title)}</h2><button className="icon-button" onClick={close} aria-label={t("మూసివేయండి")}><X size={21}/></button></div>{t(children)}</dialog>;
}
function Settings({prefs,save}:{prefs:Preferences;save:(p:Preferences)=>void}) {
 const [draft,setDraft]=useState(prefs);
 const [custom,setCustom]=useState(prefs.place.id==='custom');
 const [error,setError]=useState('');
 const updatePlace=(key:keyof Place,value:string|number)=>setDraft(p=>({...p,place:{...p.place,id:'custom',[key]:value}}));
 return <form className="settings-form" onSubmit={e=>{e.preventDefault();try{if(custom){if(!draft.place.name.trim())throw new Error('ప్రదేశం పేరు ఇవ్వండి.');if(!Number.isFinite(draft.place.latitude)||Math.abs(draft.place.latitude)>90||!Number.isFinite(draft.place.longitude)||Math.abs(draft.place.longitude)>180)throw new Error('సరైన అక్షాంశం, రేఖాంశం ఇవ్వండి.');new Intl.DateTimeFormat('en',{timeZone:draft.place.timeZone});}save(custom?{...draft,place:{...draft.place,id:'custom',name:draft.place.name.trim(),english:draft.place.name.trim(),altitude:0}}:draft);}catch{setError('ప్రదేశం వివరాలు, IANA టైమ్ జోన్ సరిచూడండి.');}}}>
  <p>{t("మీ భాష, మీ ప్రదేశం, మీ పంచాంగం.")}</p><small className="card-footnote">{t("అనువాదాలకు మాతృభాషా నిపుణుల సమీక్ష ఇంకా అవసరం.")}</small><div className="theme-setting"><span>{t("రంగుల ప్రదర్శన")}</span><div className="theme-options"><button type="button" className={draft.theme==='light'?'chosen':''} onClick={()=>setDraft(p=>({...p,theme:'light'}))}><Sun size={16}/> {t("లైట్ మోడ్")}</button><button type="button" className={draft.theme==='dark'?'chosen':''} onClick={()=>setDraft(p=>({...p,theme:'dark'}))}><Moon size={16}/> {t("డార్క్ మోడ్")}</button></div></div><div className="digit-setting-preview"><span>{t("అంకెల ప్రదర్శన")}</span><strong>2026</strong><small>{t("అన్ని వీక్షణల్లో సాధారణ అంకెలు మాత్రమే (0–9)")}</small></div><label className="check-setting"><span>{t("24 గంటల సమయం")}<small>13:30 / 01:30 pm</small></span><input type="checkbox" checked={draft.display.hour24} onChange={e=>setDraft(p=>({...p,display:{...p.display,hour24:e.target.checked}}))}/></label><label className="check-setting"><span>{t("Show seconds")}<small>{t("Rounded to nearest minute")}</small></span><input type="checkbox" checked={draft.display.seconds===true} onChange={e=>setDraft(p=>({...p,display:{...p.display,seconds:e.target.checked}}))}/></label><label className="calculation-setting"><span>{t("Sunrise convention")}</span><select data-testid="sunrise-convention" value={draft.place.sunriseConvention??'apparent'} onChange={e=>setDraft(p=>({...p,place:{...p.place,sunriseConvention:e.target.value==='hindu'?'hindu':'apparent'}}))}><option value="apparent">{t("Upper limb · refraction")}</option><option value="hindu">{t("Sun centre · no refraction")}</option></select><small>{t("Changes sunrise-based periods and observances.")}</small></label><label className="check-setting"><span>{t("సొంత ప్రదేశం")}<small>{t("అక్షాంశం, రేఖాంశం ఆధారంగా")}</small></span><input type="checkbox" checked={custom} onChange={e=>{setCustom(e.target.checked);if(!e.target.checked)setDraft(p=>({...p,place:{...places[0],sunriseConvention:p.place.sunriseConvention}}));}}/></label>
  {custom&&<fieldset className="custom-location"><legend>{t("ప్రదేశం వివరాలు")}</legend><label>{t("పేరు")}<input required value={draft.place.name} onChange={e=>updatePlace('name',e.target.value)}/></label><div className="coordinate-row"><label>{t("అక్షాంశం (latitude)")}<input type="number" min="-90" max="90" step="any" required value={draft.place.latitude} onChange={e=>updatePlace('latitude',Number(e.target.value))}/></label><label>{t("రేఖాంశం (longitude)")}<input type="number" min="-180" max="180" step="any" required value={draft.place.longitude} onChange={e=>updatePlace('longitude',Number(e.target.value))}/></label></div><label>IANA time zone<input required value={draft.place.timeZone} placeholder="Asia/Kolkata" onChange={e=>updatePlace('timeZone',e.target.value)}/></label><small>{t("ఉదా: Asia/Kolkata, America/New_York. సముద్రమట్టం ఆధారంగా గణన.")}</small></fieldset>}
  {error&&<p role="alert" className="error-text">{t(error)}</p>}<button type="submit" className="primary-button"><Check size={17}/>{t(" సేవ్ చేయండి")}</button>
 </form>;
}
function About({place,display}:{place:Place;display:DisplaySettings}) {return <><div className="about-content"><p className="about-creator-credit">{t("Credits")}<br/><strong>Appaji Ambarisha Darbha · Rajesh Yukta</strong></p><span className="profile-badge"><Leaf size={15}/>{t(" తెలుగు అమాంత · దృక్ · లాహిరి")}</span><p>{t("Swiss Ephemeris 2.10.03 ఆధారంగా సూర్యచంద్ర స్థానాలు గణించబడతాయి. తెలుగు 60 సంవత్సరాల చక్రం, ఉగాది నుంచి మారే చాంద్రమాన శాలివాహన శకం చూపిస్తాము.")}</p><dl><dt>{t("పరిధి")}</dt><dd>{t("1 జనవరి 2010 — 31 డిసెంబర్ 2110")}</dd><dt>{t("అంగాలు")}</dt><dd>{t("తిథి, వారం, నక్షత్రం, యోగం, కరణం")}</dd><dt>{t("సూర్యోదయం")}</dt><dd>{t(place.sunriseConvention==='hindu'?"Sun centre · no refraction":"Upper limb · refraction")}</dd><dt>{t("సమయాలు")}</dt><dd>{t(display.seconds?"Seconds shown":"Rounded to nearest minute")} · {place.timeZone}</dd><dt>{t("శకం")}</dt><dd>{t("తెలుగు చాంద్రమాన శకం; భారత జాతీయ సౌర శక క్యాలెండర్‌కు వేరు.")}</dd></dl><div className="notice">{t("ప్రారంభ సంస్కరణ: స్వతంత్ర పంచాంగ సూచనలతో ధృవీకరణ కొనసాగాలి. సాధారణ తిథి వ్యాప్తి ఆధారిత పండుగలు చేర్చబడ్డాయి; ప్రత్యేక హోలికా/భద్రా, మహాద్వాదశి ఆచారాలకు అదనపు సమీక్ష అవసరం. వర్జ్యం: నక్షత్ర పూర్తి వ్యవధిలో 60 భాగాలపై త్యాజ్య ఘడియలను గణిస్తాము; మూలకు రెండు విరామాలు. సూర్యోదయం నుంచి మరుసటి సూర్యోదయం మధ్య తాకే విరామాలను పూర్తిగా చూపిస్తాము.")}</div><p>{t("నామకరణం సంప్రదాయ 60 సంవత్సరాల చక్రానికి వర్తిస్తుంది. దశాబ్దాలు, శతాబ్దాలకు ఊహాత్మక పేర్లు ఇవ్వలేదు.")}</p><p className="font-credit">{t("తెలుగు")}: Ramabhadra Plus · {t("Latin")}: Inter<br/>{t("Fonts supplied by the project owner.")}</p><a className="source-link" href={import.meta.env.BASE_URL+"source.zip"} download><ArrowDownToLine size={16}/> {t("Source code · AGPL-3.0-or-later")}</a><p><a href={import.meta.env.BASE_URL+"privacy.html"} target="_blank" rel="noreferrer">{t("Privacy · Local data")}</a></p><p className="attribution">Swiss Ephemeris © Astrodienst AG; Dieter Koch & Alois Treindl. WebAssembly binding: @kuntay/swisseph. <a href="https://github.com/kuntayerkus/swisseph-wasm" target="_blank" rel="noreferrer">{t("Upstream source")}</a></p></div></>;}
