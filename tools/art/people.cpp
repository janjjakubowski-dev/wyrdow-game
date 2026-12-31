// The people of Act 2: one articulated figure, dressed eleven ways.
#include "engine.h"
int tagOf(int m,V){return m;}
typedef unsigned long long U; U VIS=1,OCC=1; std::vector<Light> LIGHTS; bool SPR=false; V MOON=norm(V(-.42f,.62f,.78f));
enum{P_SKIN,P_HAIR,P_TOP,P_TOP2,P_LEG,P_BOOT,P_HAT,P_HAT2,P_APRON,P_LINEN,P_PROP,P_PROP2,P_PAPER,P_METAL,P_GLOW,P_SASH,P_DARKM,P_BEARD,P_BREAD,P_SHADOWLESS};
enum{HERO,SRULIK,GOLDA,CYLA,HANA,MENDEL,VOSK,PIN,MINER,WOMAN,MINER2,BABA,ZUZKA,EZRA,MARTA,SWEEP,SWEEPB,CARRY,CARRYB,SKYW,JOZEF,BREL,OLDM,NCH};
struct Look{unsigned skin,hair,top,top2,leg,boot,hat,hat2,apron,sash,beard;F h,girth,skirt;};
static const Look LK[NCH]={
 {0xc88a60,0x1d120c,0x4a3624,0x9a2626,0x465636,0x35231a,0,0,0,0xb8863a,0,1.0f,1.0f,0},
 {0xc4a184,0xb8b2a4,0x2d2636,0x453a50,0x231e28,0x1c1614,0x1e1a24,0x3a3344,0,0,0xd8d2c2,1.0f,1.02f,.13f},
 {0xbd9478,0x6a4a30,0x5e4836,0x8a5a2e,0x4a3a2e,0x2e2018,0xb0822e,0xd8ac50,0,0,0,.96f,1.04f,.10f},
 {0xc89a78,0x4a2a1c,0x6a4630,0x84583a,0x503424,0x2e2018,0x8a2c38,0xb04a4c,0xd6c8a2,0,0,.98f,1.16f,.10f},
 {0xcb9a76,0x7a4a2c,0x9a5830,0xb87440,0x6a3e26,0x33231a,0xdccfac,0xf0e6c8,0xc8b88e,0,0,.97f,1.12f,.11f},
 {0xd6ac88,0x38220f,0x4c6276,0x36495a,0x4a3d30,0x3a281c,0,0,0,0,0,.72f,1.04f,0},
 {0xceb6a0,0x4a4248,0x707c8c,0x929eae,0x4a5464,0x20222a,0x707c8c,0x5e3c74,0,0x68417e,0,1.02f,.96f,.12f},
 {0xd4b79c,0x5e4632,0x848e9c,0x9aa5b2,0x565f6c,0x2a2622,0,0,0,0x68417e,0,.95f,.92f,0},
 {0xb88c6c,0x2a1f18,0x5b5148,0x3e4a50,0x3a3630,0x241c18,0x4a4038,0x8a5a34,0,0,0x3a2c20,1.0f,1.1f,0},
 {0xc49c80,0x8a8478,0x55604a,0x6d7a5c,0x463c36,0x2a1e18,0x4a6a68,0x6e948c,0xb8aa86,0,0,.90f,1.1f,.10f},
 {0xbf9474,0x6a4a2e,0x6a4a34,0x7e5c40,0x3e4238,0x241c18,0x3c3a3a,0xa07040,0,0,0,.99f,1.06f,0},
 {0xb88a60,0xb8b0a0,0x86303e,0xa8966c,0x742838,0x2a1810,0x4c3a68,0x6a548c,0,0xd09a34,0,.91f,1.26f,.075f},
 {0xd0926a,0x33200f,0x566a96,0x6c80ac,0x4a5e88,0x2a1810,0,0,0,0xe8dfc0,0,.70f,.98f,.20f},
 {0xc8a184,0xd8d4c0,0xcdbd92,0xa89870,0x44444c,0x2a1808,0x5e4a34,0x745a40,0x80592f,0,0xe4e0ce,.97f,1.06f,0},
 {0xc88a60,0x9a8a78,0x6a3420,0xbe4422,0x84452a,0x21160d,0xcc6426,0xe8843a,0xdccea8,0,0,.96f,1.08f,.07f},
 {0xc8a888,0x6a5a4a,0x84503c,0xc8b88c,0x4c384a,0x21160d,0xb09e6c,0xd0be88,0xcfbf94,0,0,.95f,1.06f,.09f},
 {0xc8a888,0x6a5a4a,0x84503c,0xc8b88c,0x4c384a,0x21160d,0xb09e6c,0xd0be88,0xcfbf94,0,0,.95f,1.06f,.09f},
 {0xc09078,0x3a2818,0x9c5e32,0xd6c6a0,0x463424,0x241810,0x7a5434,0x946a44,0,0,0x3a2818,1.02f,1.14f,0},
 {0xc09078,0x3a2818,0x9c5e32,0xd6c6a0,0x463424,0x241810,0x7a5434,0x946a44,0,0,0x3a2818,1.02f,1.14f,0},
 {0xbc9c7c,0xa8a296,0x545644,0x6a6c56,0x3e3428,0x241a12,0,0,0,0,0xbab29e,.99f,.98f,.13f},
 {0xbc9c7c,0xe8e2d0,0x645c4a,0x34496c,0x3a3524,0x1a1410,0x403e34,0x545042,0,0,0xece6d6,.95f,1.0f,.13f},
 {0xe0d2bc,0x4a4448,0x5c5e60,0x74767a,0x464749,0x141414,0x4e5053,0xc0a864,0,0xc0a864,0,1.06f,.93f,.12f},
 {0xccbc96,0xe8e0d0,0x745440,0x866650,0x4a3a2a,0x2a1e16,0xd8cdb4,0xece2ca,0,0,0xe4dccc,.88f,1.0f,.12f}};
static bool isWoman(int c){return c==GOLDA||c==CYLA||c==HANA||c==VOSK||c==WOMAN||c==BABA||c==ZUZKA||c==MARTA||c==SWEEP||c==SWEEPB;}
static bool isCoat(int c){return c==SRULIK||c==VOSK||c==SKYW||c==JOZEF||c==BREL||c==OLDM;}
static const unsigned WPC[12][2]={{0x6a8a42,0xb0a050},{0xc8e8d0,0},{0x3a2210,0xb8742c},{0x5e7032,0xc8a468},{0x7a5a36,0xc8a860},{0x7a5a36,0x8a8a92},{0xb09468,0x8a6a44},{0,0},{0,0},{0x7a5232,0x4a3420},{0x1a1a20,0},{0x9a7440,0x7a9a5a}};
static bool SIT=false;
int CHR=0; int MODE=0; F PH=0; F DIRA=0; F CA=1,SA=0; // MODE 0 idle 1 walk 2 act 3 knock
struct Pose{V hipL,hipR,knL,knR,ftL,ftR,shL,shR,elL,elR,haL,haR,neck,head;F lean,crouch,pitch;bool toeL,toeR;}PO;
static V bend(V a,V b,F l1,F l2,V hint){V d=b-a;F L=len(d);F m=clampf(L,.02f,l1+l2-.001f);V u=norm(d);F q=(l1*l1-l2*l2+m*m)/(2*m);F h=sqrtf(fmaxf(0,l1*l1-q*q));V k=hint-u*dot(hint,u);k=norm(k);return a+u*q+k*h;}
static void pose(){Pose&P=PO;const Look&L=LK[CHR];F br=0,s=sinf(PH),c=cosf(PH);P.crouch=0;P.lean=0;P.pitch=0;
 F bob=0;if(MODE==0)br=.008f*(s>0?1:0);if(MODE==1){bob=.018f*fabsf(c)-.008f;P.lean=.05f;}
 F cr=0;if(CHR==MENDEL&&MODE==2){cr=.21f;P.lean=.12f;P.pitch=.35f;}
 SIT=(CHR==BABA&&MODE==3)||(CHR==ZUZKA&&MODE==2)||(CHR==EZRA&&MODE>=2)||(CHR==MARTA&&(MODE==2||MODE==4))||(CHR==SKYW&&MODE==2);if(CHR==ZUZKA&&MODE==3){cr=.20f;P.pitch=.15f;}
 if(CHR==BABA)P.lean+=.05f;if(CHR==JOZEF||CHR==OLDM)P.lean+=.11f;bool stoop=(CHR==BABA&&MODE==2)||(CHR==MARTA&&MODE==3)||(CHR==SWEEPB&&MODE==3)||(CHR==CARRY&&MODE==2);if(stoop){P.lean=.26f;P.pitch=.35f;}if(SIT)cr=CHR==ZUZKA?.13f:.155f;
 F hz=.40f+bob-cr;P.hipL=V(0,.055f,hz);P.hipR=V(0,-.055f,hz);
 F st=MODE==1?.145f:0;P.ftL=V(st*s,.06f,.035f+(MODE==1?.055f*fmaxf(0,c):0));P.ftR=V(-st*s,-.06f,.035f+(MODE==1?.055f*fmaxf(0,-c):0));if(SIT){F q=CHR==ZUZKA?.035f*s:0;P.ftL=V(.21f+q,.07f,CHR==ZUZKA?.08f:.035f);P.ftR=V(.21f-q,-.07f,CHR==ZUZKA?.08f:.035f);}else if(cr>0){P.ftL=V(.10f,.08f,.035f);P.ftR=V(-.09f,-.07f,.035f);}
 P.knL=bend(P.hipL,P.ftL,.19f,.19f,V(1,.1f,0));P.knR=bend(P.hipR,P.ftR,.19f,.19f,V(1,-.1f,0));
 F sz=.685f+bob+br-cr*.92f;F lx=P.lean;P.shL=V(lx*.8f,.135f*L.girth,sz);P.shR=V(lx*.8f,-.135f*L.girth,sz);
 F aw=MODE==1?.13f:0;P.haL=P.shL+V(.03f-aw*s,.035f,-.265f+.02f*fabsf(s)*(MODE==1));P.haR=P.shR+V(.03f+aw*s,-.035f,-.265f+.02f*fabsf(s)*(MODE==1));
 V hl(-.75f,.22f,-.2f),hr(-.75f,-.22f,-.2f);
 // what the hands are doing
 switch(CHR){
 case HERO:if(MODE==1)P.haR=P.shR+V(.05f+.06f*s,-.02f,-.24f);if(MODE==2){F t=.5f-.5f*c;P.haR=mixv(P.haR,V(.25f,-.03f,sz+.04f),t);P.lean=.06f*t;}break;
 case SRULIK:P.haL=P.shL+V(.07f,-.02f,-.17f);if(MODE==2){P.haL=V(.14f,.05f,sz-.12f);P.haR=V(.15f,-.045f+.02f*s,sz-.09f+.012f*c);P.pitch=.25f;}break;
 case GOLDA:P.haR=V(.15f,-.12f,sz-.10f+.01f*s*(MODE==1));if(MODE==2){P.haR=V(.17f,-.06f,sz-.02f);P.haL=V(.15f,.02f+.012f*s,sz+.0f);P.pitch=.12f;}break;
 case CYLA:if(MODE==2){P.haL=V(.13f,.05f,sz-.12f);P.haR=V(.15f+.012f*c,.0f+.025f*s,sz-.10f);P.pitch=.2f;}break;
 case HANA:P.haR=P.shR+V(.10f,-.01f,-.12f);if(MODE==2){F t=.09f*s;P.haL=V(.17f+t,.02f,sz-.17f);P.haR=V(.02f+t,-.09f,sz-.19f);P.lean=.06f+.05f*s;}break;
 case MENDEL:if(MODE==2){P.haR=V(.19f,-.05f,.04f+.05f*fmaxf(0,s));P.haL=V(.12f,.11f,.05f);}break;
 case VOSK:P.haL=V(.12f,.06f,sz-.13f);if(MODE!=1||true){P.haR=V(.14f,-.02f+.02f*sinf(PH*2),sz-.10f+.008f*c);}if(MODE==2)P.pitch=.2f;break;
 case PIN:P.haL=V(.10f,.05f,sz-.14f);if(MODE==2){P.haR=V(.14f,-.01f+.02f*s,sz-.09f);P.pitch=.28f;}else if(MODE==0)P.haR=V(.09f,-.06f,sz-.17f);break;
 case MINER:P.haR=V(.07f,-.13f,sz-.04f);if(MODE==2){P.haR=V(.10f,-.05f,sz-.16f);P.haL=V(.09f,.07f,sz-.19f);}break;
 case WOMAN:P.haL=V(.08f,.13f,sz-.18f);if(MODE==2){P.lean=.22f;P.pitch=.3f;P.haR=V(.22f,-.05f,.22f+.05f*s);}break;
 case MINER2:if(MODE==2){P.haL=V(.12f,.05f,sz-.10f);P.haR=V(.14f,-.05f,sz-.09f+.06f*fmaxf(0,s));}break;}
{F t=fmaxf(0,s);switch(CHR){
 case BABA:P.haL=V(.13f+lx,.045f,sz-.18f);P.haR=V(.13f+lx,-.045f,sz-.18f);P.pitch=fmaxf(P.pitch,.12f);if(MODE==2){P.haR=V(.34f,-.05f,.16f+.05f*s);P.haL=V(.20f,.10f,.30f);}if(MODE==3){P.haL=V(.15f,.05f,.33f);P.haR=V(.15f,-.05f,.33f);}if(MODE==4)P.haR=V(.24f,-.10f,sz-.02f+.03f*s);break;
 case ZUZKA:P.haL=V(.125f+lx,.045f,sz-.13f);P.haR=V(.125f+lx,-.045f,sz-.13f);if(MODE==4){P.haL=V(.15f,.04f,sz+.10f);P.haR=V(.15f,-.04f,sz+.10f);P.pitch=-.15f;}if(MODE==2)P.pitch=.08f;break;
 case EZRA:if(MODE==2){P.haL=V(.16f,.05f,sz-.15f);P.haR=V(.17f,-.045f,sz-.14f+.11f*t);P.pitch=.34f;P.lean=.10f;}if(MODE==3){P.haL=V(.16f,.05f,sz-.16f);P.haR=V(.16f,-.05f,sz-.16f);P.pitch=-.04f;}if(MODE==4){P.haL=V(.19f,.02f,sz+.13f);P.haR=V(.17f,-.06f,sz-.10f);P.pitch=-.18f;}break;
 case MARTA:if(MODE==2){P.haL=V(.15f,.06f,sz-.18f);P.haR=V(.16f,-.05f,sz-.17f+.08f*t);P.pitch=.26f;}if(MODE==3){P.haR=V(.34f,-.05f,.15f+.05f*s);P.haL=V(.20f,.10f,.30f);}if(MODE==4){P.haL=V(.17f,.095f,.325f);P.haR=V(.17f,-.095f,.325f);P.pitch=.06f;}break;
 case SWEEP:P.haR=P.shR+V(.10f,-.01f,-.12f);if(MODE==2){P.haL=V(.15f+.07f*s,.03f,sz-.10f);P.haR=V(.11f+.09f*s,-.03f,sz-.24f);P.pitch=.22f;P.lean=.05f;}break;
 case SWEEPB:if(MODE==1)P.haR=P.shR+V(.02f,-.05f,-.27f);if(MODE==2){P.haL=V(.20f,.02f,sz+.02f-.16f*t);P.haR=V(.20f,-.02f,sz-.14f+.16f*t);P.lean=.05f+.05f*t;P.pitch=.1f;}if(MODE==3){P.haR=V(.30f,-.08f,.26f);P.haL=V(.18f,.10f,.36f);}break;
 case CARRY:P.haR=V(.09f+lx,-.11f,sz+.12f);if(MODE==2){P.haR=V(.30f,-.09f,.26f);P.haL=V(.30f,.09f,.26f);}break;
 case CARRYB:if(MODE==2){P.haL=V(-.02f,.12f+.02f*s,sz+.27f);P.haR=V(-.02f,-.12f-.02f*s,sz+.27f);P.lean=-.07f;P.pitch=-.2f;}if(MODE==3){P.haL=V(-.03f,.19f,sz-.21f);P.haR=V(-.03f,-.19f,sz-.21f);}break;
 case SKYW:if(MODE==2){P.haL=V(-.06f,.15f,.26f);P.haR=V(-.06f,-.15f,.26f);P.pitch=-.42f;P.lean=-.05f;}if(MODE==3){P.haL=V(-.10f,.04f,sz-.24f);P.haR=V(-.10f,-.04f,sz-.24f);P.pitch=-.40f;}break;
 case JOZEF:P.haL=V(.13f+lx,.16f,sz-.15f);P.haR=V(.12f+lx,-.14f,sz-.16f+(MODE==4?.12f:0)+.012f*s);P.pitch=.16f;break;
 case BREL:P.haL=V(.12f,.05f,sz-.15f);P.haR=V(.12f,-.05f,sz-.15f);if(MODE==2){P.haR=V(.14f,-.02f+.02f*sinf(PH*2),sz-.11f+.008f*c);P.pitch=.2f;}if(MODE==4){P.haL=V(.20f,.05f,sz+.06f+.02f*s);P.haR=V(.20f,-.05f,sz+.06f-.02f*s);}break;
 case OLDM:P.haL=V(.10f+lx,.13f,sz-.18f);P.pitch=.16f;break;}}
 if(MODE==3&&(CHR<=MINER2||CHR==BREL)){F t=fmaxf(0,s);P.haR=V(.20f+.05f*t,-.05f,sz+.03f);P.pitch=.05f;}
 F LS=.155f;P.elL=bend(P.shL,P.haL,LS,.145f,hl);P.elR=bend(P.shR,P.haR,LS,.145f,hr);
 P.neck=V(lx*.9f,0,sz+.03f);P.head=V(lx*1.1f+.02f+.05f*P.pitch,0,sz+.155f-.03f*P.pitch);if(cr>0&&CHR==MENDEL)P.head=V(.16f,.03f,sz+.10f);if(P.lean>.2f)P.head=V(lx*1.0f+.06f,0,sz+.13f);}
static inline F s_(){return sinf(PH);}static inline F sz_(){return PO.shL.z;}
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static inline V rotY(V q,F a){F c=cosf(a),s=sinf(a);return V(q.x*c-q.z*s,q.y,q.x*s+q.z*c);} // tilt forward by a
F map(V w,U,int&m){const Look&L=LK[CHR];m=0;F S=L.h;V p((w.x*CA+w.y*SA)/S,(-w.x*SA+w.y*CA)/S,w.z/S);F d=1e3;
 F bd=sdBox(p-V(.05f,0,.55f),V(.45f,.42f,.62f));if(bd>.25f)return (bd+.03f)*S;
 const Pose&P=PO;F G=L.girth;
 // legs
 bool woman=isWoman(CHR);bool legs=!woman||CHR==ZUZKA;
 for(int i=0;i<2;i++){V h=i?P.hipR:P.hipL,k=i?P.knR:P.knL,f=i?P.ftR:P.ftL;V kk=mixv(k,f,.25f);
  if(legs){U1(sdCap(p,h,k,.056f,.048f),P_LEG,d,m);U1(sdCap(p,k,kk,.047f,.046f),P_LEG,d,m);}
  bool tall=CHR==HERO||CHR==VOSK||CHR==BREL;U1(sdCap(p,tall?kk:mixv(k,f,.62f),f+V(0,0,.02f),tall?.050f:.046f,.042f),P_BOOT,d,m);U1(sdCap(p,f+V(-.01f,0,0),f+V(.065f,0,-.004f),.038f,.032f),P_BOOT,d,m);
  if(CHR==HERO&&!i){V a=mixv(k,f,.80f);V u=norm(f-k);F q=dot(p-a,u);F r=len(p-a-u*q);U1(fmaxf(r-.054f,fabsf(fabsf(q)-.016f)-.008f),P_PROP2,d,m);}}
 // torso
 {V a(P.lean*.2f,0,P.hipL.z+.04f),b(P.lean*.8f,0,P.shL.z-.035f);V c=(a+b)*.5f;F hh=(b.z-a.z)*.5f+.05f;V q=p-c;q.x-=(p.z-c.z)*P.lean*1.2f;F t=sdBox(q,V(.078f*G,.112f*G,hh),.055f);U1(t,P_TOP,d,m);
  // skirts and coats
  if(L.skirt>0){F top=P.hipL.z+.10f,hem=L.skirt;F t01=sat((top-p.z)/(top-hem));F rx=mixf(.085f,woman?.155f:.125f,t01)*G,ry=mixf(.110f,woman?.175f:.145f,t01)*G;F sw=MODE==1?.03f*sinf(PH)*t01:0;F fold=.006f*sinf(atan2f(p.y,p.x-sw)*9)*t01;V r((p.x-sw)/rx,p.y/ry,0);F e=(hypotf(r.x,r.y)-1)*fminf(rx,ry)-fold;F sk=fmaxf(e,fmaxf(p.z-top-.02f,hem-p.z))*.8f;
   if(SIT)sk=fmaxf(sk,p.x-.16f);if(isCoat(CHR)){F slit=fabsf(p.y)-.012f-.03f*t01*(MODE==1);if(p.x>0&&p.z<P.hipL.z-.05f)sk=fmaxf(sk,-fmaxf(slit,-p.x));}U1(sk,isCoat(CHR)?P_TOP:P_LEG,d,m);if(SIT&&L.skirt>0){F lap=smin(sdCap(p,V(.02f,0,P.hipL.z+.02f),V(.19f,0,P.hipL.z+.0f),.115f*G,.100f*G),sdCap(p,V(.20f,0,P.hipL.z-.02f),V(.22f,0,fminf(L.skirt+.06f,P.hipL.z-.05f)),.100f*G,.115f*G),.04f);lap=fmaxf(lap,(L.skirt-.02f)-p.z);U1(lap*.9f,isCoat(CHR)?P_TOP:P_LEG,d,m);if(L.apron)U1(fmaxf(lap-.012f,fmaxf(fabsf(p.y)-.075f,.03f-p.x))*.9f,P_APRON,d,m);}
   if(L.apron){F ap=fmaxf(fabsf(e-.010f)-.008f,fmaxf(fmaxf(p.z-top-.01f,hem+.05f-p.z),fmaxf(-p.x+.03f,fabsf(p.y)-.095f-.04f*t01)))*.8f;U1(ap,P_APRON,d,m);}}
  if(CHR==EZRA&&!SIT){F e=fmaxf(fabsf(p.x-.098f)-.012f,fmaxf(fabsf(p.y)-.085f,fmaxf(p.z-P.hipL.z-.08f,.22f-p.z)));U1(e*.9f,P_APRON,d,m);}if(CHR==EZRA&&SIT)U1(sdBox(p-V(.13f,0,.335f),V(.10f,.10f,.016f),.012f),P_APRON,d,m);
  if(L.apron&&CHR!=WOMAN&&CHR!=SWEEP&&CHR!=SWEEPB)U1(sdBox(q-V(.072f*G,0,.0f),V(.016f,.066f,hh-.05f),.012f),P_APRON,d,m);
  F wz=P.hipL.z+.095f;F wr=hypotf((p.x-P.lean*.2f)/(.086f*G),p.y/(.118f*G));
  if(CHR==HERO||CHR==MINER||CHR==MINER2||CHR==PIN||CHR==MENDEL||CHR==CARRY||CHR==CARRYB)U1(fmaxf((wr-1)*.08f-.004f,fabsf(p.z-wz+.03f)-.014f),P_DARKM,d,m);
  if(CHR==VOSK)U1(fmaxf((wr-1)*.09f-.012f,fabsf(p.z-wz)-.028f),P_SASH,d,m);
  if(CHR==HERO){for(int s=-1;s<2;s+=2){U1(sdCap(q,V(.082f,s*.068f,hh-.03f),V(.080f,s*.060f,-hh+.05f),.014f,.014f),P_TOP2,d,m);U1(sdCap(q,V(-.082f,s*.05f,hh-.03f),V(-.080f,-s*.050f,-hh+.05f),.013f,.013f),P_TOP2,d,m);U1(sdBox(q-V(.092f,s*.064f,.03f),V(.008f,.012f,.012f)),P_SASH,d,m);U1(sdBox(q-V(.092f,s*.062f,-.04f),V(.008f,.012f,.012f)),P_SASH,d,m);}U1(sdBox(p-V(.03f,-.125f,wz-.07f),V(.045f,.028f,.045f),.012f),P_PROP,d,m);U1(sdCap(p,V(-.06f,.12f,wz-.02f),V(-.10f,.135f,wz-.20f),.015f,.010f),P_METAL,d,m);U1(sdEll(q-V(.05f,0,hh-.01f),V(.05f,.045f,.03f)),P_LINEN,d,m);}
  if(CHR==VOSK){for(int i=0;i<3;i++)for(int s=-1;s<2;s+=2)U1(len(q-V(.082f,s*.035f,.07f-.055f*i))-.010f,P_METAL,d,m);U1(sdBox(q-V(0,0,hh-.02f),V(.06f,.075f,.022f),.02f),P_TOP2,d,m);for(int s=-1;s<2;s+=2)U1(sdBox(q-V(0,s*.115f,hh-.035f),V(.045f,.035f,.010f),.008f),P_SASH,d,m);}
  if(CHR==PIN){U1(sdCap(q,V(.02f,-.05f,hh-.015f),V(.03f,.05f,hh-.02f),.040f,.040f),P_SASH,d,m);U1(sdCap(q,V(.085f,.03f,hh-.03f),V(.095f,.04f,-.03f),.022f,.018f),P_SASH,d,m);}
  if(CHR==BREL){for(int i=0;i<4;i++)U1(len(q-V(.082f,0,.09f-.055f*i))-.011f,P_METAL,d,m);U1(sdBox(q-V(0,0,hh-.005f),V(.055f,.060f,.030f),.02f),P_DARKM,d,m);for(int s=-1;s<2;s+=2)U1(sdCap(q,V(.082f,s*.050f,hh-.03f),V(.086f,s*.012f,.02f),.018f,.010f),P_TOP2,d,m);}
  if(CHR==JOZEF){U1(fmaxf(sdBox(q-V(.004f,0,.0f),V(.088f*G,.122f*G,hh-.045f),.05f),-(fabsf(q.y)-.012f-.02f*sat(-q.z*8))*(q.x>0?1.f:-1.f)),P_TOP2,d,m);U1(len(q-V(.095f,0,.07f))-.011f,P_METAL,d,m);}
  if(CHR==EZRA){for(int s=-1;s<2;s+=2)U1(sdCap(q,V(-.075f,s*.05f,hh-.02f),V(-.082f,-s*.05f,-hh+.06f),.012f,.012f),P_APRON,d,m);U1(sdBox(q-V(.088f,-.03f,-.03f),V(.008f,.032f,.026f)),P_PROP2,d,m);}
  if(CHR==CARRY||CHR==CARRYB){for(int s=-1;s<2;s+=2)U1(sdBox(q-V(.0f,s*.075f,0),V(.086f*G,.026f,hh-.02f),.02f),P_TOP2,d,m);}
  if(CHR==SKYW||CHR==OLDM){U1(sdCap(q,V(.0f,-.06f,hh-.005f),V(.0f,.06f,hh-.005f),.050f,.050f),P_TOP2,d,m);}
  if(CHR==BABA){U1(sdCap(p,V(.05f,.15f,wz-.02f),V(.05f,.17f,wz-.22f),.018f,.012f),P_DARKM,d,m);}
  if(CHR==MARTA){U1(fmaxf(sdEll(q-V(0,0,hh-.05f),V(.105f*G,.150f*G,.085f)),-(q.z-hh+.11f)),P_TOP2,d,m);}
  if(CHR==ZUZKA){U1(sdCap(q,V(.03f,-.04f,hh-.01f),V(.03f,.04f,hh-.01f),.040f,.040f),P_LINEN,d,m);U1(sdBox(q-V(.076f,.03f,-.02f),V(.010f,.026f,.026f)),P_TOP2,d,m);U1(sdBox(p-V(.11f,-.05f,P.hipL.z-.04f),V(.012f,.026f,.024f)),P_TOP2,d,m);}
  if(CHR==GOLDA||CHR==WOMAN||CHR==BABA||CHR==SWEEP||CHR==SWEEPB){F sh=sdEll(q-V(-.005f,0,hh-.055f),V(.115f*G,.165f*G,.105f));sh=fmaxf(sh,-(q.z-hh+.15f));U1(sh,P_TOP2,d,m);U1(sdCap(q,V(.10f,.02f,hh-.09f),V(.105f,-.02f,hh-.19f),.024f,.014f),P_TOP2,d,m);}
  if(CHR==CYLA){V r=p-V(.05f,-.135f,wz-.05f);U1(hypotf(hypotf(r.x,r.z)-.030f,r.y)-.008f,P_METAL,d,m);for(int i=0;i<3;i++)U1(sdCap(r,V(-.015f+.015f*i,0,-.03f),V(-.03f+.03f*i,0,-.085f),.008f,.009f),P_METAL,d,m);}
  if(CHR==MENDEL){U1(sdBox(q-V(.078f,.04f,-.05f),V(.012f,.032f,.032f)),P_TOP2,d,m);U1(sdCap(q,V(.0f,-.06f,hh-.0f),V(.0f,.06f,hh-.0f),.045f,.045f),P_SASH,d,m);}
  if(CHR==MINER||CHR==MINER2)for(int s=-1;s<2;s+=2)U1(sdCap(q,V(.080f,s*.055f,hh-.03f),V(.080f,s*.055f,-hh+.04f),.015f,.015f),P_TOP2,d,m);
  if(CHR==SRULIK){U1(sdBox(q-V(.076f,0,hh-.07f),V(.012f,.030f,.06f)),P_LINEN,d,m);for(int s=-1;s<2;s+=2)U1(sdCap(q,V(.080f,s*.040f,hh-.02f),V(.086f,s*.02f,-.02f),.018f,.012f),P_TOP2,d,m);}}
 // arms
 for(int i=0;i<2;i++){V s=i?P.shR:P.shL,e=i?P.elR:P.elL,h=i?P.haR:P.haL;U1(sdCap(p,s,e,.046f*G,.038f*G),P_TOP,d,m);bool roll=CHR==HERO||CHR==HANA||CHR==CYLA||CHR==EZRA;V c=mixv(e,h,roll?.30f:.78f);U1(sdCap(p,e,c,.038f*G,.036f),P_TOP,d,m);U1(sdCap(p,c,mixv(e,h,roll?.42f:.88f),.040f,.039f),CHR==VOSK||CHR==BABA?P_SASH:P_LINEN,d,m);U1(sdCap(p,c,h,.029f,.027f),P_SKIN,d,m);U1(len(p-h)-.036f,P_SKIN,d,m);}
 // neck, head
 U1(sdCap(p,P.neck-V(0,0,.03f),P.head,.040f,.045f),P_SKIN,d,m);
 {V q=p-P.head;q=rotY(q,-P.pitch*.8f);if(CHR==MENDEL&&MODE==2){F a=.55f;q=V(q.x,q.y*cosf(a)+q.z*sinf(a),-q.y*sinf(a)+q.z*cosf(a));}
  F hd=sdEll(q,V(.100f,.094f,.112f));hd=smin(hd,sdEll(q-V(.015f,0,-.055f),V(.080f,.072f,.062f)),.03f);U1(hd,P_SKIN,d,m);U1(sdEll(q-V(.103f,0,-.015f),V(.022f,.015f,.022f)),P_SKIN,d,m);for(int s=-1;s<2;s+=2)U1(sdEll(q-V(.0f,s*.096f,-.012f),V(.020f,.014f,.026f)),P_SKIN,d,m);
  F cap=sdEll(q-V(-.008f,0,.012f),V(.112f,.108f,.120f));
  auto hair=[&](F front,F back){F f=q.x*.9f>0?front:mixf(front,back,sat(-q.x*14));F h=fmaxf(cap,-(q.z-f));U1(h,P_HAIR,d,m);};
  switch(CHR){
  case BABA:case MARTA:case SWEEP:case SWEEPB:{F k=fmaxf(sdEll(q-V(-.012f,0,.008f),V(.122f,.118f,.128f)),-(q.x*-.55f+q.z*.6f-.012f));k=fmaxf(k,q.x*.85f-q.z*.30f-.058f);U1(k,P_HAT,d,m);U1(sdCap(q,V(.045f,-.07f,.085f),V(.045f,.07f,.085f),.022f,.022f),P_HAIR,d,m);U1(fmaxf(fabsf(k+.004f)-.010f,fabsf(q.x*.85f-q.z*.30f-.050f)-.012f),P_HAT2,d,m);
    if(CHR==BABA){U1(len(q-V(.03f,-.112f,-.055f))-.034f,P_HAT2,d,m);U1(sdCap(q,V(.03f,-.112f,-.06f),V(.05f,-.135f,-.17f),.028f,.012f),P_HAT,d,m);U1(sdCap(q,V(.03f,-.112f,-.06f),V(.0f,-.140f,-.15f),.026f,.012f),P_HAT,d,m);U1(sdCap(q,V(-.07f,0,-.05f),V(-.11f,0,-.15f),.055f,.028f),P_HAT,d,m);}
    else{U1(sdCap(q,V(-.10f,0,-.03f),V(-.16f,.03f,-.14f),.030f,.014f),P_HAT,d,m);U1(sdCap(q,V(-.10f,0,-.03f),V(-.17f,-.03f,-.10f),.028f,.014f),P_HAT2,d,m);}}break;
  case ZUZKA:hair(.042f,-.085f);U1(sdCap(q,V(.088f,-.05f,.058f),V(.088f,.05f,.058f),.024f,.024f),P_HAIR,d,m);for(int s=-1;s<2;s+=2){U1(sdCap(q,V(-.02f,s*.095f,-.04f),V(.01f,s*.118f,-.20f),.030f,.022f)+.005f*sinf(q.z*90),P_HAIR,d,m);U1(len(q-V(.01f,s*.118f,-.215f))-.026f,P_SASH,d,m);}break;
  case EZRA:hair(.02f,-.05f);{F c=fmaxf(sdEll(q-V(-.012f,0,.062f),V(.126f,.122f,.080f)),-(q.z-.034f));U1(c,P_HAT,d,m);U1(fmaxf(sdCyl(q-V(-.006f,0,.042f),.119f,.013f),0.f),P_HAT2,d,m);U1(len(q-V(-.012f,0,.145f))-.014f,P_HAT2,d,m);F b=smin(sdEll(q-V(.066f,0,-.086f),V(.046f,.064f,.050f)),sdEll(q-V(.02f,0,-.075f),V(.06f,.092f,.040f)),.02f);U1(b,P_BEARD,d,m);for(int s=-1;s<2;s+=2)U1(hypotf(hypotf(q.y-s*.040f,q.z-.002f)-.027f,q.x-.104f)-.006f,P_METAL,d,m);}break;
  case CARRY:case CARRYB:hair(.03f,-.06f);{F c=fmaxf(sdEll(q-V(-.008f,0,.066f),V(.128f,.124f,.076f)),-(q.z-.036f));U1(c,P_HAT,d,m);U1(fmaxf(sdCyl(q-V(-.004f,0,.052f),.130f,.022f),0.f)-.004f,P_HAT2,d,m);U1(sdEll(q-V(.100f,0,-.046f),V(.018f,.044f,.016f)),P_BEARD,d,m);}break;
  case SKYW:hair(.055f,-.10f);{F b=smin(sdEll(q-V(.064f,0,-.088f),V(.046f,.066f,.056f)),sdEll(q-V(.02f,0,-.07f),V(.06f,.094f,.040f)),.02f);U1(b,P_BEARD,d,m);U1(sdEll(q-V(-.06f,0,-.07f),V(.07f,.10f,.07f)),P_HAIR,d,m);}break;
  case JOZEF:hair(.02f,-.10f);{V r=q-V(.0f,0,.080f);r.z-=.10f*r.x;U1(sdEll(r,V(.140f,.128f,.046f)),P_HAT,d,m);V t=q-V(.112f,0,.050f);t.z+=.30f*t.x;U1(sdBox(t,V(.042f,.074f,.008f),.006f),P_HAT2,d,m);F b=smin(sdEll(q-V(.066f,0,-.095f),V(.048f,.066f,.062f)),sdEll(q-V(.078f,0,-.170f),V(.034f,.044f,.070f)),.03f);U1(b,P_BEARD,d,m);U1(sdEll(q-V(-.055f,0,-.075f),V(.070f,.100f,.080f)),P_HAIR,d,m);}break;
  case BREL:hair(.03f,-.04f);{U1(sdCyl(q-V(-.005f,0,.070f),.112f,.030f)-.004f,P_HAT,d,m);V r=q-V(-.004f,0,.118f);r.z-=.12f*r.x;U1(sdEll(r,V(.148f,.142f,.032f)),P_HAT,d,m);V t=q-V(.115f,0,.048f);t.z+=.35f*t.x;U1(sdBox(t,V(.042f,.070f,.006f),.005f),P_DARKM,d,m);U1(len(q-V(.115f,0,.092f))-.019f,P_METAL,d,m);}break;
  case OLDM:hair(.05f,-.09f);{F c=fmaxf(sdEll(q-V(-.012f,0,.052f),V(.122f,.118f,.082f)),-(q.z-.034f));U1(c,P_HAT,d,m);F b=sdEll(q-V(.064f,0,-.092f),V(.046f,.064f,.060f));U1(b,P_BEARD,d,m);}break;
  case HERO:hair(.052f,-.055f);U1(sdEll(q-V(-.03f,0,.135f),V(.034f,.034f,.030f)),P_HAIR,d,m);U1(sdCap(q,V(.085f,-.05f,.075f),V(.06f,.06f,.085f),.026f,.03f),P_HAIR,d,m);break;
  case SRULIK:hair(.03f,-.05f);{F c=fmaxf(sdEll(q-V(-.01f,0,.065f),V(.122f,.118f,.072f)),-(q.z-.035f));U1(c,P_HAT,d,m);U1(sdBox(q-V(.105f,0,.040f),V(.040f,.066f,.007f),.006f),P_HAT,d,m);U1(fmaxf(sdCyl(q-V(-.005f,0,.044f),.116f,.012f),0.f),P_HAT2,d,m);F b=smin(sdEll(q-V(.066f,0,-.090f),V(.048f,.066f,.062f)),sdEll(q-V(.074f,0,-.140f),V(.032f,.042f,.050f)),.03f);U1(b,P_BEARD,d,m);for(int s=-1;s<2;s+=2)U1(sdCap(q,V(.03f,s*.094f,.01f),V(.035f,s*.096f,-.07f),.012f,.010f),P_BEARD,d,m);}break;
  case GOLDA:case CYLA:case WOMAN:{F k=fmaxf(sdEll(q-V(-.012f,0,.008f),V(.120f,.116f,.126f)),-(q.x*-.55f+q.z*.6f-.012f+.0f));k=fmaxf(k,q.x*.85f-q.z*.30f-.058f);U1(k,P_HAT,d,m);U1(sdCap(q,V(.045f,-.07f,.085f),V(.045f,.07f,.085f),.022f,.022f),P_HAIR,d,m);U1(fmaxf(fabsf(k+.004f)-.010f,fabsf(q.x*.85f-q.z*.30f-.050f)-.012f),P_HAT2,d,m);if(CHR==CYLA){U1(sdCap(q,V(-.10f,0,-.03f),V(-.16f,.03f,-.12f),.030f,.014f),P_HAT,d,m);U1(sdCap(q,V(-.10f,0,-.03f),V(-.17f,-.03f,-.09f),.028f,.014f),P_HAT2,d,m);}else U1(sdCap(q,V(-.07f,0,-.08f),V(-.12f,0,-.19f),.055f,.030f),P_HAT,d,m);}break;
  case HANA:hair(.05f,-.09f);{F c=fmaxf(sdEll(q-V(-.025f,0,.045f),V(.125f,.120f,.105f)),-(q.x*-.4f+q.z-.030f));U1(c,P_HAT,d,m);U1(fmaxf(fabsf(cap)-.016f,fabsf(q.x*-.4f+q.z-.036f)-.013f),P_HAT2,d,m);U1(sdEll(q-V(-.115f,0,-.05f),V(.04f,.05f,.045f)),P_HAIR,d,m);}break;
  case MENDEL:hair(.030f,-.05f);for(int i=0;i<6;i++){F a=i*1.05f;U1(sdEll(q-V(.055f*cosf(a),.055f*sinf(a),.100f),V(.045f,.045f,.032f)),P_HAIR,d,m);}U1(sdCap(q,V(.085f,-.05f,.058f),V(.09f,.04f,.05f),.022f,.022f),P_HAIR,d,m);break;
  case VOSK:hair(.03f,-.06f);U1(sdEll(q-V(-.115f,0,-.035f),V(.045f,.05f,.045f)),P_HAIR,d,m);{U1(sdCyl(q-V(-.005f,0,.070f),.112f,.030f)-.004f,P_HAT2,d,m);V r=q-V(-.004f,0,.118f);r.z-=.12f*r.x;U1(sdEll(r,V(.150f,.146f,.034f)),P_HAT,d,m);V t=q-V(.115f,0,.048f);t.z+=.35f*t.x;U1(sdBox(t,V(.042f,.070f,.006f),.005f),P_DARKM,d,m);U1(len(q-V(.115f,0,.085f))-.016f,P_METAL,d,m);}break;
  case PIN:hair(.045f,-.04f);for(int i=0;i<5;i++){F a=i*1.3f+.4f;U1(sdCap(q,V(.03f*cosf(a),.05f*sinf(a),.09f),V(.07f*cosf(a)+.02f,.085f*sinf(a),.135f),.024f,.010f),P_HAIR,d,m);}for(int s=-1;s<2;s+=2)U1(hypotf(hypotf(q.y-s*.040f,q.z-.004f)-.026f,q.x-.104f)-.006f,P_METAL,d,m);break;
  case MINER:case MINER2:hair(.04f,-.05f);{F c=fmaxf(sdEll(q-V(-.004f,0,.050f),V(.124f,.120f,.098f)),-(q.z-.036f));U1(c,P_HAT,d,m);U1(fmaxf(sdCyl(q-V(.005f,0,.042f),.142f,.008f),-1.f),P_HAT,d,m);U1(sdCap(q,V(.10f,0,.095f),V(.128f,0,.095f),.026f,.026f),P_METAL,d,m);U1(sdEll(q-V(.150f,0,.095f),V(.010f,.022f,.022f)),P_GLOW,d,m);if(CHR==MINER)U1(smin(sdEll(q-V(.060f,0,-.085f),V(.048f,.070f,.045f)),sdEll(q-V(.02f,0,-.065f),V(.06f,.09f,.045f)),.02f),P_BEARD,d,m);}break;}
 }
 // what they carry
 V hL=P.haL,hR=P.haR;
 switch(CHR){
 case HERO:U1(len(p-hR-V(.012f,-.01f,-.012f))-.030f,P_GLOW,d,m);break;
 case BABA:if(MODE!=3){V q=p-(MODE==2?hR:hL*.5f+hR*.5f)-V(.02f,0,.02f);U1((sdEll(q,V(.055f,.075f,.045f))-.03f*(vnoise(p*30.f)-.5f))*.8f,P_PROP,d,m);U1(sdEll(q-V(0,0,-.045f),V(.030f,.050f,.030f)),P_PROP2,d,m);}break;
 case ZUZKA:{V q=p-(hL+hR)*.5f-V(.015f,0,.005f);U1(sdCyl(q,.046f,.058f)-.006f,P_GLOW,d,m);U1(sdCyl(q-V(0,0,.072f),.044f,.012f),P_METAL,d,m);}break;
 case EZRA:if(SIT){V q=p-hL-V(.02f,-.03f,.03f);U1(fminf(sdBox(q-V(-.03f,0,.045f),V(.032f,.034f,.075f),.018f),sdBox(q-V(.03f,0,-.02f),V(.080f,.036f,.030f),.018f)),P_PROP,d,m);if(MODE==2){U1(sdCap(p,hR+V(.01f,.01f,.0f),hR+V(.03f,.02f,.07f),.009f,.005f),P_METAL,d,m);}V r=p-V(.13f,.02f,.355f);if(MODE==4)U1(sdBox(r,V(.080f,.034f,.028f),.016f),P_PROP,d,m);}break;
 case MARTA:if(MODE==2){V q=p-hR-V(.02f,.01f,.05f);U1((sdEll(q,V(.030f,.030f,.065f))-.02f*(vnoise(p*30.f)-.5f))*.8f,P_PROP,d,m);V r=p-V(.17f,.02f,.355f);U1((sdEll(r,V(.075f,.080f,.028f))-.02f*(vnoise(p*26.f)-.5f))*.8f,P_PROP,d,m);U1(sdEll(r-V(0,-.03f,.012f),V(.045f,.040f,.022f)),P_PROP2,d,m);}else if(MODE<2){V q=p-hL-V(.0f,.03f,-.03f);U1((sdEll(q,V(.050f,.040f,.085f))-.03f*(vnoise(p*26.f)-.5f))*.8f,P_PROP,d,m);}break;
 case SWEEP:{V a,b;if(MODE==2){b=hL+(hL-hR)*.6f;a=V(.30f+.14f*s_(),.03f,.05f);}else{b=hR+V(.03f,-.01f,.40f);a=hR+V(-.02f,0,-.36f);}V u=norm(b-a);U1(sdCap(p,a+u*.12f,b,.013f,.013f),P_PROP,d,m);V q=p-a;F t=dot(q,u);F r=len(q-u*t);U1((fmaxf(r-(.030f+.045f*sat((.14f-t)/.16f)),fmaxf(-t-.02f,t-.15f))+.006f*sinf(q.y*150))*.8f,P_PROP2,d,m);}break;
 case SWEEPB:{V b=MODE==2?V(.30f,0,.10f):MODE==3?V(.32f,-.06f,.10f):hR+V(.02f,-.01f,-.12f);if(MODE==2)U1(sdCap(p,V(.24f,0,sz_()+.2f),V(.30f,0,.18f),.010f,.010f),P_PROP2,d,m);V q=p-b;F r=hypotf(q.x,q.y);U1(fmaxf(r-(.060f+.18f*(q.z+.06f)),fabsf(q.z)-.058f)*.85f,P_PROP,d,m);U1(fmaxf(r-(.064f+.18f*(q.z+.06f)),fabsf(q.z-.02f)-.008f)*.85f,P_PROP2,d,m);U1(fmaxf(hypotf(hypotf(q.y,q.z-.05f)-.066f,q.x)-.006f,-(q.z-.05f)),P_PROP2,d,m);}break;
 case CARRY:{V q=p-(MODE==2?V(.33f,0,.13f):P.shR+V(-.02f,.01f,.16f));V e=MODE==2?V(.13f,.16f,.12f):V(.17f,.105f,.105f);U1((sdEll(q,e)-.03f*(vnoise(p*9.f)-.5f))*.8f,P_PROP,d,m);U1((MODE==2?hypotf(hypotf(q.x,q.z)-.125f,q.y):hypotf(hypotf(q.y,q.z)-.106f,q.x))-.012f,P_PROP2,d,m);}break;
 case JOZEF:{V g=hL+V(.0f,.01f,.0f);U1(sdCap(p,V(g.x+.05f,g.y+.03f,0),g+V(0,0,.05f),.016f,.016f),P_PROP,d,m);U1(sdCap(p,g+V(.03f,0,.055f),g+V(-.04f,0,.055f),.018f,.016f),P_PROP,d,m);V q=p-hR-V(.02f,0,-.11f);U1(sdBox(q,V(.032f,.032f,.044f),.010f),P_GLOW,d,m);U1(sdBox(q-V(0,0,.056f),V(.040f,.040f,.010f)),P_PROP2,d,m);U1(sdBox(q+V(0,0,.052f),V(.040f,.040f,.010f)),P_PROP2,d,m);U1(sdCap(q,V(0,0,.06f),V(-.01f,0,.11f),.008f,.008f),P_PROP2,d,m);}break;
 case BREL:if(MODE!=4){V q=rotY(p-(MODE==3?hL:(hL+hR)*.5f)-V(.035f,0,.03f),MODE==2?.75f:1.0f);U1(sdBox(q,V(.088f,.070f,.008f),.004f),P_PROP,d,m);U1(sdBox(q-V(-.004f,0,.011f),V(.074f,.060f,.005f)),P_PAPER,d,m);if(MODE==2)U1(sdCap(p,hR+V(.012f,.01f,.0f),hR+V(-.03f,-.01f,.085f),.009f,.006f),P_METAL,d,m);}else{V q=p-(hL+hR)*.5f-V(.03f,0,.02f);U1(sdBox(q,V(.006f,.060f,.075f)),P_PAPER,d,m);}break;
 case OLDM:{V q=p-hL-V(.02f,.03f,-.075f);F e=sdEll(q,V(.090f,.068f,.058f));U1(fmaxf(e,q.z-.02f),P_PROP,d,m);U1(sdEll(q-V(0,0,.012f),V(.076f,.056f,.026f)),P_PROP2,d,m);F ar=hypotf(hypotf(q.x,q.z-.02f)-.070f,q.y)-.008f;U1(fmaxf(ar,-q.z),P_PROP,d,m);}break;
 case SRULIK:{if(MODE==2){V q=rotY(p-hL-V(.035f,-.045f,.03f),.5f);U1(sdBox(q,V(.075f,.115f,.012f),.006f),P_PROP,d,m);U1(sdBox(q-V(0,.055f,.014f),V(.062f,.048f,.008f)),P_PAPER,d,m);U1(sdBox(q-V(0,-.055f,.014f),V(.062f,.048f,.008f)),P_PAPER,d,m);}else{V q=p-hL-V(.01f,.012f,.045f);U1(sdBox(q,V(.085f,.024f,.115f),.008f),P_PROP,d,m);U1(sdBox(q,V(.080f,.017f,.118f)),P_PAPER,d,m);}}break;
 case GOLDA:{V q=p-hR-V(.02f,0,-.105f);U1(sdBox(q,V(.034f,.034f,.046f),.012f),P_GLOW,d,m);U1(sdBox(q-V(0,0,.058f),V(.040f,.040f,.010f)),P_METAL,d,m);U1(sdBox(q+V(0,0,.054f),V(.040f,.040f,.010f)),P_METAL,d,m);U1(sdCap(q,V(0,0,.06f),V(-.01f,0,.105f),.008f,.008f),P_METAL,d,m);}break;
 case CYLA:if(MODE==2){V q=p-hL-V(.045f,-.02f,.03f);U1(sdCyl(q,.034f,.042f),P_PROP,d,m);U1(len(p-hR-V(.01f,0,.01f))-.036f,P_LINEN,d,m);}break;
 case HANA:{V a,b;if(MODE==2){a=hR+V(-.16f,-.02f,-.02f);b=hL+V(.24f,.03f,.02f);}else{a=hR+V(-.02f,0,-.30f);b=hR+V(.03f,-.01f,.42f);}U1(sdCap(p,a,b,.014f,.014f),P_PROP,d,m);V u=norm(b-a);V q=p-b;F t=dot(q,u);V r=q-u*t;V side=MODE==2?V(0,1,0):V(0,1,0);F sy=dot(r,side);V rr=r-side*sy;U1(fmaxf(hypotf(fmaxf(fabsf(t-.06f)-.05f,0),sy)-.068f,len(rr)-.010f)*.8f,P_PROP2,d,m);if(MODE==2)U1(sdEll(q-u*.06f-V(0,0,.035f),V(.055f,.05f,.035f)),P_BREAD,d,m);}break;
 case VOSK:case PIN:{V q=rotY(p-hL-V(.035f,-.03f,.035f),CHR==PIN&&MODE!=2?1.25f:.75f);U1(sdBox(q,V(.080f,.062f,.007f),.004f),P_PROP,d,m);U1(sdBox(q-V(-.004f,0,.010f),V(.066f,.052f,.005f)),P_PAPER,d,m);if(CHR==VOSK||MODE==2)U1(sdCap(p,hR+V(.012f,.01f,.0f),hR+V(-.03f,-.01f,.085f),.009f,.006f),P_METAL,d,m);}break;
 case MINER:{if(MODE!=2){V a=hR+V(.10f,.02f,-.05f),b=hR+V(-.22f,-.02f,.12f);U1(sdCap(p,a,b,.015f,.015f),P_PROP,d,m);V u=norm(b-a);V n(u.z,0,-u.x);V c=b;U1(smin(sdCap(p,c,c+n*.12f-u*.03f,.018f,.008f),sdCap(p,c,c-n*.12f-u*.03f,.018f,.008f),.01f),P_METAL,d,m);}else{V a=V(.13f,-.03f,.0f),b=hR+V(.03f,.03f,.06f);U1(sdCap(p,a,b,.015f,.015f),P_PROP,d,m);U1(sdCap(p,V(.13f,-.15f,.045f),V(.13f,.09f,.045f),.018f,.014f),P_METAL,d,m);}}break;
 case WOMAN:{V q=p-hL-V(.03f,.04f,-.055f);F e=sdEll(q,V(.095f,.070f,.060f));U1(fmaxf(e,q.z-.02f),P_PROP,d,m);U1(sdEll(q-V(0,0,.015f),V(.080f,.058f,.030f)),P_PROP2,d,m);F ar=hypotf(hypotf(q.x,q.z-.02f)-.075f,q.y)-.008f;U1(fmaxf(ar,-q.z),P_PROP,d,m);}break;
 case MINER2:if(MODE==2){V q=p-hR-V(.03f,.03f,.02f);U1(sdCyl(q,.030f,.036f),P_METAL,d,m);}else{V q=p-hL-V(.0f,.02f,-.09f);U1(sdBox(q,V(.045f,.032f,.055f),.01f),P_METAL,d,m);U1(sdCap(q,V(0,0,.05f),V(0,0,.09f),.008f,.008f),P_METAL,d,m);}break;}
 return d*S*.9f;}
static V sh(unsigned c,F k){return hex(c)*k;}
static Mat material0(int m,V w,V n);
Mat material(int m,V w,V n){Mat M=material0(m,w,n);if(CHR==MARTA&&MODE==4){F g=(M.a.x*.4f+M.a.y*.5f+M.a.z*.2f);V v=V(.62f,.56f,.80f)*(g*1.5f+.03f);M.a=mixv(M.a,v,m==P_SKIN?.55f:.92f);}return M;}
static Mat material0(int m,V w,V n){const Look&L=LK[CHR];Mat M;F S=L.h;V p((w.x*CA+w.y*SA)/S,(-w.x*SA+w.y*CA)/S,w.z/S);F t=.88f+.24f*vnoise(p*14.f);
 switch(m){
 case P_SKIN:{V c=hex(L.skin);V q=rotY(p-PO.head,-PO.pitch*.8f);bool til=CHR==MENDEL&&MODE==2;if(til){F a=.55f;q=V(q.x,q.y*cosf(a)+q.z*sinf(a),-q.y*sinf(a)+q.z*cosf(a));}
   if(q.x>.035f&&fabsf(q.y)<.09f&&q.z>-.11f&&q.z<.10f){F e=fmaxf(fabsf(fabsf(q.y)-.040f)-.0150f,fabsf(q.z-.004f)-.019f);if(e<0){c=hex(0x17120f);if(CHR==MARTA&&MODE==4&&q.z<.004f)M.e=V(1.5f,1.1f,.55f);}else if(fabsf(fabsf(q.y)-.042f)<.026f&&fabsf(q.z-.040f)<.009f)c=hex(L.hair)*.9f;else if(fabsf(q.y)<.026f&&fabsf(q.z+.062f)<.0085f)c=hex(L.skin)*.42f;else if(fabsf(fabsf(q.y)-.062f)<.018f&&fabsf(q.z+.030f)<.018f)c=mixv(c,hex(0xc06a50),.28f);}
   bool ink=(CHR==SRULIK||CHR==PIN)&&len(p-PO.haR)<.05f&&p.x>PO.haR.x;if(ink)c=c*.35f;if(CHR==HANA&&(len(p-PO.elL)<.16f||len(p-PO.elR)<.16f)&&vnoise(p*38.f)>.70f)c=mixv(c,hex(0xa04a34),.7f);M.a=c*1.05f;return M;}
 case P_HAIR:M.a=sh(L.hair,.8f+.5f*vnoise(p*V(30,30,8)));return M;case P_BEARD:M.a=sh(L.beard,.8f+.35f*vnoise(p*V(30,30,8)));return M;
 case P_TOP:{V c=sh(L.top,t);if(CHR==HERO&&p.x<0&&fabsf(p.y)<.008f)c=c*.7f;if(CHR==PIN&&p.x>.05f&&fabsf(p.y)<.012f&&fractf(p.z*18)<.35f)c=hex(0xc8ccd4);M.a=c;return M;}
 case P_TOP2:{V c=sh(L.top2,t);if(CHR==MARTA&&fractf((p.y-p.z)*16)<.3f)c=hex(0xe8a040);if(CHR==GOLDA||CHR==WOMAN||CHR==BABA||CHR==SWEEP||CHR==SWEEPB){if(fractf((p.y+p.z)*22)<.2f)c=c*.7f;}M.a=c;return M;}
 case P_LEG:{V c=sh(L.leg,t);if(L.skirt>0){if(CHR==BABA&&fabsf(p.z-L.skirt-.055f)<.026f){F a=fractf(atan2f(p.y,p.x)*14/6.2832f)-.5f;c=fabsf(a)*.10f+fabsf(p.z-L.skirt-.055f)<.022f?hex(0xdca040):hex(0x561c28);}else if(fabsf(p.z-L.skirt-.035f)<.012f)c=CHR==HANA||CHR==CYLA?hex(0xc89a4a):hex(L.top2);if(CHR==ZUZKA&&p.z<L.skirt)c=hex(0x241e18);if(fractf(atan2f(p.y,p.x)*9/6.2832f)<.2f)c=c*.8f;}M.a=c;return M;}
 case P_BOOT:M.a=sh(L.boot,t);M.gloss=.15f;return M;
 case P_HAT:{V c=sh(L.hat,t);if((CHR==GOLDA||CHR==CYLA||CHR==WOMAN||isWoman(CHR)&&CHR>=BABA)&&vnoise(p*26.f+V(3,3,3))>.70f)c=hex(L.hat2);M.a=c;return M;}case P_HAT2:M.a=sh(L.hat2,t);return M;
 case P_APRON:{V c=sh(L.apron,t);if(CHR==CYLA&&fabsf(p.z-.22f)<.012f)c=hex(0x8a2c38);if(CHR==HANA)c=mixv(c,hex(0xf4ecd8),.5f*vnoise(p*20.f));M.a=c;return M;}
 case P_LINEN:M.a=hex(0xe4d9ba)*t;return M;case P_SASH:M.a=(CHR==MENDEL?hex(0x9a3a34):hex(L.sash))*t;return M;
 case P_PROP:{static const unsigned c[NCH]={0x3a281c,0x7a4a26,0,0x9a6a3e,0xa07a4c,0,0x3a4250,0x6a5238,0x8a6238,0xa8824e,0};M.a=sh(CHR<=MINER2?c[CHR]:WPC[CHR-BABA][0],CHR==BABA||CHR==MARTA?.7f+.6f*vnoise(p*34.f):t);return M;}
 case P_PROP2:{static const unsigned c[NCH]={0x5a86ae,0,0,0,0xd8bf90,0,0,0,0,0x7a9a5a,0};V k=sh(CHR<=MINER2?c[CHR]:WPC[CHR-BABA][1],t);if(CHR==WOMAN&&vnoise(p*34.f)>.55f)k=hex(0xc05a3a);M.a=k;return M;}
 case P_PAPER:M.a=hex(0xe8dcbc)*(fractf(p.z*40)<.25f?.75f:1.f);return M;case P_METAL:M.a=(CHR==BREL?hex(0xc0a864):CHR==ZUZKA?hex(0x8a7a4a):CHR==HERO?hex(0xb8863a):CHR==MINER2||CHR==MINER||CHR==CYLA||CHR==GOLDA?hex(0xa8763e):hex(0x9aa4b0));M.gloss=.8f;return M;
 case P_GLOW:M.a=V(.5f,.35f,.15f);M.e=CHR==HERO?V(1.7f,.82f,.20f):CHR==ZUZKA?V(1.2f,.95f,.40f)*(.35f+1.5f*smooth(.55f,.75f,vnoise(p*30.f))):V(2.4f,1.3f,.38f);return M;case P_BREAD:M.a=hex(0xc48a4a);return M;case P_DARKM:M.a=hex(0x2a1c14);return M;}
 return M;}
int main(int c,char**v){ // out ss : every character, 8 directions, 22 frames
 if(getenv("VIEWP")){ // one figure, seen by the eye-level camera: px,py,facing x,facing y,character,mode,phase | camera as in town.cpp
  F E[8]={0},Q[7]={0};auto rd=[](const char*n,F*o,int k){char b[200];strcpy(b,getenv(n));int i=0;for(char*t=strtok(b,",");t&&i<k;t=strtok(0,","))o[i++]=atof(t);};rd("CAM",E,7);rd("VIEWP",Q,7);V at(Q[0],Q[1],0);
  lookAt(V(E[0],E[1],E[2])-at,V(E[3],E[4],E[5])-at,E[6]);FARZ=30;if(getenv("SUN")){F a[3];rd("SUN",a,3);MOON=norm(V(a[0],a[1],a[2]));}CHR=(int)Q[4];MODE=(int)Q[5];PH=Q[6];F l=hypotf(Q[2],Q[3]);CA=Q[2]/l;SA=Q[3]/l;pose();SPR=false;
  V Fi(2.6f,.95f,.25f);LIGHTS.push_back({V(12.55f,10.45f,1.15f)-at,Fi*1.3f,9});LIGHTS.push_back({V(10.45f,12.55f,1.15f)-at,Fi*1.3f,9});V h=PO.haR;LIGHTS.push_back({V((h.x*CA-h.y*SA),h.x*SA+h.y*CA,h.z),V(2.2f,1.05f,.25f),.55f});
  render(v[1],atoi(v[2]),atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),2);return 0;}
 int ss=atoi(v[2]);const int FW=48,FH=60;int one=c>3?atoi(v[3]):-1;struct Fr{int mode;F ph;};std::vector<Fr> fr;for(int i=0;i<2;i++)fr.push_back({0,(F)(i?-1.57f:1.57f)});for(int i=0;i<8;i++)fr.push_back({1,i*6.28318f/8});for(int i=0;i<4;i++)fr.push_back({2,i*6.28318f/4+.4f});for(int i=0;i<4;i++)fr.push_back({3,i*6.28318f/4+.2f});if(one>=BABA)for(int i=0;i<4;i++)fr.push_back({4,i*6.28318f/4+.3f});
 int NF=fr.size();for(int k=0;k<NCH;k++){if(one>=0&&k!=one)continue;CHR=k;LIGHTS.clear();std::vector<F> buf((size_t)FW*NF*FH*8*CH);
  for(int d=0;d<8;d++){DIRA=d*3.14159265f/4;CA=cosf(DIRA);SA=sinf(DIRA);for(int f=0;f<NF;f++){MODE=fr[f].mode;PH=fr[f].ph;pose();LIGHTS.clear();
   auto wl=[&](V q){return V((q.x*CA-q.y*SA)*LK[k].h,(q.x*SA+q.y*CA)*LK[k].h,q.z*LK[k].h);};if(k==HERO)LIGHTS.push_back({wl(PO.haR+V(.02f,-.03f,0)),V(1.1f,.55f,.15f),.34f});if(k==ZUZKA)LIGHTS.push_back({wl((PO.haL+PO.haR)*.5f+V(.09f,0,.02f)),V(1.3f,.95f,.42f),.42f});if(k==JOZEF)LIGHTS.push_back({wl(PO.haR+V(.10f,0,-.06f)),V(1.6f,.90f,.32f),.55f});if(k==GOLDA)LIGHTS.push_back({wl(PO.haR+V(.10f,0,-.06f)),V(1.6f,.85f,.28f),.55f});if(k==MINER||k==MINER2)LIGHTS.push_back({wl(PO.head+V(.24f,0,.06f)),V(.7f,.38f,.12f),.3f});
   char tmp[64];sprintf(tmp,"/tmp/pf%d.bin",one);render(tmp,-FW/2,-FH+12,FW,FH,ss,1.3f);FILE*g=fopen(tmp,"rb");int hd[4];if(fread(hd,4,4,g)!=4)return 1;std::vector<F> b((size_t)FW*FH*CH);if(fread(b.data(),4,b.size(),g)!=b.size())return 1;fclose(g);for(int y=0;y<FH;y++)memcpy(&buf[(((size_t)d*FH+y)*FW*NF+f*FW)*CH],&b[(size_t)y*FW*CH],FW*CH*4);}}
  char nm[200];sprintf(nm,"%s_%d.bin",v[1],k);FILE*g=fopen(nm,"wb");int hd[4]={FW*NF,FH*8,0,0};fwrite(hd,4,4,g);fwrite(buf.data(),4,buf.size(),g);fclose(g);}
}
