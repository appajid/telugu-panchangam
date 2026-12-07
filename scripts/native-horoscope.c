#include <stdio.h>
#include <math.h>
#include "swephexp.h"
int main(int argc,char **argv){
 if(argc<2)return 1;swe_set_ephe_path(argv[1]);swe_set_sid_mode(SE_SIDM_LAHIRI,0,0);
 double dates[4][6]={{1990,8,15,5,17.385,78.4867},{1990,8,15,5,51.5074,-.1278},{2000,1,1,12,40.7128,-74.006},{2026,12,7,0,16.5062,80.648}};
 printf("[");
 for(int i=0;i<4;i++){
  double *d=dates[i],jd=swe_julday((int)d[0],(int)d[1],(int)d[2],d[3],SE_GREG_CAL),cusps[13],angles[10],moon[6],mars[6];char err[256]={0};
  if(swe_houses_ex(jd,SEFLG_SIDEREAL,d[4],d[5],'W',cusps,angles)<0)return 2;
  if(swe_calc_ut(jd,SE_MOON,SEFLG_SWIEPH|SEFLG_SIDEREAL,moon,err)<0)return 3;
  if(swe_calc_ut(jd,SE_MARS,SEFLG_SWIEPH|SEFLG_SIDEREAL,mars,err)<0)return 4;
  int sign=(int)floor(angles[0]/30),part=(int)floor(fmod(angles[0],30)/(10.0/3));
  int begin=sign%3==0?sign:sign%3==1?(sign+8)%12:(sign+4)%12;int d9=(begin+part)%12;
  printf("%s{\"jd\":%.12f,\"latitude\":%.8f,\"longitude\":%.8f,\"ascendant\":%.12f,\"moon\":%.12f,\"mars\":%.12f,\"d9\":%d}",i?",":"",jd,d[4],d[5],angles[0],moon[0],mars[0],d9);
 }
 printf("]\n");swe_close();return 0;
}
