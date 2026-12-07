export const ACTIVITY_NAMES={grihapravesh:'Grihapravesh',marriage:'Marriage',vehicle:'Vehicle purchase',property:'Property registration',business:'Business opening',namakarana:'Namakarana',annaprashana:'Annaprashana',aksharabhyasam:'Aksharabhyasam',upanayanam:'Upanayanam',general:'Other activity'} as const;
export type MuhurtaActivity=keyof typeof ACTIVITY_NAMES;
export interface ActivityRule {nakshatras:readonly number[]|null;weekdays:readonly number[];tithis:readonly number[];months:readonly number[]|null;daylightOnly?:boolean;waxingOnly?:boolean;solarUttarayana?:boolean;eventLagnas?:readonly number[]}
const common=[2,3,5,7,10,11,12,13],gentle=[0,3,4,6,7,11,12,13,14,16,20,21,22,23,25,26];
/** Declared conservative profiles; not a universal rule across all sampradayas. */
export const MUHURTA_RULES:Record<MuhurtaActivity,ActivityRule>={
 grihapravesh:{nakshatras:[3,4,11,13,16,20,25,26],weekdays:[3,4,5,6],tithis:common,months:[1,2,7,8,10,11],eventLagnas:[1,2,4,5,7,8,10,11]},
 marriage:{nakshatras:[3,4,9,11,12,14,16,18,20,25,26],weekdays:[1,3,4,5],tithis:[2,3,5,7,11,13],months:null},
 vehicle:{nakshatras:[0,3,4,6,7,12,13,14,16,21,22,23,26],weekdays:[0,1,3,4,5],tithis:common,months:null,daylightOnly:true},
 property:{nakshatras:[4,6,8,9,15,16,18,19,24,26],weekdays:[4,5],tithis:[1,5,6,10,11,15],months:null,daylightOnly:true,eventLagnas:[1,4,7,10]},
 business:{nakshatras:[0,3,4,7,11,12,13,16,20,25,26],weekdays:[1,3,4,5],tithis:[1,2,3,5,7,10,11,13],months:null,daylightOnly:true},
 namakarana:{nakshatras:gentle,weekdays:[1,3,4,5],tithis:[1,2,3,5,6,7,10,11,12,13],months:null,daylightOnly:true},
 annaprashana:{nakshatras:gentle,weekdays:[1,3,4,5],tithis:[2,3,5,7,10,13,15],months:null,daylightOnly:true,waxingOnly:true,eventLagnas:[1,2,3,4,5,6,8,9,10]},
 aksharabhyasam:{nakshatras:[0,4,5,6,7,12,13,14,16,21,22,23,26],weekdays:[1,3,4,5],tithis:[2,3,5,7,10,11,13],months:null,daylightOnly:true,waxingOnly:true},
 upanayanam:{nakshatras:gentle,weekdays:[1,3,4,5],tithis:[2,3,5,10,11,12],months:[10,11,0,1,2,3],daylightOnly:true,waxingOnly:true,solarUttarayana:true},
 general:{nakshatras:null,weekdays:[1,3,4,5],tithis:common,months:null},
};
