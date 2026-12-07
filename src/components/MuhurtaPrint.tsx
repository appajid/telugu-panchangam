import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Printer,X} from 'lucide-react';
import {getLanguage,t} from '../i18n';
import {PAPER_SIZES,DEFAULT_PRINT_SETTINGS,PRINT_MARGIN_MM,paperDimensions,type PaperSize} from '../printing';
import {MuhurtaReport,type MuhurtaReportData} from './MuhurtaReport';
import type {DisplaySettings} from '../format';
import reportCss from '../muhurta-report.css?inline';
export function MuhurtaPrint({data,orientation,display,close}:{data:MuhurtaReportData;orientation:0|1;display:DisplaySettings;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),frame=useRef<HTMLIFrameElement>(null);
 const [paper,setPaper]=useState<PaperSize>(DEFAULT_PRINT_SETTINGS.paper),[direction,setDirection]=useState<'portrait'|'landscape'>(DEFAULT_PRINT_SETTINGS.orientation),[doc,setDoc]=useState<Document|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const baseUrl=new URL(import.meta.env.BASE_URL,window.location.origin).href;
 const dimensions=paperDimensions({paper,orientation:direction,fit:false});
 const head=`<!doctype html><html lang="${getLanguage()}"><head><meta charset="utf-8"><title>${t('Personalized Muhurtams report')}</title><style>@font-face{font-family:'Ramabhadra Plus';src:url('${baseUrl}fonts/ramabhadra-plus-regular.woff2') format('woff2');font-weight:400;unicode-range:U+0C00-0C7F,U+200C-200D}@font-face{font-family:'Ramabhadra Plus';src:url('${baseUrl}fonts/ramabhadra-plus-bold.woff2') format('woff2');font-weight:700;unicode-range:U+0C00-0C7F,U+200C-200D}@font-face{font-family:Inter;src:url('${baseUrl}fonts/inter-latin.woff2') format('woff2');font-weight:100 900}${reportCss}</style></head><body></body></html>`;
 useEffect(()=>{dialog.current?.showModal();},[]);
 async function print(){
  if(!doc||busy)return;setBusy(true);setError(false);
  try{
   await Promise.all([doc.fonts.load('400 10pt "Ramabhadra Plus"','పంచాంగం'),doc.fonts.load('700 10pt "Ramabhadra Plus"','పంచాంగం'),doc.fonts.load('400 10pt Inter','0123456789')]);
   await doc.fonts.ready;
   await Promise.all([...doc.images].map(image=>image.decode()));
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
   if(frame.current?.contentDocument!==doc)return;
   frame.current.contentWindow!.focus();frame.current.contentWindow!.print();
  }catch{setError(true);}finally{setBusy(false);}
 }
 return <dialog ref={dialog} className="modal muhurta-print-dialog" onCancel={e=>{e.preventDefault();close();}}><div className="modal-header"><h2>{t('Personalized Muhurtams report')}</h2><button className="icon-button" onClick={close} aria-label={t('మూసివేయండి')}><X size={21}/></button></div><div className="muhurta-print-controls"><label>{t('కాగితం పరిమాణం')}<select data-testid="muhurta-print-paper" value={paper} onChange={e=>setPaper(e.target.value as PaperSize)}>{Object.entries(PAPER_SIZES).map(([key,p])=><option key={key} value={key}>{p.name}</option>)}</select></label><label>{t('దిశ')}<select data-testid="muhurta-print-orientation" value={direction} onChange={e=>setDirection(e.target.value as typeof direction)}><option value="portrait">{t('Portrait · నిలువు')}</option><option value="landscape">{t('Landscape · అడ్డం')}</option></select></label><button className="primary-button" disabled={!doc||busy} onClick={()=>void print()}><Printer size={17}/>{t(busy?'అమరిక గణిస్తున్నాము…':' ప్రింట్ / PDF')}</button></div><p className="card-footnote">{t('The report contains all returned windows, including any marked for chart review.')} {t('The report flows across pages. Choose the same paper size and orientation in the print dialog.')}</p>{error&&<p role="alert" className="notice">{t('Report preparation failed. Please try again.')}</p>}<iframe data-testid="muhurta-report-frame" ref={frame} title={t('Personalized Muhurtams report')} srcDoc={head} onLoad={()=>setDoc(frame.current?.contentDocument??null)}/>{doc&&createPortal(<><style>{`@page{size:${dimensions.width}mm ${dimensions.height}mm;margin:${PRINT_MARGIN_MM}mm}:root{--report-width:${dimensions.width-2*PRINT_MARGIN_MM}mm}`}</style><MuhurtaReport data={data} orientation={orientation} display={display} baseUrl={baseUrl}/></>,doc.body)}</dialog>;
}
