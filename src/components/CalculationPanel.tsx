import {t} from '../i18n';
import {time,type DisplaySettings} from '../format';
import {angaName} from '../engine/names';
import type {PanchangDay,Place} from '../engine/types';
import {referenceLinks,tithiSunriseNotes} from '../comparison';
export function CalculationPanel({day,place,display}:{day:PanchangDay;place:Place;display:DisplaySettings}) {
 const exact={...display,seconds:true};
 const fmt=(jd:number)=>time(jd,place.timeZone,exact,day.date);
 const notes=tithiSunriseNotes(day);
 return <section className="reference-card calculation-panel"><details><summary>{t('Calculation details')}</summary><p>{t(place.name)} · {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)} · {place.timeZone}</p><p>Swiss Ephemeris · Lahiri / Chitrapaksha · {t('తెలుగు అమాంత')}</p><p>{t('Sunrise convention')}: <strong>{t(place.sunriseConvention==='hindu'?'Sun centre · no refraction':'Upper limb · refraction')}</strong></p><p>{t(display.seconds?'Seconds shown':'Rounded to nearest minute')}</p><h3>{t('End times')} · {t('Seconds shown')}</h3><dl>{(['tithi','nakshatra','yoga','karana'] as const).map(kind=><div key={kind}><dt>{t(angaName(kind,day.angas[kind][0].index))}</dt><dd>{t(fmt(day.angas[kind][0].end))}</dd></div>)}</dl>{notes.map(note=><p className="notice" key={`${note.kind}-${note.index}`}>{t(note.kind==='kshaya'?'Tithi absent at sunrise':'Tithi spans two sunrises')}: {t(angaName('tithi',note.index))}</p>)}<h3>{t('Cross-check this date')}</h3><p className="card-footnote">{t('Confirm location and calculation settings on the reference site.')}</p><nav aria-label={t('Cross-check this date')}>{referenceLinks(day.date,place).map(link=><a href={link.url} target="_blank" rel="noreferrer" key={link.name}>{link.name} ↗</a>)}</nav></details></section>;
}
