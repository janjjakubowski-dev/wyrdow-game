// Seven faces for the woodcuts: sculpted here, engraved in portrait.py
#define PS 1.02f
#include "engine_p.h"
int tagOf(int m,V){return m;}
typedef unsigned long long U; U VIS=1,OCC=1; std::vector<Light> LIGHTS; bool SPR=false;
static const V R_=norm(V(1,-1,0)),F_=VIEW,U_=norm(V(-1,-1,2.4495f));
static const V C0(0,0,3);
V MOON=norm(R_*-.50f+U_*.62f+F_*.72f);
enum{K_SKIN,K_HAIR,K_CLOTH,K_HAT,K_LINEN,K_EYE,K_DARK,K_METAL,K_BEARD,K_ACC,K_LIP};
int CHR=0;enum{SRULIK,GOLDA,CYLA,HANA,MENDEL,VOSK,PIN,BABA,ZUZKA,EZRA,MARTA,IBBUR,JOZEF,BREL};
struct Fc{F age,jaw,cheek,nose,noseW,brow,browT,open,smile,yaw,pitch,wid,lip;};
static const Fc FC[14]={
 {.95f,.94f,.9f,1.18f,1.1f,1.15f,-.06f,.66f,-.02f,.30f,-.06f,.96f,.8f},
 {.50f,.84f,1.06f,.92f,.84f,.42f,.05f,.78f,.02f,.30f,.03f,.97f,1.0f},
 {.32f,.96f,1.16f,.90f,.92f,.55f,-.07f,.84f,-.03f,.26f,.03f,1.04f,1.1f},
 {.26f,.92f,1.28f,.84f,.86f,.40f,.07f,.80f,.09f,.28f,.04f,1.03f,1.2f},
 {0,.74f,1.22f,.52f,.74f,.30f,.12f,1.05f,.015f,.26f,.0f,1.05f,.80f},
 {.24f,.82f,.92f,.98f,.74f,.45f,-.04f,.60f,-.02f,.14f,.05f,.92f,.85f},
 {.0f,.80f,1.0f,.92f,.82f,.42f,.13f,1.0f,-.01f,.30f,-.04f,.94f,.85f},
 {.92f,1.0f,1.10f,1.16f,1.05f,.80f,-.10f,.60f,-.06f,.26f,-.02f,1.03f,.75f},
 {0,.72f,1.20f,.50f,.72f,.26f,.15f,1.14f,.012f,.20f,.02f,1.02f,.85f},
 {.80f,.92f,1.06f,1.05f,1.05f,.85f,.06f,.66f,.05f,.30f,-.10f,.98f,.8f},
 {.45f,.90f,1.15f,.95f,.90f,.50f,-.05f,.82f,.05f,.28f,.02f,1.0f,1.05f},
 {.45f,.90f,1.15f,.95f,.90f,.40f,.05f,.30f,.0f,.02f,.0f,1.0f,.95f},
 {1.0f,.90f,.88f,1.16f,1.12f,1.10f,.02f,.42f,.0f,.30f,-.13f,.95f,.8f},
 {.15f,.78f,.84f,1.02f,.72f,.30f,.03f,.98f,.03f,.12f,.03f,.90f,.75f}};
static F ES(){return CHR==MENDEL||CHR==ZUZKA?1.34f:CHR==BABA||CHR==JOZEF||CHR==EZRA?1.02f:CHR==BREL?1.06f:CHR==MENDEL?1.34f:CHR==PIN?1.12f:CHR==VOSK?1.0f:CHR==SRULIK?1.0f:1.12f;}
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static V loc(V w){V q=w-C0;return V(dot(q,R_),dot(q,U_),dot(q,F_));}
static V ry(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x*c-p.z*s,p.y,p.x*s+p.z*c);} static V rx(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);} static V rz(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x*c+p.y*s,-p.x*s+p.y*c,p.z);}
static F tilt(){if(CHR==ZUZKA)return .07f;if(CHR==JOZEF)return -.05f;return CHR==MENDEL?.26f:CHR==PIN?-.09f:CHR==GOLDA?.06f:0;}
static V headL(V p){V q=p-V(0,.10f,0);q=rz(q,tilt());q=ry(q,FC[CHR].yaw);q=rx(q,FC[CHR].pitch);return q;}
static F face(V q,int&id){const Fc&f=FC[CHR];V a(fabsf(q.x),q.y,q.z);F d=sdEll(q-V(0,.14f,-.04f),V(.485f*f.wid,.60f,.58f));d=smin(d,sdEll(q-V(0,-.27f,.10f),V(.36f*f.jaw,.40f,.40f)),.20f);
 d=smin(d,sdEll(a-V(.27f*f.wid,-.07f,.30f),V(.17f,.15f,.16f)*f.cheek),.13f);
 d=smin(d,sdCap(a,V(.05f,.185f+.02f*f.browT,.52f),V(.33f,.20f+f.browT,.40f),.060f*f.brow,.045f*f.brow),.06f);
 d=smax(d,-sdEll(a-V(.195f,.065f,.60f),V(.135f,.085f,.13f)*sqrtf(ES())),.07f);
 F nl=f.nose;F no=sdCap(q,V(0,.15f,.50f),V(0,.02f-.13f*nl,.585f+.075f*nl),.050f,.066f*f.noseW);if(CHR==SRULIK||CHR==BABA||CHR==JOZEF)no=smin(no,sdEll(q-V(0,.02f,.60f),V(.045f,.07f,.06f)),.05f);no=smin(no,sdEll(a-V(.070f*f.noseW,.015f-.145f*nl,.545f+.03f*nl),V(.050f,.045f,.055f)),.035f);no=smax(no,-sdEll(a-V(.045f*f.noseW,-.03f-.155f*nl,.60f+.03f*nl),V(.022f,.03f,.028f)),.015f);d=smin(d,no,.055f);
 F my=-.335f+.02f*(1-nl);F sm=f.smile*a.x*a.x*9;d=smin(d,sdEll(q-V(0,my,.46f),V(.17f,.10f,.09f)),.07f);
 F up=sdCap(a,V(0,my+.026f,.545f),V(.135f,my+.010f+sm*.0f+(f.smile+.022f)*.6f,.475f),.034f*f.lip,.012f),lo=sdCap(a,V(0,my-.036f,.535f),V(.115f,my-.010f+(f.smile+.022f)*.6f,.475f),.040f*f.lip,.014f);F lp=fminf(up,lo);if(lp<d+.003f){id=K_LIP;}d=smin(d,lp,.018f);
 {F g=sdCap(a,V(0,my-.004f,.585f),V(.150f,my+.0f+(f.smile+.022f)*.8f,.500f),.010f,.012f);d=smax(d,-g,.010f);if(g<.007f&&a.x<.150f)id=K_DARK;}
 d=smin(d,sdEll(q-V(0,-.565f,.36f),V(.14f*f.jaw,.10f,.12f)),.10f);
 // age: folds from nose to mouth, brow lines, bags
 if(f.age>.2f){F k=f.age;d+=.030f*k*smooth(.035f,0,sdCap(a,V(.105f,-.10f,.56f),V(.215f,-.36f,.42f),.004f,.004f));for(int i=0;i<3;i++){F y=.33f+.075f*i;d+=.016f*k*smooth(.022f,0,fabsf(q.y-y-.02f*sinf(q.x*9+i)))*smooth(.36f,.24f,a.x)*(q.z>.2f);}d+=.022f*k*smooth(.025f,0,sdCap(a,V(.10f,-.035f,.52f),V(.29f,-.015f,.42f),.004f,.004f));for(int i=0;i<3;i++)d+=.016f*k*smooth(.016f,0,sdCap(a,V(.345f,.06f,.36f),V(.44f,.13f-.07f*i,.24f),.003f,.003f));if(k>.8f)d=smax(d,-sdEll(a-V(.34f,-.26f,.30f),V(.11f,.16f,.08f)),.12f);}
 // ears
 {V e=a-V(.485f*f.wid,.02f,-.02f);F ea=sdEll(rz(e,-.15f),V(.055f,.145f,.10f));ea=smax(ea,-sdEll(e-V(.045f,.01f,.03f),V(.04f,.09f,.055f)),.02f);d=smin(d,ea,.03f);}
 return d;}
F map(V w,U,int&m){V p=loc(w);const Fc&f=FC[CHR];m=0;F d=1e3;V q=headL(p);V a(fabsf(q.x),q.y,q.z);int id=K_SKIN;
 F fd=face(q,id);U1(fd,id,d,m);
 // eyes
 {V c(.195f,.060f,.405f);V e=(a-c)*(1/ES());F ball=(len(e)-.108f)*ES();F lid=(len(e)-.128f)*ES();F o=f.open;F ul=.020f+.050f*o-.35f*e.x*e.x-.10f*f.browT*(e.x),ll=-.052f*o-.010f+.3f*e.x*e.x;F u=fmaxf(lid,ul-e.y),l=fmaxf(lid,e.y-ll);U1(ball,K_EYE,d,m);F ld=fminf(u,l);if(ld<d){d=ld;m=K_SKIN;}
  // brows
  F bt=f.browT;F br=sdCap(a,V(.075f,.215f+.02f*bt,.565f),V(.23f,.262f+.8f*bt,.500f),.026f*f.brow+.004f,.024f*f.brow);br=fminf(br,sdCap(a,V(.23f,.262f+.8f*bt,.500f),V(.345f,.215f+bt,.385f),.022f*f.brow,.010f));U1(br-.008f*sinf(q.x*90+q.y*60),K_HAIR,d,m);}
 // neck, shoulders, clothes
 F nk=sdCap(p,V(0,-.42f,-.10f),V(0,-1.0f,-.14f),.245f*(CHR==MENDEL||CHR==PIN||CHR==ZUZKA?.80f:1),.25f*(CHR==MENDEL||CHR==PIN||CHR==ZUZKA?.80f:1));U1(nk,K_SKIN,d,m);
 F sw=(CHR==MENDEL||CHR==ZUZKA?.68f:CHR==BABA?1.04f:CHR==PIN?.78f:CHR==CYLA?1.0f:.90f);F sh=sdEll(p-V(0,-1.32f,-.12f),V(sw,.52f,.44f));sh=smin(sh,sdCap(p,V(-.30f,-.92f,-.14f),V(.30f,-.92f,-.14f),.17f,.17f),.18f);
 V ap(fabsf(p.x),p.y,p.z);
 auto hair=[&](F grow,F front,F back){F h=sdEll(q-V(0,.17f,-.06f),V(.485f*f.wid+grow,.60f+grow,.59f+grow));h-=.012f*sinf(atan2f(q.x,q.y+.3f)*26+q.z*8);F lim=front+.0f+(q.z<.12f?(back-front)*sat((.12f-q.z)*4):0);h=fmaxf(h,-(q.y-lim));U1(h,K_HAIR,d,m);};
 switch(CHR){
 case BABA:{hair(.020f,.34f,-.3f);F k=sdEll(q-V(0,.16f,-.09f),V(.580f,.70f,.66f));k-=.014f*sinf(q.y*22+q.x*12+q.z*8);F op=sdEll(q-V(0,.0f,.62f),V(.425f,.50f,.52f));k=smax(k,-op,.05f);U1(k,K_HAT,d,m);V n=q-V(-.36f,-.56f,.22f);U1(sdEll(n,V(.13f,.10f,.10f)),K_HAT,d,m);U1(sdCap(n,V(-.04f,-.04f,.02f),V(-.24f,-.40f,.10f),.07f,.045f),K_HAT,d,m);U1(sdCap(n,V(.04f,-.04f,.02f),V(-.02f,-.44f,.14f),.065f,.040f),K_HAT,d,m);for(int i=0;i<3;i++)U1(sdCap(q,V(.24f-.12f*i,.43f,.50f),V(.33f-.13f*i,.26f,.55f),.018f,.006f),K_HAIR,d,m);
  F s2=sh-.05f;U1(s2,K_CLOTH,d,m);F sl=sdCap(ap,V(.10f,-.88f,.30f),V(.80f,-1.06f,-.02f),.20f,.22f)-.018f*sinf(p.x*26+p.y*18);U1(sl,K_ACC,d,m);U1(sdEll(p-V(.02f,-1.04f,.44f),V(.10f,.09f,.08f)),K_METAL,d,m);}break;
 case ZUZKA:{hair(.030f,.36f,-.32f);F h=sdCap(q,V(-.26f,.52f,.42f),V(.02f,.33f,.58f),.10f,.035f);h=smin(h,sdCap(q,V(.24f,.52f,.42f),V(.05f,.34f,.58f),.10f,.035f),.03f);h=smin(h,sdCap(q,V(-.30f,.44f,.40f),V(-.34f,.20f,.44f),.07f,.02f),.03f);h-=.012f*sinf(q.x*40+q.y*20);U1(h,K_HAIR,d,m);for(int s=-1;s<2;s+=2){F b=sdCap(p,V(s*.44f,-.18f,.10f),V(s*.40f,-1.05f,.36f),.095f,.075f)-.022f*sinf(p.y*34+s*p.x*26);U1(b,K_HAIR,d,m);U1(sdEll(p-V(s*.40f,-1.06f,.38f),V(.10f,.05f,.09f)),K_ACC,d,m);}
  U1(sh,K_CLOTH,d,m);U1(sdCap(ap,V(.04f,-.84f,.20f),V(.26f,-.78f,.0f),.085f,.075f),K_LINEN,d,m);U1(sdBox(rz(p-V(-.42f,-1.18f,.26f),.2f),V(.10f,.09f,.05f),.02f),K_ACC,d,m);}break;
 case EZRA:{hair(.02f,.42f,-.18f);F c=sdEll(q-V(0,.50f,-.05f),V(.57f,.33f,.63f));c=fmaxf(c,-(q.y-.40f+.08f*q.z));U1(c,K_HAT,d,m);U1(fmaxf(fabsf(sdEll(q-V(0,.36f,-.04f),V(.555f,.5f,.635f)))-.022f,fabsf(q.y-.405f+.08f*q.z)-.055f),K_HAT,d,m);U1(sdEll(q-V(0,.84f,-.05f),V(.06f,.035f,.06f)),K_HAT,d,m);
  F bd=smin(sdEll(q-V(0,-.50f,.34f),V(.31f,.22f,.18f)),sdEll(q-V(0,-.66f,.32f),V(.22f,.20f,.15f)),.12f);bd=smin(bd,sdCap(a,V(.41f,-.02f,.12f),V(.27f,-.42f,.28f),.060f,.11f),.08f);bd=smin(bd,sdCap(a,V(.03f,-.255f,.625f),V(.17f,-.32f,.53f),.045f,.030f),.03f);bd-=.022f*sinf(q.x*50+4*sinf(q.y*9));bd=smax(bd,-sdEll(q-V(0,-.345f,.60f),V(.10f,.026f,.12f)),.02f);U1(bd,K_BEARD,d,m);
  for(int s=-1;s<2;s+=2){V e=q-V(s*.205f,.030f,.595f);F rg=hypotf(hypotf(e.x,e.y)-.112f,e.z)-.013f;U1(rg,K_METAL,d,m);U1(sdCap(q,V(s*.32f,.045f,.57f),V(s*.49f,.07f,.05f),.011f,.011f),K_METAL,d,m);}U1(sdCap(q,V(-.09f,.05f,.61f),V(.09f,.05f,.61f),.012f,.012f),K_METAL,d,m);
  U1(sh,K_LINEN,d,m);U1(sdCap(ap,V(.06f,-.80f,.16f),V(.27f,-.74f,-.02f),.085f,.075f),K_LINEN,d,m);U1(fmaxf(sh-.035f,fmaxf(ap.x-.36f,fmaxf(-p.z,p.y+1.02f))),K_CLOTH,d,m);U1(sdCap(ap,V(.30f,-1.05f,.32f),V(.24f,-.72f,-.10f),.035f,.035f),K_CLOTH,d,m);}break;
 case MARTA:case IBBUR:{hair(.02f,.38f,-.35f);F k=sdEll(q-V(0,.20f,-.08f),V(.555f,.65f,.65f));k-=.012f*sinf(q.x*14+q.y*18);k=fmaxf(k,-(q.y*.95f+q.z*-.36f-.10f));U1(k,K_HAT,d,m);U1(fmaxf(fabsf(k)-.020f,fabsf(q.y*.95f-q.z*.36f-.122f)-.035f),K_ACC,d,m);U1(sdCap(q,V(.34f,-.10f,-.40f),V(.52f,-.74f,-.05f),.13f,.09f)-.012f*sinf(q.y*24),K_HAT,d,m);U1(sdCap(q,V(-.24f,.30f,.46f),V(-.40f,.0f,.40f),.026f,.010f),K_HAIR,d,m);U1(sh,K_CLOTH,d,m);F yo=fmaxf(sh-.03f,fmaxf(-1.10f-p.y+.0f,-p.z));U1(yo,K_ACC,d,m);U1(sdCap(ap,V(.05f,-.84f,.20f),V(.24f,-.80f,.02f),.060f,.055f),K_LINEN,d,m);}break;
 case JOZEF:{hair(.03f,.44f,-.45f);F h2=sdCap(a,V(.47f,.0f,-.05f),V(.50f,-.52f,-.02f),.11f,.09f)-.016f*sinf(q.x*40+q.y*10);U1(h2,K_BEARD,d,m);V t=q-V(0,.55f,.02f);t=rx(t,.12f);U1(sdEll(t,V(.64f,.27f,.69f)),K_HAT,d,m);V b=q-V(0,.36f,.56f);b=rx(b,-.35f);U1(sdEll(b,V(.44f,.035f,.26f)),K_HAT,d,m);U1(sdCap(t,V(-.40f,.13f,.30f),V(.30f,.17f,.10f),.012f,.010f),K_DARK,d,m);
  F bd=smin(sdEll(q-V(0,-.50f,.36f),V(.30f,.24f,.18f)),sdEll(q-V(0,-.86f,.34f),V(.25f,.42f,.16f)),.12f);bd=smin(bd,sdCap(a,V(.41f,-.02f,.12f),V(.27f,-.42f,.30f),.060f,.11f),.08f);bd=smin(bd,sdCap(a,V(.03f,-.255f,.625f),V(.20f,-.36f,.53f),.052f,.030f),.03f);bd-=.024f*sinf(q.x*44+3*sinf(q.y*6));U1(bd,K_BEARD,d,m);
  U1(sh,K_CLOTH,d,m);U1(fmaxf(sh-.04f,fmaxf(ap.x-.40f,-p.z)),K_ACC,d,m);U1(sdCap(ap,V(.34f,-.80f,.10f),V(.46f,-1.6f,.36f),.09f,.10f),K_CLOTH,d,m);}break;
 case BREL:{hair(.010f,.34f,-.20f);F bnd=fmaxf(fabsf(sdEll(q-V(0,.17f,-.05f),V(.51f,.66f,.63f)))-.018f,fabsf(q.y-.455f+.05f*q.z)-.085f);U1(bnd,K_HAT,d,m);V t=q-V(0,.660f,-.02f);t=rx(t,-.10f);U1(sdEll(t,V(.66f,.135f,.70f)),K_HAT,d,m);U1(fmaxf(fabsf(sdEll(q-V(0,.17f,-.05f),V(.525f,.67f,.64f)))-.012f,fabsf(q.y-.385f+.05f*q.z)-.018f),K_METAL,d,m);V b=q-V(0,.355f,.60f);b=rx(b,-.50f);U1(sdEll(b,V(.39f,.028f,.23f)),K_DARK,d,m);U1(sdEll(q-V(0,.51f,.60f),V(.075f,.085f,.03f)),K_METAL,d,m);
  U1(sh,K_CLOTH,d,m);F col=fmaxf(sdCap(p,V(0,-.52f,-.08f),V(0,-.95f,-.10f),.30f,.36f),p.y+.60f);U1(fmaxf(col,-(sdBox(p-V(0,-.7f,.4f),V(.012f,.3f,.3f)))),K_CLOTH,d,m);for(int s=-1;s<2;s+=2)U1(sdBox(rz(p-V(s*.15f,-.73f,.27f),s*-.1f),V(.055f,.055f,.02f),.01f),K_METAL,d,m);for(int i=0;i<3;i++)U1(sdEll(p-V(0,-1.0f-.16f*i,.34f+.02f*i),V(.040f,.040f,.02f)),K_METAL,d,m);U1(sdCap(ap,V(.10f,-.95f,.32f),V(.38f,-1.5f,.36f),.035f,.05f),K_ACC,d,m);}break;
 case SRULIK:{hair(.02f,.44f,-.18f);F c=sdEll(q-V(0,.50f,-.05f),V(.62f,.26f,.66f));c=fmaxf(c,-(q.y-.40f+.10f*q.z));U1(c,K_HAT,d,m);V b=q-V(0,.40f,.50f);b=rx(b,-.22f);U1(sdEll(b,V(.42f,.035f,.26f)),K_HAT,d,m);U1(fmaxf(fabsf(sdEll(q-V(0,.36f,-.04f),V(.545f,.5f,.625f)))-.014f,fabsf(q.y-.40f+.10f*q.z)-.045f),K_DARK,d,m);
  F bd=smin(sdEll(q-V(0,-.50f,.36f),V(.29f,.24f,.17f)),sdEll(q-V(0,-.82f,.34f),V(.23f,.36f,.15f)),.12f);bd=smin(bd,sdCap(a,V(.40f,-.05f,.12f),V(.26f,-.42f,.30f),.055f,.10f),.08f);bd=smin(bd,sdCap(a,V(.03f,-.255f,.625f),V(.17f,-.33f,.53f),.045f,.030f),.03f);bd-=.022f*sinf(q.x*46+3*sinf(q.y*7));bd=smax(bd,-sdEll(q-V(0,-.345f,.60f),V(.085f,.022f,.12f)),.02f);U1(bd,K_BEARD,d,m);
  for(int i=0;i<5;i++)U1(len(a-V(.47f+.012f*sinf(i*2.f),-.08f-.085f*i,.12f))-.036f,K_BEARD,d,m);
  U1(sh,K_CLOTH,d,m);F lp=sdCap(ap,V(.13f,-.80f,.14f),V(.05f,-1.5f,.38f),.11f,.12f);U1(fmaxf(lp,sh-.05f),K_CLOTH,d,m);U1(sdEll(p-V(0,-1.05f,.18f),V(.17f,.35f,.16f)),K_LINEN,d,m);}break;
 case GOLDA:{hair(.015f,.36f,-.3f);F k=sdEll(q-V(0,.16f,-.09f),V(.575f,.70f,.66f));k-=.014f*sinf(q.y*26+q.x*10+q.z*8);F op=sdEll(q-V(0,.02f,.62f),V(.405f,.53f,.52f));k=smax(k,-op,.05f);U1(k,K_HAT,d,m);U1(sdCap(p,V(-.34f,-.62f,.10f),V(.34f,-.62f,.10f),.12f,.12f)-.02f*sinf(p.x*22),K_HAT,d,m);U1(sdEll(p-V(.05f,-.70f,.30f),V(.12f,.10f,.09f)),K_HAT,d,m);U1(sdCap(p,V(.02f,-.75f,.30f),V(-.14f,-1.2f,.38f),.07f,.09f),K_HAT,d,m);U1(sdCap(p,V(.08f,-.75f,.30f),V(.22f,-1.12f,.36f),.06f,.08f),K_HAT,d,m);F s2=sh-.05f-.018f*sinf(p.x*16+p.y*12);U1(s2,K_CLOTH,d,m);}break;
 case CYLA:{hair(.02f,.40f,-.35f);F k=sdEll(q-V(0,.22f,-.08f),V(.545f,.62f,.64f));k-=.010f*sinf(q.x*14+q.y*16);k=fmaxf(k,-(q.y*.95f+q.z*-.42f-.105f));U1(k,K_HAT,d,m);U1(fmaxf(fabsf(k+.0f)-.020f,fabsf(q.y*.95f-q.z*.42f-.125f)-.035f),K_ACC,d,m);V n=q-V(.05f,.74f,.20f);U1(sdEll(n,V(.12f,.09f,.10f)),K_HAT,d,m);U1(sdCap(n,V(.05f,.02f,0),V(.24f,.13f,-.02f),.045f,.075f),K_HAT,d,m);U1(sdCap(n,V(-.05f,.02f,0),V(-.20f,.15f,-.02f),.045f,.070f),K_HAT,d,m);for(int s=-1;s<2;s+=2)U1(sdEll(q-V(s*.52f*f.wid,-.15f,.03f),V(.028f,.045f,.028f)),K_METAL,d,m);U1(sh,K_CLOTH,d,m);U1(fmaxf(sh-.03f,fmaxf(ap.x-.34f,-p.z)),K_LINEN,d,m);U1(sdCap(ap,V(.30f,-.90f,.18f),V(.36f,-1.6f,.38f),.05f,.05f),K_LINEN,d,m);}break;
 case HANA:{hair(.03f,.30f,-.30f);F k=sdEll(q-V(0,.40f,-.14f),V(.60f,.46f,.60f));k-=.020f*sinf(atan2f(q.x,q.z)*13)*smooth(.25f,.5f,q.y);k=fmaxf(k,-(q.y-.33f+.02f*sinf(q.x*24)));U1(k,K_LINEN,d,m);U1(fmaxf(fabsf(sdEll(q-V(0,.17f,-.06f),V(.54f,.64f,.64f)))-.022f,fabsf(q.y-.335f-.02f*sinf(q.x*24))-.045f),K_ACC,d,m);for(int s=-1;s<2;s+=2)for(int i=0;i<6;i++)U1(sdEll(q-V(s*(.50f-.03f*i*(i>3)),.12f-.12f*i,.12f-.02f*i),V(.07f,.075f,.07f)),K_HAIR,d,m);U1(sh,K_CLOTH,d,m);U1(sdCap(ap,V(.05f,-.88f,.24f),V(.30f,-.84f,.06f),.06f,.05f),K_LINEN,d,m);U1(fmaxf(sh-.03f,fmaxf(ap.x-.30f,-p.z)),K_LINEN,d,m);}break;
 case MENDEL:{F h=sdEll(q-V(0,.20f,-.06f),V(.525f,.62f,.63f));h=fmaxf(h,-(q.y-.27f+.10f*sinf(q.x*11+1)+(q.z<.1f?.55f*sat((.1f-q.z)*4):0)));for(int i=0;i<9;i++){F t=i*.698f;V c(.26f*cosf(t),.70f+.05f*sinf(i*2.3f),.24f*sinf(t)-.02f);h=smin(h,sdEll(q-c,V(.17f,.12f,.16f)),.05f);}h=smin(h,sdCap(q,V(-.22f,.50f,.50f),V(.10f,.30f,.58f),.09f,.03f),.05f);h=smin(h,sdCap(q,V(.10f,.52f,.50f),V(.30f,.32f,.47f),.09f,.03f),.05f);h-=.014f*sinf(q.x*38+q.y*18);U1(h,K_HAIR,d,m);U1(sh,K_CLOTH,d,m);U1(sdCap(p,V(-.28f,-.72f,.05f),V(.28f,-.72f,.05f),.13f,.13f)-.018f*sinf(p.x*24+p.y*20),K_ACC,d,m);U1(sdCap(p,V(.10f,-.78f,.20f),V(.16f,-1.25f,.34f),.08f,.06f),K_ACC,d,m);
   // the rail under his ear, and his knuckle on it
   }break;
 case VOSK:{hair(.012f,.33f,-.22f);U1(sdEll(q-V(0,-.05f,-.62f),V(.24f,.22f,.20f)),K_HAIR,d,m);F bnd=fmaxf(fabsf(sdEll(q-V(0,.17f,-.05f),V(.53f,.66f,.63f)))-.018f,fabsf(q.y-.455f+.05f*q.z)-.085f);U1(bnd,K_ACC,d,m);V t=q-V(0,.665f,-.02f);t=rx(t,-.10f);F top=sdEll(t,V(.70f,.135f,.74f));U1(top,K_HAT,d,m);V b=q-V(0,.355f,.60f);b=rx(b,-.50f);F pk=sdEll(b,V(.40f,.028f,.24f));U1(pk,K_DARK,d,m);U1(sdEll(q-V(0,.49f,.60f),V(.055f,.065f,.03f)),K_METAL,d,m);U1(sh,K_CLOTH,d,m);U1(sdCap(p,V(-.24f,-.74f,.0f),V(.24f,-.74f,.0f),.15f,.15f),K_CLOTH,d,m);U1(sdBox(rz(ap-V(.17f,-.76f,.17f),.3f),V(.075f,.05f,.02f),.01f),K_ACC,d,m);for(int i=0;i<3;i++)U1(sdEll(p-V(0,-1.0f-.16f*i,.34f+.02f*i),V(.035f,.035f,.02f)),K_METAL,d,m);}break;
 case PIN:{F h=sdEll(q-V(0,.20f,-.06f),V(.495f,.61f,.61f));h=fmaxf(h,-(q.y-.34f+.06f*sinf(q.x*13)+(q.z<.1f?.50f*sat((.1f-q.z)*4):0)));for(int i=0;i<8;i++){F t=i*.785f+.3f;V c(.24f*cosf(t),.68f,.26f*sinf(t));h=smin(h,sdCap(q,c,c+V(.13f*cosf(t)+.05f,.17f,.10f*sinf(t)),.10f,.02f),.04f);}h=smin(h,sdCap(q,V(.14f,.54f,.50f),V(-.16f,.36f,.58f),.09f,.03f),.05f);h-=.012f*sinf(q.x*42+q.y*22);U1(h,K_HAIR,d,m);
   for(int s=-1;s<2;s+=2){V e=q-V(s*.205f,.045f,.585f);F rg=hypotf(hypotf(e.x,e.y)-.128f,e.z)-.014f;U1(rg,K_METAL,d,m);U1(sdCap(q,V(s*.335f,.06f,.57f),V(s*.49f,.08f,.05f),.011f,.011f),K_METAL,d,m);}U1(sdCap(q,V(-.08f,.07f,.60f),V(.08f,.07f,.60f),.012f,.012f),K_METAL,d,m);
   U1(sh,K_CLOTH,d,m);U1(sdCap(ap,V(.07f,-.74f,.16f),V(.27f,-.68f,-.02f),.095f,.09f),K_CLOTH,d,m);U1(sdCap(p,V(0,-.84f,.24f),V(.03f,-1.5f,.44f),.07f,.09f),K_ACC,d,m);U1(sdEll(p-V(0,-.80f,.26f),V(.08f,.07f,.06f)),K_ACC,d,m);}break;}
 return d*.75f;}
Mat material(int m,V w,V n){Mat M;V q=headL(loc(w));F v=1;if(m==K_EYE){V e(fabsf(q.x)-.195f,q.y-.060f,q.z-.405f);e=e*(1/ES());static const F gx[14]={.0f,.01f,0,-.01f,.02f,0,.015f,0,0,0,.005f,0,0,0};F ex=(q.x>0?e.x:-e.x)-gx[CHR]*3-(-FC[CHR].yaw)*-.035f;F r=hypotf(ex,e.y-.004f);v=r<.026f?.0f:r<.056f?.28f:1.25f;if(hypotf(ex+.02f,e.y-.026f)<.013f)v=1.4f;}
 M.a=V(v,v,v);return M;}
int main(int c,char**v){int k0=c>3?atoi(v[3]):0,k1=c>4?atoi(v[4]):14;for(int k=k0;k<k1;k++){CHR=k;char f[99];sprintf(f,"%s_%d.bin",v[1],k);render(f,-50,-180,100,104,atoi(v[2]),4.6f);}}
