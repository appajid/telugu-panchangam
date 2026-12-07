import {expect,it} from 'vitest';
import {DEFAULT_PRINT_SETTINGS,PAPER_SIZES,fitPrintScale,printContentPixels,type PrintSettings} from '../src/printing';
it('defaults to A4 portrait and fits every supported paper and orientation',()=>{
 expect(DEFAULT_PRINT_SETTINGS).toEqual({paper:'a4',orientation:'portrait',fit:true});
 for(const paper of Object.keys(PAPER_SIZES) as (keyof typeof PAPER_SIZES)[])for(const orientation of ['landscape','portrait'] as const){
  const settings:PrintSettings={paper,orientation,fit:true};
  const content={width:orientation==='landscape'?1062:734,height:850};
  const available=printContentPixels(settings),scale=fitPrintScale(content,settings)/100;
  expect(content.width*scale).toBeLessThanOrEqual(available.width);
  expect(content.height*scale).toBeLessThanOrEqual(available.height);
 }
});
it('enlarges on larger paper, shrinks on smaller paper and preserves natural size when fit is off',()=>{
 const content={width:1062,height:680};
 expect(fitPrintScale(content,{...DEFAULT_PRINT_SETTINGS,paper:'a3',orientation:'landscape'})).toBeGreaterThan(100);
 expect(fitPrintScale(content,{...DEFAULT_PRINT_SETTINGS,paper:'a5'})).toBeLessThan(100);
 expect(fitPrintScale(content,{...DEFAULT_PRINT_SETTINGS,fit:false})).toBe(100);
});
it('reserves the full-width banner space before scaling the calendar below it',()=>{
 for(const paper of Object.keys(PAPER_SIZES) as (keyof typeof PAPER_SIZES)[])for(const orientation of ['landscape','portrait'] as const){
  const settings:PrintSettings={paper,orientation,fit:true},available=printContentPixels(settings);
  const reservedHeight=available.width*725/2170+12,content={width:orientation==='landscape'?1062:734,height:900,reservedHeight};
  const scale=fitPrintScale(content,settings)/100;
  expect(content.width*scale).toBeLessThanOrEqual(available.width);
  expect(content.height*scale+reservedHeight).toBeLessThanOrEqual(available.height);
 }
});
