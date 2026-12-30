// The opening scene seen from very close: the ground you wake on, a beetle, your two hands.
#include "engine.h"
int tagOf(int m,V){return m;}
typedef unsigned long long U;U VIS=1,OCC=1;std::vector<Light> LIGHTS;bool SPR=false;V MOON=norm(V(.2f,1,.42f));
enum{E_SOIL=300,E_TURF=301,E_PEB=310,E_LEAF,E_STEM,E_TWIG,E_CAPM,E_SHROOM,E_MOSS,E_ROOT,B_BODY=320,B_WING,B_LEG,B_HEAD,H_SKIN=330,H_RUNE,H_LINEN,H_COAT,H_RED,H_CORD};
static int WHAT=1;static F STEP=0;
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static inline V tone(V a,V b,F t){return mixv(a,b,sat(t));}
// ── the ground: 1 unit is a hand's breadth, y runs away from the eye ──
static F path(F x){return 2.45f+.10f*sinf(x*1.1f);}
static F soil(F x,F y){F far=smooth(3.1f,4.4f,y+.35f*(vnoise(V(x*1.1f,y,3))-.5f));F tr=expf(-(y-path(x))*(y-path(x))*14);
 F h=.30f*(fbm(V(x*.55f,y*.55f,1),2)-.5f)+(.17f*(fbm(V(x*2.1f,y*2.1f,2),3)-.5f)+.050f*(vnoise(V(x*9,y*9,5))-.5f)+.020f*(vnoise(V(x*23,y*23,6))-.5f))*(1-.75f*tr);
 F id;F c=cells(x*2.3f+.4f*vnoise(V(x*3,y*3,8)),y*2.3f,id);h+=.075f*(1-tr*.9f)*smooth(0,.35f,c)*(id-.25f);return h+.16f*far-.10f*tr*.5f;}
static F ground(V p,int&m){F d=1e3;m=0;if(p.z>.75f)d=p.z-.55f;else{d=(p.z-soil(p.x,p.y))*.62f;m=p.y>3.3f+.5f*(vnoise(V(p.x*1.3f,p.y*1.3f,4))-.5f)?E_TURF:E_SOIL;}
 // pebbles
 int X=(int)floorf(p.x/.55f),Y=(int)floorf(p.y/.55f);if(p.z<.7f)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=X+i,b=Y+j;F h=hash1(a,b,31);if(h>(b>5?.10f:.34f))continue;F cx=(a+.2f+.6f*hash1(a,b,32))*.55f,cy=(b+.2f+.6f*hash1(a,b,33))*.55f;if(fabsf(cy-path(cx))<.22f)continue;F r=.035f+.10f*hash1(a,b,34)*hash1(a,b,35);F q=hash1(a,b,36)*6.28f;V v=p-V(cx,cy,soil(cx,cy)+r*.22f);v=V(v.x*cosf(q)+v.y*sinf(q),v.y*cosf(q)-v.x*sinf(q),v.z);U1((sdEll(v,V(r*1.35f,r,r*.72f))-.18f*r*(vnoise(p*9.f)-.5f))*.8f,E_PEB,d,m);}
 // fallen birch leaves, curled at the edge
 static const F L[][5]={{-1.05f,1.62f,.20f,.5f,.09f},{1.45f,2.98f,.24f,2.6f,.11f},{-2.35f,2.95f,.24f,5.6f,.12f},{1.75f,1.80f,.20f,3.4f,.08f}};
 for(auto&l:L){V v=p-V(l[0],l[1],soil(l[0],l[1])+l[4]);if(len(v)>.6f+d)continue;F c=cosf(l[3]),s=sinf(l[3]);{F ta=.62f+.25f*sinf(l[3]*3),ct=cosf(ta),st=sinf(ta);v=V(v.x,v.y*ct+v.z*st,v.z*ct-v.y*st);}v=V(v.x*c+v.y*s,v.y*c-v.x*s,v.z);F R=l[2];F u=v.x/R,w=v.y/R;F half=.70f*(1-u*u)*(.75f-.25f*u)+.035f*sinf(u*26);F z=.34f*R*w*w+.22f*R*u*u-.05f*R;F e=fmaxf(fabsf(w)-half,fabsf(u)-1)*R;U1(fmaxf(e,fabsf(v.z-z)-.007f)*.6f,E_LEAF,d,m);U1(sdCap(v,V(R*.9f,0,.17f*R),V(R*1.5f,.05f*R,.42f*R),.010f,.008f),E_STEM,d,m);}
 // a twig, a root
 {F z=soil(-.55f,3.0f)+.05f;U1(smin(sdCap(p,V(-1.35f,3.18f,z),V(.25f,2.98f,z+.05f),.036f,.024f),sdCap(p,V(-.45f,3.06f,z+.02f),V(-.12f,3.24f,z+.20f),.022f,.012f),.03f)-.006f*sinf(p.x*40),E_TWIG,d,m);}
 {F t=p.x-1.2f;F zz=.05f+.08f*sinf(t*1.7f);V v(0,p.y-1.55f-.10f*sinf(t*2.3f),p.z-zz-soil(p.x,1.55f)*.3f);if(t>-.2f&&t<3)U1((hypotf(v.y,v.z)-.045f-.012f*vnoise(p*12.f))*.6f,E_ROOT,d,m);}
 // three small mushrooms by the turf
 static const F S[][4]={{2.02f,3.32f,.40f,.155f},{2.32f,3.22f,.26f,.105f},{1.80f,3.18f,.19f,.080f}};
 for(auto&s:S){F z=soil(s[0],s[1]);V v=p-V(s[0],s[1],z);if(len(v-V(0,0,s[2]*.6f))>.6f+d)continue;U1(sdCap(v,V(0,0,-.05f),V(.02f,0,s[2]),s[3]*.20f,s[3]*.15f),E_SHROOM,d,m);V c=v-V(.02f,0,s[2]);F e=sdEll(c,V(s[3],s[3],s[3]*.78f));U1(smax(e,-c.z-.012f,.02f),E_CAPM,d,m);}
 return d;}
// ── the beetle, walking along +x, standing at the origin ──────────────
static F beetle(V p,int&m){F d=1e3;m=0;F sc=.92f;p=p*(1/sc);
 F el=sdEll(p-V(-.055f,0,.085f),V(.150f,.090f,.072f));el=smax(el,-(p.z-.045f),.015f);F seam=.007f*expf(-fabsf(p.y)*160);F rib=.0022f*sinf(fabsf(p.y)*330)*smooth(.02f,.05f,p.z-.05f);U1((el+seam+rib)*.8f,B_WING,d,m);
 U1(sdEll(p-V(-.05f,0,.055f),V(.140f,.080f,.036f)),B_BODY,d,m);F th=sdEll(p-V(.115f,0,.083f),V(.050f,.070f,.042f));U1(th+.004f*expf(-fabsf(p.y)*140),B_BODY,d,m);U1(sdEll(p-V(.180f,0,.075f),V(.036f,.036f,.026f)),B_HEAD,d,m);
 for(int s=-1;s<2;s+=2){U1(len(p-V(.192f,s*.030f,.084f))-.009f,B_LEG,d,m);U1(sdCap(p,V(.205f,s*.014f,.070f),V(.240f,s*.008f,.056f),.009f,.004f),B_LEG,d,m);
  V a(.200f,s*.022f,.088f),b(.262f,s*(.075f+.012f*sinf(STEP*2+s)),.135f),c(.335f,s*(.120f+.02f*sinf(STEP*2+s)),.115f);U1(sdCap(p,a,b,.0065f,.0050f),B_LEG,d,m);U1(sdCap(p,b,c,.0050f,.0038f),B_LEG,d,m);
  for(int i=0;i<3;i++){F ph=STEP+((i+(s>0))%2)*3.14159f;F fx=.045f*cosf(ph),up=.040f*fmaxf(0,sinf(ph));static const F bx[3]={.120f,.030f,-.055f},ox[3]={.095f,.0f,-.120f},oy[3]={.150f,.185f,.165f};V h(bx[i],s*.060f,.060f),k(bx[i]+ox[i]*.45f+fx*.4f,s*(oy[i]*.66f),.118f+up*.6f),f(bx[i]+ox[i]+fx,s*oy[i],.006f+up);U1(sdCap(p,h,k,.0135f,.0095f),B_LEG,d,m);U1(sdCap(p,k,f,.0090f,.0060f),B_LEG,d,m);U1(sdCap(p,f,f+V(.030f,s*.008f,0),.0060f,.0040f),B_LEG,d,m);}}
 return d*sc*.9f;}
// ── a hand, palm to the viewer (+y), fingers up; thumb on the -x side ──
struct Fin{V a,b,c,e;F r;};static Fin FN[4];static V T0,T1,T2,T3;
static void setHand(){static const F bx[4]={-.158f,-.053f,.052f,.150f},bz[4]={.455f,.480f,.462f,.405f},ln[4]={.405f,.455f,.420f,.325f},sp[4]={-.13f,-.03f,.055f,.17f},cu[4]={.16f,.20f,.27f,.33f},rr[4]={.0510f,.0525f,.0495f,.0425f};
 for(int i=0;i<4;i++){F q=cu[i],s=sp[i];V p(bx[i],.0f,bz[i]);F L[3]={.45f,.30f,.25f};V k[4];k[0]=p;F an=q*.6f;for(int j=0;j<3;j++){V dir(sinf(s)*cosf(an),sinf(an),cosf(s)*cosf(an));k[j+1]=k[j]+dir*(ln[i]*L[j]);an+=q*(j?1.0f:1.25f);}FN[i]={k[0],k[1],k[2],k[3],rr[i]};}
 T0=V(-.115f,.035f,.100f);T1=V(-.235f,.075f,.250f);T2=V(-.315f,.105f,.375f);T3=V(-.350f,.125f,.480f);}
static F hand(V p,int&m){F d=1e3;m=0;if(p.x<-1||p.x>1)return 1;
 F q=p.z-.24f;F w=.198f+.018f*smooth(-.1f,.2f,q)-.055f*smooth(-.10f,-.30f,q);V c(p.x-.0f,p.y,q);
 F b=sdBox(c,V(w,.066f,.245f),.064f);b=smin(b,sdEll(p-V(-.105f,.040f,.150f),V(.105f,.074f,.165f)),.06f);b=smin(b,sdEll(p-V(.112f,.032f,.150f),V(.082f,.066f,.180f)),.06f);
 for(int i=0;i<4;i++)b=smin(b,sdEll(p-V(FN[i].a.x*.97f,.036f,FN[i].a.z-.045f),V(.050f,.044f,.050f)),.035f);b=smax(b,-sdEll(p-V(.0f,.155f,.265f),V(.125f,.105f,.150f)),.07f);
 b=smin(b,sdCap(V(p.x,p.y*1.28f,p.z),V(0,-.01f,.06f),V(.015f,-.03f,-.75f),.108f,.128f),.07f);
 for(int i=0;i<4;i++){auto&f=FN[i];F e=smin(sdCap(p,f.a-V(0,0,.05f),f.b,f.r*1.10f,f.r*.98f),sdCap(p,f.b,f.c,f.r*.98f,f.r*.92f),.012f);e=smin(e,sdCap(p,f.c,f.e,f.r*.94f,f.r*.80f),.012f);
  e=smin(e,len(p-(f.c*.45f+f.e*.55f)-V(0,.012f,0))-f.r*.86f,.02f);e=smin(e,len(p-(f.a*.5f+f.b*.5f)-V(0,.012f,0))-f.r*1.02f,.02f);b=smin(b,e,.024f);}
 {F e=smin(sdCap(p,T0,T1,.088f,.066f),sdCap(p,T1,T2,.064f,.054f),.02f);e=smin(e,sdCap(p,T2,T3,.056f,.042f),.012f);e=smin(e,len(p-(T2*.45f+T3*.55f)-V(.006f,.012f,0))-.050f,.02f);b=smin(b,e,.05f);}
 F grain=.0016f*(vnoise(p*46.f)-.5f);
 auto line=[&](V a,V e,V k,F wd){F t=sat(dot(p-a,e-a)/dot(e-a,e-a));V o=mixv(mixv(a,k,t),mixv(k,e,t),t);return expf(-powf(hypotf(p.x-o.x,p.z-o.z)/wd,2));};
 F cr=0;if(p.y>-.01f){cr=fmaxf(cr,line(V(-.165f,0,.345f),V(-.020f,0,.060f),V(.010f,0,.285f),.0075f));cr=fmaxf(cr,.9f*line(V(-.165f,0,.350f),V(.140f,0,.245f),V(.0f,0,.330f),.0070f));cr=fmaxf(cr,.9f*line(V(.180f,0,.345f),V(-.060f,0,.425f),V(.03f,0,.350f),.0070f));cr=fmaxf(cr,.7f*line(V(-.10f,0,.005f),V(.10f,0,.0f),V(0,0,.014f),.0075f));
  for(int i=0;i<4;i++){auto&f=FN[i];for(int j=0;j<3;j++){V k=j==0?f.a+V(0,0,.012f):j==1?f.b:f.c;F u=fabsf(p.x-k.x)/f.r;if(u<1.2f)cr=fmaxf(cr,(j?1.f:.8f)*expf(-powf((p.z-k.z+.006f*u)/.0065f,2)));}}
  {V u=norm(T3-T1);F q2=dot(p-T2,u);F r=len(p-T2-u*q2);if(r<.08f)cr=fmaxf(cr,expf(-powf(q2/.007f,2)));}}
 U1((b+.0085f*cr+grain)*.72f,H_SKIN,d,m);
 // linen cuff, rolled sleeve with red stitching
 {F t=-p.z;F a=hypotf(p.x*.92f-.015f,(p.y+.03f)*1.18f);F wob=.010f*sinf(atan2f(p.y,p.x)*7+p.z*20)+.012f*(vnoise(p*11.f)-.5f);U1(fmaxf(fabsf(a-.158f-wob-.10f*fmaxf(0,t-.30f))-.012f,fmaxf(.255f+.018f*sinf(p.x*17)-t,t-.60f))*.7f,H_LINEN,d,m);
  F roll=hypotf(a-.178f-wob,(t-.400f)*.72f)-.040f;U1(roll*.7f,H_COAT,d,m);F sl=fmaxf(fabsf(a-.186f-wob-.10f*fmaxf(0,t-.4f))-.020f,.40f-t);U1(sl*.7f,H_COAT,d,m);
  F z=t-.470f;F st=fmaxf(fabsf(a-.208f-wob-.10f*fmaxf(0,t-.4f))-.006f,fabsf(z)-.018f);U1(st*.7f,H_RED,d,m);}
 return d;}
static F GAP=.83f;static V local(V p,int&side){side=p.x>0;V q=p;if(side){q.x=GAP-p.x;}else q.x=p.x+GAP;F a=side?.07f:.10f;q=V(q.x*cosf(a)-q.z*sinf(a),q.y,q.x*sinf(a)+q.z*cosf(a));return q;}
F map(V p,U,int&m){if(WHAT==1)return ground(p,m);if(WHAT==2)return beetle(p,m);int s;V q=local(p,s);F d=hand(q,m);return d;}
static F runeLine(F x,F z){F r=hypotf(x,z),a=atan2f(z,x);F d=fminf(fabsf(r-.108f)-.0062f,fabsf(r-.050f)-.0052f);F k=fractf(a*4/6.28318f+.5f)-.5f;d=fminf(d,fmaxf(fabsf(k)*r*1.5708f-.0056f,fmaxf(.050f-r,r-.140f)));F j=fractf(a*4/6.28318f)-.5f;d=fminf(d,fmaxf(fabsf(j)*r*1.5708f-.0050f,fmaxf(.064f-r,r-.096f)));d=fminf(d,hypotf(fabsf(j)*r*1.5708f,r-.128f)-.0075f);return fminf(d,r-.014f);}
Mat material(int m,V p,V n){Mat M;F t=vnoise(p*13.f);switch(m){
 case E_SOIL:case E_TURF:{F k=.30f+.5f*(fbm(V(p.x*3.1f,p.y*3.1f,7),3)-.5f)+2.2f*(p.z-soil(p.x,p.y)*0-.02f)*.5f+.35f*(vnoise(V(p.x*31,p.y*31,9))-.5f);V c=tone(hex(0x33231a),hex(0x9a7350),floorf(sat(k)*9)/9.f);if(vnoise(V(p.x*44,p.y*44,3))>.80f)c=c*1.35f;if(m==E_TURF)c=mixv(c,tone(hex(0x26301a),hex(0x5c6a34),t),.65f);F id;F s=cells(p.x*7,p.y*7,id);if(id>.965f&&s>.14f)c=tone(hex(0x5a4c3c),hex(0x94805e),t);M.a=c;return M;}
 case E_PEB:{F h=hash1((int)floorf(p.x/.55f),(int)floorf(p.y/.55f),40);M.a=mixv(hex(0x6d675f),hex(h<.4f?0x94866c:h<.7f?0x7c8288:0xa79a86),.6f)*(.8f+.4f*t);M.gloss=.12f;return M;}
 case E_LEAF:{F v=vnoise(p*V(8,8,8));V c=tone(hex(0x8a3e16),hex(0xd8922e),.1f+v);if(vnoise(p*19.f)>.72f)c=c*.42f;if(fractf((p.x+p.z)*13)<.16f)c=c*1.3f;M.a=c;M.e=c*.10f;return M;}
 case E_STEM:M.a=hex(0x8a5a2a);return M;case E_TWIG:M.a=tone(hex(0x3a2a20),hex(0x8a7258),t);return M;case E_ROOT:M.a=tone(hex(0x3c281a),hex(0x7a5838),t);return M;
 case E_SHROOM:M.a=hex(0xd8ccb0)*(.8f+.3f*t);return M;case E_CAPM:M.a=tone(hex(0x7a4322),hex(0xb87842),t);M.gloss=.35f;return M;
 case B_WING:M.a=tone(hex(0x1a1c34),hex(0x5a54a8),.35f+.65f*n.z)*(.8f+.3f*t);M.gloss=1.6f;return M;case B_BODY:M.a=tone(hex(0x16172a),hex(0x43408a),.4f+.4f*n.z);M.gloss=1.2f;return M;case B_HEAD:M.a=hex(0x15151f);M.gloss=.8f;return M;case B_LEG:M.a=hex(0x1c1a22);M.gloss=.6f;return M;
 case H_LINEN:M.a=hex(0xcfc2a2)*(.75f+.3f*t)*(fractf(p.x*60)<.2f?.93f:1.f);return M;case H_COAT:M.a=hex(0x55402c)*(.75f+.5f*vnoise(p*V(40,40,14)));return M;case H_RED:{int s;V q=local(p,s);F u=fractf(atan2f(q.y,q.x)*14/6.28318f)-.5f;M.a=fabsf(u)<.36f?hex(0xb03230):hex(0x55402c);return M;}
 case H_SKIN:{int s;V q=local(p,s);V c=hex(0xc98f68);c=c*(.90f+.22f*vnoise(q*7.f));F red=0;for(auto&f:FN)red=fmaxf(red,expf(-powf(len(q-f.e)/.07f,2)));red=fmaxf(red,expf(-powf(len(q-T3)/.07f,2)));red=fmaxf(red,.7f*expf(-powf(len(q-V(.115f,.09f,.13f))/.10f,2)));red=fmaxf(red,.6f*expf(-powf(len(q-V(-.11f,.10f,.15f))/.10f,2)));c=mixv(c,hex(0xbd6f54),.45f*red);
  F dirt=fbm(q*V(6.5f,6.5f,5.0f)+V(s*9.f,0,2),4)+.13f*red;F th=s?.70f:.585f;if(q.z<.95f){F k=smooth(th,th+.10f,dirt);k=fmaxf(k,s?0:.8f*smooth(.62f,.70f,vnoise(q*30.f))*smooth(.50f,.56f,dirt));c=mixv(c,hex(0x4a3222),.80f*k);}
  if(!s){V a(-.105f,0,.395f),b(.075f,0,.085f);F u=dot(q-a,b-a)/dot(b-a,b-a);V o=a+(b-a)*sat(u);F w=.0135f*(1-.5f*fabsf(2*sat(u)-1))+.004f*(vnoise(q*28.f)-.5f);F r=hypotf(q.x-o.x-.010f*sinf(u*6),q.z-o.z);if(q.y>0&&u>-.02f&&u<1.02f){if(r<w)c=hex(0x8f3326);else if(r<w+.012f)c=mixv(c,hex(0xe0a084),.55f);F k=fabsf(fractf(u*7)-.5f);if(r<w+.024f&&k<.055f)c=hex(0x7a3a2c);}}
  else if(q.y>-.02f){F x=q.x-.0f,z=q.z-.262f;F l=runeLine(x,z);F r=hypotf(x,z);if(l<0)M.e=V(3.2f,1.9f,.62f);else M.e=V(1.35f,.52f,.10f)*(.75f*expf(-l/.020f)+.26f*expf(-powf(r/.17f,2)));}
  M.a=c;return M;}}
 return M;}
int main(int c,char**v){ // out what x0 y0 w h ss  cam(7)  [step]
 WHAT=atoi(v[2]);F E[7];for(int i=0;i<7;i++)E[i]=atof(v[8+i]);STEP=c>15?atof(v[15]):0;setHand();FARZ=WHAT==1?26:14;lookAt(V(E[0],E[1],E[2]),V(E[3],E[4],E[5]),E[6]);
 if(WHAT==3){MOON=norm(V(-.35f,-.25f,.85f));V r(GAP-.0f+.018f,.0f,.262f);LIGHTS.push_back({r+V(0,.30f,0),V(1.7f,.80f,.22f),1.5f});LIGHTS.push_back({r+V(0,.55f,.05f),V(1.0f,.46f,.13f),2.9f});}
 if(WHAT==2){SPR=true;MOON=norm(V(.35f,.75f,.60f));}
 render(v[1],atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),atoi(v[7]),3);return 0;}
