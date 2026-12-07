import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MuhurtaReport,ReportChart,fullReportDate,type MuhurtaReportData} from '../src/components/MuhurtaReport';
import {pairReview,type Horoscope} from '../src/engine/horoscope';
import {DEFAULT_TRADITION} from '../src/engine/muhurta-tradition';
import {places} from '../src/engine/types';
import {setLanguage} from '../src/i18n';
import {PAPER_SIZES,paperDimensions,DEFAULT_PRINT_SETTINGS} from '../src/printing';
const chart:Horoscope={lagna:11,navamsaLagna:0,lagnaLongitude:350,planets:['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].map((name,i)=>({name:name as Horoscope['planets'][number]['name'],sign:i,navamsa:8-i,longitude:i*30+1,house:(i+1)%12+1,navamsaHouse:9-i})),kuja:{lagna:{house:4,pattern:true},moon:{house:8,pattern:true},venus:{house:2,pattern:true}}};
const a={name:'Example A',nakshatra:0,rashi:0,pada:1,chart},b={...a,name:'Example B',nakshatra:5};
const people=[a,b].map(p=>({name:p.name,date:'1990-08-15',time:'10:30:45',place:{...places[0]}}));
function fixture():MuhurtaReportData{return {activityName:'',request:{activity:'marriage',people,from:'2027-01-01',to:'2027-03-31',place:places[0],minutes:30,night:true,tradition:{...DEFAULT_TRADITION}},result:{profiles:[a,b],profile:'telugu-personal-muhurta-screen-v3',pair:pairReview(a,b),daysSearched:90,excludedAgeDates:[],excludedRegionalDates:[],excludedEclipseDates:[],tradition:{...DEFAULT_TRADITION},candidates:Array.from({length:40},(_,i)=>({date:'2027-01-01',panchangDate:'2026-12-31',start:2461406+i/1440,end:2461406+(i+30)/1440,tithi:2,nakshatra:0,yoga:1,karana:1,moonRashi:0,personal:[{tara:2,chandra:1},{tara:2,chandra:1}],traditionChecks:[],elections:i===0?[{start:2461406,end:2461406+1/1440,chart,checks:[],panchaka:0,transits:[{sun:3,jupiter:2},{sun:3,jupiter:2}]}]:[]}))}};}
const render=(data=fixture(),orientation:0|1=0)=>renderToStaticMarkup(<MuhurtaReport data={data} orientation={orientation} display={{hour24:true}} baseUrl="https://example.test/panchangam/"/>);
it('prints both complete birth records, four D1/D9 charts and all 40 windows beyond the UI limit',()=>{
 setLanguage('en');try{const html=render();expect(html).toContain('1990');expect(html).toContain('10:30:45');expect(html).toContain('Asia/Kolkata');expect(html).toContain('17.385');expect(html).toContain('Example A');expect(html).toContain('Example B');expect(html.match(/class="report-chart"/g)).toHaveLength(4);expect(html.match(/class="report-candidate"/g)).toHaveLength(40);expect(html).toContain('https://example.test/panchangam/branding/website-logo.png');expect(html).toContain('Appaji Ambarisha Darbha');expect(html).toContain('Rajesh Yukta');}finally{setLanguage('te');}
});
it('keeps the selected role order, raw scores and cancellation notes consistent with the screen',()=>{
 setLanguage('en');try{const data=fixture(),html=render(data,1);expect(html).toContain('Groom: Example B');expect(html).toContain('Bride: Example A');expect(html).toContain('Kantha / Pada');expect(html).toContain(String(data.result.pair!.ashtakuta[1].total));expect(html).toContain('Nadi: same sign, different stars');expect(html).toContain('Raw points are retained; exceptions do not add points.');}finally{setLanguage('te');}
});
it('places signs in fixed South Indian chart cells and uses separate D1 and D9 positions',()=>{
 const d1=renderToStaticMarkup(<ReportChart chart={chart} division="D1"/>),d9=renderToStaticMarkup(<ReportChart chart={chart} division="D9"/>);expect(d1.match(/data-sign=/g)).toHaveLength(12);expect(d1).toContain('data-sign="11" style="grid-row:1;grid-column:1"');expect(d1).toContain('data-sign="0" style="grid-row:1;grid-column:2"');expect(d1).not.toEqual(d9);expect(d1).toContain('D1');expect(d9).toContain('D9');
});
it('prints review-only and empty outcomes honestly, with no invented suitable date',()=>{
 setLanguage('en');try{const data=fixture();expect(render(data)).toContain('No qualified start window');data.result.candidates=[];data.request.activity='general';data.activityName='Example activity';data.result.pair=undefined;data.result.profiles=[a];data.request.people=[people[0]];const html=render(data);expect(html).toContain('No matching windows. Try a longer range or a shorter duration.');expect(html).not.toContain('Ashtakuta');expect(html).toContain('Example activity');}finally{setLanguage('te');}
});
it('escapes private user text and never truncates a birth year to the current-year display style',()=>{
 const data=fixture();data.request={...data.request,people:data.request.people.map((p,i)=>({...p,name:i===0?'<script>alert(1)</script>':p.name}))};const html=render(data);expect(html).not.toContain('<script>');expect(html).toContain('&lt;script&gt;');expect(fullReportDate('2026-12-07')).toContain('2026');
});
it('defaults to A4 portrait and keeps symmetric positive printable widths across all paper options',()=>{
 expect(DEFAULT_PRINT_SETTINGS).toMatchObject({paper:'a4',orientation:'portrait'});for(const paper of Object.keys(PAPER_SIZES) as (keyof typeof PAPER_SIZES)[])for(const orientation of ['portrait','landscape'] as const){const dimensions=paperDimensions({paper,orientation,fit:false});expect(dimensions.width-16).toBeGreaterThan(100);expect(dimensions.height-16).toBeGreaterThan(100);}
});
