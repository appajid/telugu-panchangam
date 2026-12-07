#include <stdio.h>
#include "swephexp.h"
int main(int argc,char **argv){
 swe_set_ephe_path(argv[1]);swe_set_sid_mode(SE_SIDM_LAHIRI,0,0);
 int years[]={2010,2026,2110};
 printf("[");
 for(int i=0;i<3;i++){
  double jd=swe_julday(years[i],1,1,0,SE_GREG_CAL),sun[6],moon[6],sid[6],rise[10],geo[3]={78.4867,17.385,0};char err[256]={0};
  int a=swe_calc_ut(jd,SE_SUN,SEFLG_SWIEPH,sun,err),b=swe_calc_ut(jd,SE_MOON,SEFLG_SWIEPH,moon,err);
  swe_calc_ut(jd,SE_MOON,SEFLG_SWIEPH|SEFLG_SIDEREAL,sid,err);
  swe_rise_trans(jd-.2291666666667,SE_SUN,NULL,SEFLG_SWIEPH,SE_CALC_RISE,geo,1013.25,15,rise,err);
  if(!(a&SEFLG_SWIEPH)||!(b&SEFLG_SWIEPH))return 1;
  printf("%s{\"year\":%d,\"jd\":%.10f,\"sun\":%.10f,\"moon\":%.10f,\"siderealMoon\":%.10f,\"sunrise\":%.10f}",i?",":"",years[i],jd,sun[0],moon[0],sid[0],rise[0]);
 }
 printf("]\n");swe_close();return 0;
}