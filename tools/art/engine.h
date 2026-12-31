// Small sculpting renderer for Wyrdów's Act 2 art.
// Shapes are distance fields in village units (1 = one tile); the camera is
// the game's own 2:1 view, so a picture drops into the world exactly.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <string>
#include <algorithm>
typedef float F;
struct V { F x,y,z; V(F a=0,F b=0,F c=0):x(a),y(b),z(c){} };
static inline V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V operator*(V a,F s){return V(a.x*s,a.y*s,a.z*s);} static inline V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline F len(V a){return sqrtf(dot(a,a));} static inline V norm(V a){F l=len(a);return l>1e-9f?a*(1/l):a;}
static inline F clampf(F v,F a,F b){return v<a?a:(v>b?b:v);} static inline F sat(F v){return clampf(v,0,1);} static inline F mixf(F a,F b,F t){return a+(b-a)*t;} static inline V mixv(V a,V b,F t){return a+(b-a)*t;}
static inline F smooth(F a,F b,F v){F t=sat((v-a)/(b-a));return t*t*(3-2*t);} static inline F fractf(F v){return v-floorf(v);}
static inline F hash1(int x,int y,int z){unsigned n=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)/(F)0x1000000;}
static inline F vnoise(V p){int X=(int)floorf(p.x),Y=(int)floorf(p.y),Z=(int)floorf(p.z);F fx=p.x-X,fy=p.y-Y,fz=p.z-Z;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);
 F r=0;for(int i=0;i<8;i++){int a=i&1,b=(i>>1)&1,c=i>>2;r+=hash1(X+a,Y+b,Z+c)*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz);}return r;}
static inline F fbm(V p,int o=4){F a=.5,s=0,n=0;for(int i=0;i<o;i++){s+=a*vnoise(p);n+=a;a*=.5;p=p*2.03f+V(17.1f,9.2f,3.3f);}return s/n;}
// distance to the borders between random cells: cracks, cobbles
static inline F cells(F x,F y,F &id){int X=(int)floorf(x),Y=(int)floorf(y);F d1=9,d2=9;id=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){F cx=X+i+.15f+.7f*hash1(X+i,Y+j,7),cy=Y+j+.15f+.7f*hash1(X+i,Y+j,13);F d=hypotf(cx-x,cy-y);if(d<d1){d2=d1;d1=d;id=hash1(X+i,Y+j,29);}else if(d<d2)d2=d;}return d2-d1;}
static inline F sdBox(V p,V b,F r=0){V q(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);F o=len(V(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0)));return o+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}
static inline F sdEll(V p,V r){V a(p.x/r.x,p.y/r.y,p.z/r.z),b(a.x/r.x,a.y/r.y,a.z/r.z);F k0=len(a),k1=len(b);return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
static inline F sdCap(V p,V a,V b,F r1,F r2){V pa=p-a,ba=b-a;F h=sat(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mixf(r1,r2,h);}
static inline F sdCyl(V p,F r,F h){F d=hypotf(p.x,p.y)-r,e=fabsf(p.z)-h;return fminf(fmaxf(d,e),0)+hypotf(fmaxf(d,0),fmaxf(e,0));}
// gable roof: ridge along x, half width w (y), height h, half length l
static inline F sdGable(V p,F l,F w,F h){F n=1/hypotf(w,h);F s=(fabsf(p.y)*h+p.z*w-w*h)*n;return fmaxf(fmaxf(s,-p.z),fabsf(p.x)-l);}
static inline F smin(F a,F b,F k){F h=sat(.5f+.5f*(b-a)/k);return mixf(b,a,h)-k*h*(1-h);} static inline F smax(F a,F b,F k){return -smin(-a,-b,k);}
static inline V hex(unsigned c){auto g=[](F v){return powf(v/255,2.2f);};return V(g((c>>16)&255),g((c>>8)&255),g(c&255));}
struct Light{V p;V c;F r;};
struct Mat{V a;V e;F gloss;Mat():a(.2,.2,.2),e(0,0,0),gloss(0){}};
// provided by the scene
extern unsigned long long VIS,OCC;
F map(V p,unsigned long long g,int &m);
Mat material(int m,V p,V n);
extern std::vector<Light> LIGHTS; extern bool SPR; extern V MOON;
static const F KX=32,KY=16,KZ=39.2f;
static const V VIEW=norm(V(1,1,.8165f));
// a second camera: a person standing (or lying) in the village
static bool PERSP=false;static V CO,CR,CU,CF;static F CFL=500,FARZ=60;int tagOf(int m,V p);
static void lookAt(V o,V t,F f){PERSP=true;CO=o;CF=norm(t-o);CR=norm(V(-CF.y,CF.x,0));CU=norm(V(0,0,1)-CF*CF.z);CFL=f;}
struct Px{V sk,gd,mo,lp,em;F a,d;V n;int m;Px():a(0),d(0),m(-1){}};
static F softShadow(V p,V l,F maxt){F r=1,t=.06f;for(int i=0;i<34&&t<maxt;i++){int m;F d=map(p+l*t,OCC,m);if(d<.004f)return 0;r=fminf(r,9*d/t);t+=clampf(d,.05f,.7f);}return sat(r);}
static Px trace(F sx,F sy,F zmax){
 F bx=(sx/KX+sy/KY)*.5f,by=(sy/KY-sx/KX)*.5f;V o=V(bx,by,0)+VIEW*(zmax/VIEW.z);V d=VIEW*-1;F t=0;Px r;F tm=(zmax+.9f)/VIEW.z;int m=0;bool hit=false;if(PERSP){o=CO;d=norm(CF*CFL+CR*sx-CU*sy);tm=FARZ;}
 for(int i=0;i<(PERSP?620:190)&&t<tm;i++){V x=o+d*t;if(PERSP&&x.z>9&&d.z>0)break;F q=map(x,VIS,m);if(q<(PERSP?.0012f+.0009f*t:.003f)){hit=true;break;}t+=q*(PERSP?.72f:.8f);}
 if(!hit||(SPR&&m==0))return r;V p=o+d*t;const F e=PERSP?.004f+.0009f*t:.008f;int k;V n=norm(V(map(p+V(e,0,0),VIS,k)-map(p-V(e,0,0),VIS,k),map(p+V(0,e,0),VIS,k)-map(p-V(0,e,0),VIS,k),map(p+V(0,0,e),VIS,k)-map(p-V(0,0,e),VIS,k)));
 Mat M=material(m,p,n);F ao=0;{F w=1,W=0;for(int i=1;i<=5;i++){F h=.025f*i*i+.03f;int j;F q=map(p+n*h,OCC,j);ao+=w*sat(q/h);W+=w;w*=.8f;}ao/=W;ao=sat(mixf(-.2f,1,ao));}
 F nl=dot(n,MOON);F sh=nl>0?softShadow(p+n*.025f,MOON,9):0;
 r.sk=M.a*((.5f+.5f*n.z)*ao);r.gd=M.a*((.5f-.5f*n.z)*ao);r.mo=M.a*(sat(nl)*sh);
 if(M.gloss>0){V hv=norm(MOON+(PERSP?d*-1:VIEW));F g=powf(sat(dot(n,hv)),18)*M.gloss;r.mo=r.mo+V(1,1,1)*(g*sh);}
 for(auto&L:LIGHTS){V v=L.p-p;F q=len(v);if(q>L.r)continue;V u=v*(1/fmaxf(q,.01f));F nd=sat(dot(n,u)*.7f+.3f);F at=1-q/L.r;at*=at;r.lp=r.lp+M.a*L.c*(nd*at*mixf(.35f,1,ao));if(PERSP&&M.gloss>1.5f){F sp=powf(sat(dot(n,norm(u-d))),34)*M.gloss*.45f*at;r.lp=r.lp+L.c*sp;}}
 r.em=M.e;r.a=1;r.d=PERSP?-6*logf(fmaxf(t,.01f)):dot(p,VIEW);r.n=n;r.m=PERSP?tagOf(m,p):m;return r;}
static const int CH=21;
static void render(const char*out,int x0,int y0,int w,int h,int ss,F zmax){
 std::vector<F> buf((size_t)w*h*CH);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){Px s;F wt=0;int mm=-1;for(int j=0;j<ss;j++)for(int i=0;i<ss;i++){Px q=trace(x0+x+(i+.5f)/ss,y0+y+(j+.5f)/ss,zmax);if(q.a>0){s.sk=s.sk+q.sk;s.gd=s.gd+q.gd;s.mo=s.mo+q.mo;s.lp=s.lp+q.lp;s.em=s.em+q.em;s.d+=q.d;s.n=s.n+q.n;mm=q.m;wt+=1;}}
  F*o=&buf[((size_t)y*w+x)*CH];F k=wt>0?1/wt:0;V n=norm(s.n);V L[5]={s.sk*k,s.gd*k,s.mo*k,s.lp*k,s.em*k};for(int i=0;i<5;i++){o[i*3]=L[i].x;o[i*3+1]=L[i].y;o[i*3+2]=L[i].z;}
  o[15]=wt/(ss*ss);o[16]=s.d*k;o[17]=n.x;o[18]=n.y;o[19]=n.z;o[20]=(F)mm;}
 FILE*f=fopen(out,"wb");int hd[4]={w,h,x0,y0};fwrite(hd,4,4,f);fwrite(buf.data(),4,buf.size(),f);fclose(f);}
