#include <math.h>
#include <float.h>
// triangulos em pixels; guarda id do triangulo e baricentricas do mais proximo (menor z)
void rast(int nt,const float*t,int W,int H,float*zb,int*id,float*bc,float pad){
 for(int i=0;i<W*H;i++){zb[i]=FLT_MAX;id[i]=-1;}
 for(int n=0;n<nt;n++){const float*p=t+n*9;float x0=p[0],y0=p[1],x1=p[3],y1=p[4],x2=p[6],y2=p[7];float d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(fabsf(d)<1e-9f)continue;
  int a=floorf(fminf(x0,fminf(x1,x2))),b=ceilf(fmaxf(x0,fmaxf(x1,x2))),c=floorf(fminf(y0,fminf(y1,y2))),e=ceilf(fmaxf(y0,fmaxf(y1,y2)));if(a<0)a=0;if(c<0)c=0;if(b>=W)b=W-1;if(e>=H)e=H-1;
  for(int y=c;y<=e;y++)for(int x=a;x<=b;x++){float px=x+.5f,py=y+.5f,u=((y1-y2)*(px-x2)+(x2-x1)*(py-y2))/d,v=((y2-y0)*(px-x2)+(x0-x2)*(py-y2))/d,w=1-u-v;if(u<-pad||v<-pad||w<-pad)continue;float z=u*p[2]+v*p[5]+w*p[8];int i=y*W+x;if(z<zb[i]){zb[i]=z;id[i]=n;bc[i*2]=u;bc[i*2+1]=v;}}}}
