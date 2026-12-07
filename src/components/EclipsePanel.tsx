import {useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';
import {t} from '../i18n';
import {calculateEclipses} from '../engine/client';
import {dateAt} from '../engine/dates';
import type {Place} from '../engine/types';
import type {LocalEclipse,EclipseContact} from '../engine/eclipses';
import {shortDate,time,type DisplaySettings} from '../format';
const contactNames:Record<EclipseContact['name'],string>={penumbralBegin:'ఉపచ్ఛాయ ప్రారంభం',partialBegin:'పాక్షిక గ్రహణ ప్రారంభం',totalityBegin:'సంపూర్ణ దశ ప్రారంభం',maximum:'గరిష్ఠ గ్రహణం',totalityEnd:'సంపూర్ణ దశ ముగింపు',partialEnd:'పాక్షిక గ్రహణ ముగింపు',penumbralEnd:'ఉపచ్ఛాయ ముగింపు'};
const kinds:Record<LocalEclipse['kind'],string>={total:'సంపూర్ణ',annular:'కంకణాకార',hybrid:'సంకర',partial:'పాక్షిక',penumbral:'ఉపచ్ఛాయ'};
export function EclipsePanel({year,place,display,date}:{year:number;place:Place;display:DisplaySettings;date?:string}){
 const [events,setEvents]=useState<LocalEclipse[]>([]),[busy,setBusy]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let active=true;setBusy(true);setError('');void calculateEclipses(year,place).then(result=>{if(active)setEvents(result);}).catch(e=>{if(active)setError(String(e.message));}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;};},[year,place]);
 const shown=date?events.filter(e=>e.contacts.some(c=>dateAt(c.at,place.timeZone)===date)):events;
 return <section className="reference-card eclipse-panel"><div className="panel-heading"><h2><Moon size={19}/> {t('గ్రహణాలు')} · {year}</h2><span>{t(place.name)}</span></div>{busy?<p role="status">{t('గ్రహణాలు గణిస్తున్నాము…')}</p>:error?<p role="alert">{t(error)}</p>:!shown.length?<p className="card-footnote">{t(date?'ఈ తేదీన స్థానికంగా కనిపించే గ్రహణం లేదు.':'ఈ సంవత్సరంలో ఈ ప్రదేశానికి కనిపించే గ్రహణాలు లేవు.')}</p>:<div className="eclipse-list">{shown.map(e=><article key={`${e.body}-${e.maximum}`}><h3>{e.body==='solar'?<Sun size={18}/>:<Moon size={18}/>} {t(kinds[e.kind])} {t(e.body==='solar'?'సూర్య గ్రహణం':'చంద్ర గ్రహణం')} · {t(shortDate(dateAt(e.maximum,place.timeZone),display))}</h3><p>{t('గ్రహణ పరిమాణం')}: {e.magnitude.toFixed(3)}{e.obscuration!==undefined&&<> · {t('ఆవరించిన సూర్యబింబం')}: {(e.obscuration*100).toFixed(1)}%</>}</p><dl>{e.contacts.map(c=><div key={c.name}><dt>{t(contactNames[c.name])}{!c.visible&&<small> · {t('క్షితిజం దిగువన')}</small>}</dt><dd>{t(time(c.at,place.timeZone,display,date??dateAt(e.maximum,place.timeZone)))}</dd></div>)}</dl>{e.rise&&<p>{t(e.body==='solar'?'సూర్యోదయం':'చంద్రోదయం')}: {t(time(e.rise,place.timeZone,display))}</p>}{e.set&&<p>{t(e.body==='solar'?'సూర్యాస్తమయం':'చంద్రాస్తమయం')}: {t(time(e.set,place.timeZone,display))}</p>}</article>)}</div>}<p className="card-footnote">{t('స్థానికంగా కొంత భాగం కనిపించే గ్రహణాలు మాత్రమే. క్షితిజం దిగువన ఉన్న స్పర్శ సమయాలు వేరుగా గుర్తించబడ్డాయి. సూతక నిర్ణయాలు ఇందులో లేవు.')}</p></section>;
}
