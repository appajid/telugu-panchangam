export const PAPER_SIZES={
 a4:{name:'A4',width:210,height:297},a3:{name:'A3',width:297,height:420},
 a5:{name:'A5',width:148,height:210},b5:{name:'B5',width:176,height:250},
 letter:{name:'Letter',width:215.9,height:279.4},legal:{name:'Legal',width:215.9,height:355.6},
 tabloid:{name:'Tabloid',width:279.4,height:431.8},
} as const;
export type PaperSize=keyof typeof PAPER_SIZES;
export interface PrintSettings {paper:PaperSize;orientation:'landscape'|'portrait';fit:boolean}
export const DEFAULT_PRINT_SETTINGS:PrintSettings={paper:'a4',orientation:'portrait',fit:true};
export const PRINT_MARGIN_MM=8;
export function paperDimensions(settings:PrintSettings) {
 const paper=PAPER_SIZES[settings.paper];
 return settings.orientation==='landscape'?{width:paper.height,height:paper.width}:{width:paper.width,height:paper.height};
}
export function printContentPixels(settings:PrintSettings) {
 const {width,height}=paperDimensions(settings),px=96/25.4;
 return {width:(width-PRINT_MARGIN_MM*2)*px,height:(height-PRINT_MARGIN_MM*2)*px};
}
export function fitPrintScale(content:{width:number;height:number;reservedHeight?:number},settings:PrintSettings) {
 if(!settings.fit||content.width<=0||content.height<=0)return 100;
 const available=printContentPixels(settings);
 // Small allowance for browser rounding and borders; scale can grow on A3.
 return Math.max(20,Math.min(200,Math.floor(Math.min(available.width/content.width,Math.max(0,available.height-(content.reservedHeight??0))/content.height)*98.5)));
}
