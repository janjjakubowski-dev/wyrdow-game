// Południca, the lady of noon. Local frame: x to the viewer's right, y towards the viewer, z up; she is 1 unit tall.
#include "engine.h"
int tagOf(int m,V){return m;}
typedef unsigned long long U;U VIS=1,OCC=1;std::vector<Light> LIGHTS;bool SPR=true;V MOON=norm(V(-.30f,.62f,.92f));
enum{N_SKIN=1,N_LINEN,N_RED,N_DARK,N_HAIR,N_WHEAT,N_POPPY,N_SEED,N_BLUE,N_IRON,N_WOOD,N_LEAF};
static F TALL=2.2f,S=0,NOD=0;static const F R2=.70710678f;
static V AT;static inline V toL(V w){if(PERSP){w=(w-AT)*(1/TALL);return w;}w=w*(1/TALL);return V((w.x-w.y)*R2,(w.x+w.y)*R2,w.z);}
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static inline F nz(V p,F s){return vnoise(p*s)-.5f;}
static F key(F z,const F(*k)[2],int n){if(z<=k[0][0])return k[0][1];for(int i=0;i<n-1;i++)if(z<k[i+1][0])return mixf(k[i][1],k[i+1][1],smooth(k[i][0],k[i+1][0],z));return k[n-1][1];}
static F wide(F z){static const F K[][2]={{.0f,.182f},{.10f,.150f},{.30f,.112f},{.48f,.086f},{.605f,.060f},{.70f,.078f},{.765f,.080f},{.805f,.050f},{.83f,.030f}};return key(z,K,9);}
static F drift(F z){F t=sat((.60f-z)/.60f);return .030f*t*t*sinf(S)+.028f*t*t;}       // the hem leans away in air that is not moving
static F dress(V p,F&an){F z=clampf(p.z,.0f,.83f);p.x-=drift(z);F a=wide(z),b=a*mixf(.80f,.74f,sat(z));an=atan2f(p.x/a,p.y/b);F t=sat((.58f-z)/.50f);
 F d=(hypotf(p.x/a,p.y/b)-1)*fminf(a,b);d-=.0100f*t*(sinf(an*8+.7f*sinf(S)+z*3)+.40f*sinf(an*15-z*4+S));d-=.0018f*(1-t)*sinf(p.z*70+an*3+4*nz(p,16));
 F hem=.020f+.016f*sinf(an*5+S)+.03f*nz(V(an*3,S*.0f,0),2.f);return fmaxf(d,fmaxf(hem-p.z,p.z-.822f))*.68f;}
static const V SHL(-.078f,.0f,.772f),ELL(-.122f,-.004f,.610f),HAL(-.150f,.030f,.462f),SHR(.078f,.0f,.772f),ELR(.126f,-.006f,.612f),HAR(.150f,.034f,.468f);
static void arm(V p,V s,V e,V h,F&d,int&m,int side){V c=mixv(e,h,.80f);F f;{V x=norm(c-s);V o=p-s-x*dot(p-s,x);F th=atan2f(o.x,o.y);F q=dot(p-e,x);f=.0022f*sinf(th*6+p.z*22)+.0016f*sinf(th*11-p.z*40)+.0034f*expf(-powf(q/.035f,2))*sinf(p.z*190+th*2)+.0020f*smooth(.02f,.11f,q)*sinf(th*8);}F u=smin(sdCap(p,s,e,.0310f,.0290f),sdCap(p,e,c,.0290f,.0400f),.02f);V ax=norm(h-e);F q=dot(p-c,ax);u=fmaxf(u,q-.004f);U1((u+f)*.8f,N_LINEN,d,m);
 F r=len(p-c-ax*q);U1((hypotf(fmaxf(fabsf(q+.010f)-.006f,0),r-.0385f)-.0050f)*.8f,N_RED,d,m);U1(sdCap(p,mixv(e,h,.7f),h,.0140f,.0115f),N_SKIN,d,m);
 V k=p-h;if(side<0){F o=sdEll(k-V(0,.002f,-.020f),V(.0170f,.0110f,.0230f));for(int i=0;i<4;i++){F x=-.0125f+.0085f*i;o=smin(o,sdCap(k,V(x,.002f,-.034f),V(x*1.5f,.008f,-.070f+(i==0?.010f:i==3?.007f:0)),.0050f,.0036f),.003f);}o=smin(o,sdCap(k,V(.013f,.004f,-.010f),V(.026f,.012f,-.034f),.0052f,.0040f),.004f);U1(o,N_SKIN,d,m);}
 else U1(sdEll(k-V(0,.006f,-.014f),V(.0190f,.0180f,.0200f)),N_SKIN,d,m);}
static void ear(V p,V a,V b,F&d,int&m){V ax=norm(b-a);F L=len(b-a),q=dot(p-a,ax);V o=p-a-ax*q;F r=len(o);F t=sat(q/L);F w=.0072f*sinf(3.14159f*powf(t,.62f))+.0026f;w*=.76f+.34f*fabsf(sinf(q*250));F e=fmaxf(r-w,fmaxf(-q,q-L));U1(e*.7f,N_WHEAT,d,m);U1(sdCap(p,b-ax*.01f,b+ax*.036f,.0022f,.0008f),N_WHEAT,d,m);}
static void lock(V p,V a,V b,V c,F r0,F r1,F&D,int&m,F tw){F best=1e3f;V pr=a;const int N=7;for(int i=1;i<=N;i++){F t=(F)i/N;V q=a*((1-t)*(1-t))+b*(2*t*(1-t))+c*(t*t);best=fminf(best,sdCap(p,pr,q,mixf(r0,r1,(F)(i-1)/N),mixf(r0,r1,t)));pr=q;}
 F g=.0028f*sinf(p.x*330+p.z*24+tw)+.0016f*sinf(p.x*610+p.y*200-p.z*30);U1((best+g)*.75f,N_HAIR,D,m);}
F map(V w,U,int&m){V p=toL(w);m=0;F d=1e3f;F bd=sdBox(p-V(.03f,.02f,.50f),V(.30f,.22f,.62f));if(bd>.12f)return(bd+.02f)*TALL;
 F an;F c=dress(p,an);U1(c,N_LINEN,d,m);F sf=c/.68f;
 {F r=fabsf(p.z-.600f-.004f*sinf(an*2))-.0115f;U1(fmaxf(sf-.0042f,r)*.7f,N_RED,d,m);}
 // two ends of the sash, falling and stirring
 for(int i=0;i<2;i++){F x0=-.012f+.026f*i;F t=sat((.60f-p.z)/.24f);F cx=x0+(.010f+.018f*i)*t+drift(p.z)*1.2f+.010f*t*sinf(S+1+i);F zb=i?.345f:.375f;V q=p-V(cx,0,0);F e=fmaxf(fabsf(q.x)-.0085f,fmaxf(zb-p.z,p.z-.60f));U1(fmaxf(fmaxf(sf-.0065f,-sf-.004f),fmaxf(e,-p.y))*.6f,N_RED,d,m);}
 arm(p,SHL,ELL,HAL,d,m,-1);arm(p,SHR,ELR,HAR,d,m,1);
 // the sickle, held low and forgotten
 {V h=HAR+V(0,.010f,-.012f);U1(sdCap(p,h+V(-.004f,0,.040f),h+V(.004f,0,-.034f),.0085f,.0095f),N_WOOD,d,m);V C=h+V(.092f,.004f,-.048f);V q=p-C;const F R=.090f;F a=atan2f(q.z,q.x);F st=3.14159f,g=a-st;while(g<-1.2f)g+=6.28318f;while(g>5.08f)g-=6.28318f;g=clampf(g,0,3.75f);F t=g/3.75f;V o(cosf(st+g)*R,0,sinf(st+g)*R);V u=q-o;V rd(cosf(st+g),0,sinf(st+g));F rr=dot(u,rd),ta=len(u-rd*rr-V(0,u.y,0));F wd=.0155f*sinf(3.14159f*powf(t*.93f+.05f,.55f))+.0025f;
  F e=hypotf(fmaxf(fabsf(rr+wd*.35f)-wd,0),ta);U1((hypotf(e,fmaxf(fabsf(u.y)-.0016f*(1.2f+rr/wd),0))-.0020f)*.7f,N_IRON,d,m);}
 // neck and head
 U1(sdCap(p,V(0,.0f,.80f),V(0,.006f,.865f),.0225f,.0205f),N_SKIN,d,m);
 V H(0,.004f,.872f);V q=p-H;{F cs=cosf(NOD),sn=sinf(NOD);q=V(q.x,q.y*cs+q.z*sn,q.z*cs-q.y*sn);}
 {F f=smin(sdEll(q-V(0,.004f,.046f),V(.0405f,.0420f,.0480f)),sdEll(q-V(0,.016f,.014f),V(.0290f,.0290f,.0340f)),.02f);U1(f,N_SKIN,d,m);
  F cap=sdEll(q-V(0,-.007f,.052f),V(.0480f,.0500f,.0520f));F face=fmaxf(fabsf(q.x)-.0290f-.10f*(q.z-.02f),fmaxf(-q.y+.006f,q.z-.083f));cap=smax(cap,-face,.008f);F gr=.0022f*sinf(q.x*300+q.z*30);U1((cap+gr)*.75f,N_HAIR,d,m);
  // the wreath: ears of wheat standing like rays, poppies, cornflowers
  F tilt=.10f;V k=q-V(0,-.006f,.088f);k=V(k.x,k.y*cosf(tilt)-k.z*sinf(tilt),k.z*cosf(tilt)+k.y*sinf(tilt));F r=hypotf(k.x,k.y*1.02f);F a=atan2f(k.x,k.y);U1((hypotf(r-.0480f,k.z)-.0095f+.0030f*sinf(a*22+k.z*200))*.7f,N_LEAF,d,m);
  if(hypotf(r-.05f,k.z-.03f)<.13f)for(int i=0;i<17;i++){F b=(i-8)*.3696f;F sp=.66f+.12f*((i*7)%3-1);V dir(sinf(b)*sp,cosf(b)*sp*.75f,1);dir=norm(dir);V o(sinf(b)*.0480f,cosf(b)*.0470f,.004f);F L=.078f+.016f*((i*5)%3);ear(k,o,o+dir*L,d,m);}
  static const F FL[][3]={{-1.02f,.0270f,0},{.0f,.0290f,0},{1.02f,.0270f,0},{-.50f,.0135f,1},{.50f,.0135f,1},{1.60f,.0130f,1},{-1.60f,.0130f,1}};
  for(auto&f:FL){V o(sinf(f[0])*.0540f,cosf(f[0])*.0540f,.002f);V n=norm(V(o.x*.8f,o.y*.8f,.034f));o.z=.010f;V u=k-o;F z=dot(u,n);F rr=len(u-n*z);if(f[2]==0){V e1=norm(V(n.y,-n.x,0));V e2(n.y*e1.z-n.z*e1.y,n.z*e1.x-n.x*e1.z,n.x*e1.y-n.y*e1.x);F th=atan2f(dot(u,e1),dot(u,e2));F R=f[1]*(.90f+.12f*sinf(th*4));F cup=z-rr*rr*14;U1(fmaxf(fabsf(cup)-.0030f,rr-R)*.7f,N_POPPY,d,m);U1(len(u-n*.005f)-.0088f,N_SEED,d,m);}else U1(len(u)-f[1]*(.8f+.25f*sinf(atan2f(u.x,u.z)*7)),N_BLUE,d,m);}}
 // her hair, loose to the hips; the ends turn into ears
 {F s1=sinf(S+.6f),s2=sinf(S+1.7f);static const F K[][10]={{-.036f,.006f,.925f,-.086f,.040f,.74f,-.070f,.052f,.520f,.0200f},{.036f,.006f,.925f,.084f,.040f,.74f,.084f,.052f,.500f,.0200f},{-.030f,.020f,.915f,-.056f,.062f,.76f,-.044f,.060f,.560f,.0125f},{.031f,.020f,.915f,.055f,.062f,.76f,.056f,.060f,.545f,.0125f},{-.030f,-.034f,.920f,-.100f,-.040f,.74f,-.112f,-.050f,.50f,.0220f},{.030f,-.034f,.920f,.105f,-.040f,.74f,.165f,-.050f,.52f,.0220f},{.0f,-.042f,.920f,.0f,-.070f,.72f,.04f,-.085f,.44f,.0300f},{.040f,-.020f,.930f,.106f,-.020f,.80f,.140f,-.010f,.640f,.0150f},{-.040f,-.016f,.925f,-.100f,-.010f,.80f,-.112f,.0f,.650f,.0150f}};
  int i=0;for(auto&k:K){F w=(i>=7?1.7f:1);V a(k[0],k[1],k[2]),b(k[3]+.006f*s1*w,k[4],k[5]),c(k[6]+.016f*(i%2?s2:s1)*w+.010f,k[7],k[8]+.008f*s2*w);{F t=NOD*.05f;a.y+=t;a.z-=t*.4f;}lock(p,a,b,c,k[9]*.8f,k[9]*.42f,d,m,i*2.f);if(i<4||i>6){V x=norm(c-b);if(len(p-c)<.12f)ear(p,c-x*.006f,c+x*.052f,d,m);}i++;}}
 return d*.92f*TALL;}
static V tn(unsigned a,unsigned b,F t){return mixv(hex(a),hex(b),sat(t));}
Mat material(int m,V w,V n){Mat M;V p=toL(w);F l=vnoise(p*22.f),t=vnoise(p*V(90,90,30));switch(m){
 case N_SKIN:M.a=tn(0xd8bfa0,0xf4e4cc,.45f+.4f*l);return M;
 case N_LINEN:{F an;dress(p,an);V c=tn(0xe6dfcc,0xfdfaf0,.45f+.35f*l+.15f*(t-.5f));
   F hz=p.z-.016f*sinf(an*5+S)*0;if(hypotf(p.x-drift(p.z),p.y)>.05f&&p.z<.60f){auto band=[&](F z0,F h){return fabsf(hz-z0)<h;};if(band(.104f,.0078f)||band(.178f,.0068f))c=hex(0xb42a26);else if(band(.141f,.0200f)){F u=fractf(an*2.55f)-.5f;F v=(hz-.141f)/.020f;if(fabsf(u)*2.3f+fabsf(v)<.80f)c=hex(0xc03028);}}
   if(p.y>0&&fabsf(p.x)<.0185f&&p.z>.640f&&p.z<.80f){F v=fractf(p.z*20)-.5f;if(fabsf(p.x)*44+fabsf(v)*1.6f>.42f)c=hex(0xb42a26);}
   if(p.z>.70f&&fabsf(p.x)>.075f){F v=p.z-.722f;if(fabsf(v)<.0085f)c=hex(0xb42a26);}
   F f=smooth(.10f,.0f,p.z);M.a=c;M.e=V(.55f,.46f,.28f)*(f*.55f);return M;}
 case N_RED:M.a=tn(0x8c2022,0xc23c34,.3f+.5f*l);if(fabsf(p.z-.600f)<.014f){F u=fractf(atan2f(p.x,p.y)*3.4f);if(u<.26f)M.a=hex(0xe2b860);}return M;
 case N_HAIR:{F s=.5f+.5f*sinf(p.x*330+p.z*24);M.a=tn(0xa87428,0xf0cc78,.18f+.62f*s*(.5f+.6f*l)+.10f*t);M.gloss=.25f;return M;}
 case N_WHEAT:M.a=tn(0xc08a30,0xf6d880,.35f+.6f*t);return M;case N_LEAF:M.a=tn(0x8c7830,0xc8a850,.2f+.7f*t);return M;
 case N_POPPY:M.a=tn(0xb01c18,0xe8402c,.35f+.6f*l);M.e=V(.10f,.012f,.008f);return M;case N_SEED:M.a=hex(0x1c1018);return M;case N_BLUE:M.a=tn(0x3c5ca0,0x7898dc,.3f+.7f*t);return M;
 case N_IRON:M.a=tn(0x8c9298,0xe8ecec,.4f+.5f*l);M.gloss=1.6f;M.e=V(.10f,.10f,.08f);return M;case N_WOOD:M.a=hex(0x6a4426);return M;}
 return M;}
int main(int c,char**v){if(getenv("CAM")){F E[7],Q[3];sscanf(getenv("CAM"),"%f,%f,%f,%f,%f,%f,%f",E,E+1,E+2,E+3,E+4,E+5,E+6);sscanf(getenv("NOONP"),"%f,%f,%f",Q,Q+1,Q+2);TALL=Q[2];AT=V(Q[0],Q[1],0);S=1;MOON=norm(V(-.5f,.5f,.8f));lookAt(V(E[0],E[1],E[2]),V(E[3],E[4],E[5]),E[6]);FARZ=30;render(v[1],atoi(v[2]),atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),2);return 0;} // out ss [zoom] : 5 rows (the nod) of 8 pictures (the heat)
 int ss=atoi(v[2]);F zoom=c>3?atof(v[3]):1;int W=(int)(112*zoom),H=(int)(120*zoom);TALL*=zoom;int NF=c>3?1:8,NN=c>3?1:5;if(c>4)NOD=atof(v[4]);std::vector<F> buf((size_t)W*NF*H*NN*CH);
 for(int n=0;n<NN;n++)for(int i=0;i<NF;i++){S=i*6.283185f/8;if(c<=3){F t=n/4.f;NOD=.52f*t*t*(3-2*t);}render("/tmp/noon.bin",-W/2+(int)(4*zoom)*0,-H+(int)(14*zoom),W,H,ss,2.6f*zoom);FILE*g=fopen("/tmp/noon.bin","rb");int hd[4];if(fread(hd,4,4,g)!=4)return 1;std::vector<F> b((size_t)W*H*CH);if(fread(b.data(),4,b.size(),g)!=b.size())return 1;fclose(g);for(int y=0;y<H;y++)memcpy(&buf[(((size_t)n*H+y)*W*NF+i*W)*CH],&b[(size_t)y*W*CH],W*CH*4);}
 FILE*g=fopen(v[1],"wb");int hd[4]={W*NF,H*NN,0,0};fwrite(hd,4,4,g);fwrite(buf.data(),4,buf.size(),g);fclose(g);return 0;}
