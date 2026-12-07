import {t} from '../i18n';
export function MoonMarker({newMoon=false}:{newMoon?:boolean}) {
 return <svg className={`moon-phase-marker ${newMoon?'new-moon':'full-moon'}`} width="14" height="14" viewBox="0 0 16 16" role="img" aria-label={t(newMoon?'అమావాస్య':'పౌర్ణమి')}><circle cx="8" cy="8" r="6" fill={newMoon?'#000':'none'} stroke={newMoon?'#000':'currentColor'} strokeWidth="1.7"/></svg>;
}
