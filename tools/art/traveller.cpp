// The traveller of the title picture, seen from behind and close by.
// Local frame: x to his right, y ahead of him, z up; he is 1 unit tall.
#include "engine.h"
int tagOf(int m,V){return m;}
typedef unsigned long long U;U VIS=1,OCC=1;std::vector<Light> LIGHTS;bool SPR=true;V MOON=norm(V(-.55f,.50f,.66f));
enum{T_SKIN=1,T_HAIR,T_COAT,T_LINEN,T_RED,T_GOLD,T_LEG,T_BOOT,T_SOLE,T_BELT,T_METAL,T_BLUE,T_PATCH,T_GLOW,T_TIE};
static F CA=1,SA=0,WIND=0;static V AT;
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static const F TALL=1.07f;
static inline V toL(V w){w=w*(1/TALL);return V(w.y*CA-w.x*SA,w.x*CA+w.y*SA,w.z);}        // his right is on the viewer's right
static inline F nz(V p,F s){return vnoise(p*s)-.5f;}
static V rotZ(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
static F lerp5(F z,const F(*k)[2],int n){for(int i=0;i<n-1;i++)if(z<k[i+1][0]){F t=smooth(k[i][0],k[i+1][0],z);return mixf(k[i][1],k[i+1][1],t);}return k[n-1][1];}
// weight on the right leg, the left one a little ahead and turned out
static const V HIPR(.050f,0,.50f),KNR(.060f,.010f,.275f),ANR(.058f,-.012f,.050f),HIPL(-.052f,.0f,.495f),KNL(-.078f,.040f,.275f),ANL(-.086f,.030f,.050f);
static const V SHR(.104f,-.002f,.757f),ELR(.147f,-.012f,.600f),HAR(.128f,.050f,.470f),SHL(-.106f,.0f,.750f),ELL(-.148f,-.024f,.590f),HAL(-.160f,.012f,.446f);
static const V PC(-.122f,-.040f,.716f);      // the mended patch, left shoulder
static const V HEAD(.010f,.020f,.918f);static const F TURN=-.62f;                    // he looks towards the idol
static F coatR(F z,bool deep){static const F W[][2]={{.375f,.150f},{.46f,.132f},{.565f,.095f},{.66f,.104f},{.735f,.112f},{.785f,.088f},{.825f,.050f}},D[][2]={{.375f,.104f},{.46f,.092f},{.565f,.070f},{.66f,.076f},{.745f,.076f},{.79f,.066f},{.825f,.046f}};return lerp5(z,deep?D:W,7);}
static F coat(V p,F&an){F z=clampf(p.z,.375f,.825f);F t=sat((.55f-z)/.175f);p.x-=.012f*sinf(WIND)*t*t;F lean=.010f*(z-.5f);V q(p.x-.004f,p.y-lean,0);F a=coatR(z,false),b=coatR(z,true);an=atan2f(q.x/a,-q.y/b);
 F k=hypotf(q.x/a,q.y/b);F d=(k-1)*fminf(a,b);d-=.0075f*t*(sinf(an*8+.6f*sinf(WIND)*t+z*9)+.5f*sinf(an*15-z*14));d-=.0035f*smooth(.52f,.62f,z)*(1-smooth(.70f,.78f,z))*sinf((p.z+p.x*.55f)*92+2*nz(p,18));d-=.0035f*nz(p,22);
 F hem=.392f+.010f*sinf(an*3+1)+.012f*sinf(WIND+an*2)*sat(fabsf(an)*.6f);F e=fmaxf(d,fmaxf(hem-p.z,p.z-.822f));F slit=fabsf(p.x-.004f-.006f*sinf(p.z*40))-(.0025f+.020f*sat((.50f-p.z)/.11f));if(p.y<0)e=fmaxf(e,-fmaxf(slit,p.z-.505f));return e*.72f;}
static F arm(V p,V s,V e,V h,int&m,F&D,bool right){F bend=expf(-powf(len(p-e)/.055f,2));F fold=.0045f*sinf((p.z*1.0f+p.x*.4f)*150)*bend+.003f*sinf(p.z*96+p.x*40+p.y*30)+.003f*nz(p,30);
 F u=smin(sdCap(p,s,e,.0425f,.0365f),sdEll(p-s-V(0,0,-.010f),V(.0445f,.0450f,.0450f)),.02f);V c=mixv(e,h,.42f);u=smin(u,sdCap(p,e,c,.0370f,.0340f),.015f);U1((u+fold)*.75f,T_COAT,D,m);
 V ax=norm(h-e);auto ring=[&](F at,F hw,F r,F th,int id){V o=mixv(e,h,at);F q=dot(p-o,ax);F R=len(p-o-ax*q);U1((hypotf(fmaxf(fabsf(q)-hw,0),R-r+.0012f*sinf(atan2f(p.x-o.x,p.y-o.y)*6))-th)*.8f,id,D,m);};
 ring(.400f,.007f,.0330f,.0066f,T_COAT);ring(.345f,.0045f,.0368f,.0022f,T_RED);ring(.470f,.0085f,.0300f,.0046f,T_LINEN);ring(.515f,.004f,.0290f,.0040f,T_LINEN);
 U1(sdCap(p,mixv(e,h,.45f),mixv(e,h,.90f),.0290f,.0205f),T_SKIN,D,m);
 if(right){V q=p-h-V(0,.006f,-.010f);F f=sdEll(q,V(.0245f,.0290f,.0310f));for(int i=0;i<4;i++)f=smin(f,sdCap(q,V(-.014f,.020f-.012f*i*.0f,.014f-.0105f*i),V(.020f,.018f,.012f-.0105f*i),.0095f,.0090f),.004f);f=smin(f,sdCap(q,V(-.020f,-.004f,.016f),V(-.006f,.026f,.004f),.0105f,.0085f),.005f);
  F gap=1e3f;for(int i=0;i<3;i++)gap=fminf(gap,hypotf(q.z-(.0085f-.0105f*i),fmaxf(fabsf(q.x)-.022f,0))-.0024f);U1(f,T_SKIN,D,m);U1(fmaxf(gap,f-.0016f),T_GLOW,D,m);}
 else{V q=p-h;F f=sdEll(q-V(0,.002f,-.014f),V(.0150f,.0235f,.0290f));for(int i=0;i<4;i++){F y=.019f-.0125f*i;F l=i==0?.045f:i==3?.040f:.050f;f=smin(f,sdCap(q,V(0,y,-.030f),V(.006f+.003f*i,y*.9f,-.030f-l),.0078f,.0060f),.004f);}f=smin(f,sdCap(q,V(.004f,.018f,-.004f),V(.012f,.034f,-.036f),.0085f,.0065f),.006f);U1(f,T_SKIN,D,m);}
 return D;}
static void leg(V p,V h,V k,V a,F out,bool left,F&d,int&m){
 F up=sdCap(p,h,k,.056f,.050f);F fo=.0045f*sinf(p.z*105+p.x*60+p.y*40)+.0035f*nz(p,26);U1((smin(up,sdEll(p-k-V(0,-.004f,-.006f),V(.060f,.060f,.036f)),.02f)+fo)*.75f,T_LEG,d,m);
 V kk=mixv(k,a,.10f);V ax=norm(a-kk);F q=dot(p-kk,ax),L=len(a-kk);V o=p-kk-ax*q;F R=len(o);F t=sat(q/L);F r=mixf(.0500f,.0350f,smooth(.15f,.95f,t))+.004f*sinf(t*3.1f);F wr=.0035f*sinf(t*46+4*nz(p,12))*smooth(.55f,.85f,t)+.002f*nz(p,40);U1((fmaxf(R-r+wr,fmaxf(-q,q-L-.01f)))*.8f,T_BOOT,d,m);
 U1((hypotf(fmaxf(fabsf(q-.006f)-.012f,0),R-.0525f)-.0052f+.002f*nz(p,30))*.8f,T_BOOT,d,m);
 V f=rotZ(p-V(a.x,a.y,0),out);F ft=smin(sdEll(f-V(0,.004f,.040f),V(.036f,.046f,.044f)),sdEll(f-V(0,.075f,.024f),V(.033f,.062f,.026f)),.03f);ft=fmaxf(ft,.004f-f.z);U1(ft,T_BOOT,d,m);
 U1(sdBox(f-V(0,-.018f,.009f),V(.029f,.026f,.011f),.006f),T_SOLE,d,m);U1(sdBox(f-V(0,.066f,.004f),V(.033f,.066f,.006f),.005f),T_SOLE,d,m);
 if(left){for(int i=0;i<2;i++){V c=mixv(kk,a,.79f+.075f*i);V n=norm(ax+V(.10f*(i?-1:1),.05f,0));F z=dot(p-c,n);F rr=len(p-c-n*z);U1(hypotf(z,rr-.0385f)-.0040f,T_BLUE,d,m);}V c=mixv(kk,a,.80f)+V(-.034f,-.018f,0);U1(sdCap(p,c,c+V(-.010f+.006f*sinf(WIND),-.008f,-.030f),.0036f,.0026f),T_BLUE,d,m);U1(sdCap(p,c,c+V(.008f+.006f*sinf(WIND+1),-.012f,-.024f),.0036f,.0026f),T_BLUE,d,m);U1(len(p-c)-.0068f,T_BLUE,d,m);}}
F map(V w,U,int&m){V p=toL(w-AT);m=0;F d=1e3;F bd=sdBox(p-V(0,.03f,.5f),V(.26f,.20f,.56f));if(bd>.15f)return (bd+.02f)*TALL;
 leg(p,HIPR,KNR,ANR,-.10f,false,d,m);leg(p,HIPL,KNL,ANL,.42f,true,d,m);
 F an;F c=coat(p,an);U1(c,T_COAT,d,m);
 // hem and yoke: the band of diamonds; the crossed red braid; belt
 F sf=c/.72f;auto on=[&](F mask,F th,int id){U1(fmaxf(sf-th,mask)*.7f,id,d,m);};
 if(p.y<.05f){F x=p.x-.004f;for(int s=-1;s<2;s+=2){F t=sat((.752f-p.z)/.165f);F cx=s*mixf(.066f,-.066f,t);on(fmaxf(fabsf(x-cx)*.84f-.0062f,fabsf(p.z-.6695f)-.0830f),.0042f,T_RED);}
  F bz=fabsf(p.z-.7640f)-.0125f;on(fmaxf(bz,fabsf(x)-.105f),.0022f,T_RED);}
 {F z=p.z-.566f-.010f*p.x;F k=hypotf((p.x-.004f)/(coatR(.566f,false)),(p.y-.001f)/coatR(.566f,true));F r=(k-1)*.070f;U1((fmaxf(fabsf(r-.004f)-.0060f,fabsf(z)-.0165f)-.002f)*.8f,T_BELT,d,m);V q=p-V(.052f,-.078f,.562f);U1(sdCap(q,V(0,0,0),V(-.010f+.006f*sinf(WIND),-.010f,-.085f),.0078f,.0062f),T_BELT,d,m);U1(sdBox(rotZ(q-V(0,-.004f,0),.75f),V(.015f,.006f,.020f),.004f),T_BELT,d,m);}
 arm(p,SHR,ELR,HAR,m,d,true);arm(p,SHL,ELL,HAL,m,d,false);
 {V q=p-PC;F e=fmaxf(fabsf(q.x+.28f*q.z)-.026f,fabsf(q.z-.22f*q.x)-.024f);F a=smin(sdCap(p,SHL,ELL,.0425f,.0365f),sdEll(p-SHL-V(0,0,-.010f),V(.0445f,.0450f,.0450f)),.02f);U1(fmaxf(fmaxf(e,p.y),a-.0042f)*.7f,T_PATCH,d,m);}
 // neck, linen collar, standing collar with red edge
 U1(sdCap(p,V(.002f,.006f,.79f),V(.006f,.014f,.872f),.0370f,.0340f),T_SKIN,d,m);
 {V q=p-V(.003f,.006f,0);F r=hypotf(q.x,q.y*1.05f);F lift=.006f*cosf(atan2f(q.x,-q.y));U1(fmaxf(fabsf(r-.0455f-.10f*(p.z-.82f))-.0048f,fabsf(p.z-.8260f-lift)-.0230f)*.8f,T_COAT,d,m);U1((hypotf(r-.0480f,p.z-.8500f-lift)-.0048f)*.9f,T_RED,d,m);U1(fmaxf(fabsf(r-.0405f)-.0040f,fabsf(p.z-.848f-lift)-.0130f)*.8f,T_LINEN,d,m);}
 // head
 {V q=p-HEAD;q=rotZ(q,-TURN);F cp=cosf(.10f),sp=sinf(.10f);q=V(q.x,q.y*cp+q.z*sp,q.z*cp-q.y*sp);
  F h=sdEll(q-V(0,-.004f,.012f),V(.0560f,.0670f,.0620f));h=smin(h,sdEll(q-V(0,.020f,-.028f),V(.0420f,.0440f,.0470f)),.022f);h=smin(h,sdEll(q-V(0,.066f,-.006f),V(.0085f,.0140f,.0160f)),.010f);h=smin(h,sdEll(q-V(0,.052f,-.056f),V(.016f,.014f,.012f)),.012f);U1(h,T_SKIN,d,m);
  for(int s=-1;s<2;s+=2){V e=q-V(s*.0550f,-.006f,-.008f);U1(fmaxf(sdEll(e,V(.0085f,.0150f,.0205f)),-sdEll(e-V(s*.006f,.003f,.002f),V(.0055f,.0080f,.0120f)))*.9f,T_SKIN,d,m);}
  // hair: combed up and back into a knot; grooves run towards the tie
  V tie(0,-.052f,.070f);V u=q-tie;F ang=atan2f(u.x,-u.z-.35f*u.y);F gr=.0024f*sinf(ang*26)+.0016f*sinf(ang*47+1);
  F cap=sdEll(q-V(0,-.010f,.015f),V(.0635f,.0715f,.0680f));F face=fmaxf(q.y*.92f-q.z*.55f-.012f,-(q.z+.050f+.35f*q.y));cap=smax(cap,face,.010f);U1((cap+gr)*.75f,T_HAIR,d,m);
  F nape=sdEll(q-V(0,-.040f,-.036f),V(.040f,.026f,.034f));U1((nape+gr)*.75f,T_HAIR,d,m);
  V k=q-V(0,-.066f,.086f);F bun=sdEll(k,V(.0300f,.0270f,.0270f));F tw=.0034f*sinf(atan2f(k.x,k.z)*5+len(k)*150);U1((bun+tw)*.7f,T_HAIR,d,m);{V r=q-V(0,-.055f,.070f);V n=norm(V(0,-.62f,.78f));F z=dot(r,n);F rr=len(r-n*z);U1(hypotf(z,rr-.0190f)-.0048f,T_TIE,d,m);U1(sdCap(r,V(.012f,-.014f,.002f),V(.030f+.012f*sinf(WIND),-.034f,-.030f+.006f*sinf(WIND+1)),.0040f,.0026f),T_TIE,d,m);U1(sdCap(r,V(.008f,-.016f,0),V(.010f+.014f*sinf(WIND+.5f),-.036f,-.044f),.0040f,.0026f),T_TIE,d,m);}
  static const F S[][7]={{.040f,-.030f,-.030f,.052f,-.044f,-.092f,.0085f},{-.036f,-.036f,-.034f,-.050f,-.052f,-.098f,.0080f},{.010f,-.058f,-.036f,.018f,-.070f,-.090f,.0085f},{-.014f,-.056f,-.040f,-.018f,-.066f,-.104f,.0078f},{.056f,.018f,.020f,.066f,.020f,-.052f,.0068f},{.0f,-.072f,.104f,.026f,-.090f,.122f,.0060f},{-.006f,-.076f,.100f,-.030f,-.092f,.112f,.0055f}};
  for(auto&s:S){V a(s[0],s[1],s[2]),b(s[3]+.012f*sinf(WIND+s[0]*30),s[4]+.004f*cosf(WIND),s[5]);V mid=(a+b)*.5f+V(.008f*(s[0]>0?1:-1),-.006f,0);U1(smin(sdCap(q,a,mid,s[6],s[6]*.8f),sdCap(q,mid,b,s[6]*.8f,.0022f),.004f)*.9f,T_HAIR,d,m);}}
 return d*.95f*TALL;}
static V tn(unsigned a,unsigned b,F t){return mixv(hex(a),hex(b),sat(t));}
Mat material(int m,V w,V n){Mat M;V p=toL(w-AT);F t=vnoise(p*V(60,60,24)),l=vnoise(p*17.f);switch(m){
 case T_SKIN:M.a=tn(0xa86c48,0xd8a078,.35f+.6f*l);if(len(p-HAR)<.050f)M.e=V(.16f,.05f,.01f)*smooth(.050f,.012f,len(p-HAR-V(-.004f,.02f,-.01f)));return M;
 case T_HAIR:{V q=rotZ(p-HEAD,-TURN);V u=q-V(0,-.052f,.070f);F a=atan2f(u.x,-u.z-.35f*u.y);F s=.5f+.5f*sinf(a*26+1.2f)*.7f+.3f*sinf(a*61);M.a=tn(0x1c100b,0x5a3a26,.12f+.62f*s*(.6f+.6f*l));M.gloss=.10f;return M;}
 case T_COAT:{V c=tn(0x30261f,0x5f4a38,.28f+.32f*l+.10f*(t-.5f));if(p.y<0&&fabsf(p.x-.004f)<.0028f&&p.z<.75f&&p.z>.5f&&fabsf(p.x)<.2f)c=c*.6f;F an;coat(p,an);if(p.z<.418f+.008f&&p.z>.35f&&len(V(p.x,p.y,0))<.19f&&fabsf(p.x)<.155f){F u=an*.115f;F q=fabsf(fractf(u/.022f)-.5f)*.022f;F v=fabsf(p.z-.412f);if(v<.0100f){c=hex(0x7d2226);if(q+v<.0082f)c=hex(0xd8a545);}}M.a=c;return M;}
 case T_LINEN:M.a=tn(0xa89a78,0xe6dcbc,.35f+.6f*l);return M;
 case T_RED:{V c=tn(0x7a1e22,0xb03434,.3f+.6f*l);if(fabsf(p.z-.764f)<.0135f&&p.y<.06f&&fabsf(p.x)<.108f){F q=fabsf(fractf(p.x/.026f)-.5f)*.026f,v=fabsf(p.z-.764f);if(q+v<.0098f)c=hex(0xdcab4c);if(q+v<.0045f)c=hex(0x7a1e22);}else if(p.z<.76f&&p.z>.55f&&fabsf(p.x)<.10f){if(fractf((p.z+fabsf(p.x))*62)<.22f)c=hex(0xdcab4c);}M.a=c;return M;}
 case T_GOLD:M.a=hex(0xd8a545);return M;case T_LEG:{V c=tn(0x343f28,0x64724a,.2f+.5f*l+.3f*t);M.a=c;return M;}
 case T_BOOT:{F sc=smooth(.62f,.74f,vnoise(p*38.f));M.a=mixv(tn(0x24170f,0x5a3a26,.15f+.6f*l),hex(0x8a6444),.45f*sc);M.gloss=.45f;if(p.z<.05f)M.a=mixv(M.a,hex(0x5a4432),.5f*vnoise(p*30.f));return M;}
 case T_SOLE:M.a=hex(0x1e140e);return M;case T_BELT:M.a=tn(0x3a2416,0x7a5030,.2f+.6f*t);M.gloss=.4f;return M;case T_METAL:M.a=hex(0xc09a50);M.gloss=1;return M;
 case T_BLUE:M.a=hex(0x5f86b4)*(fractf((p.x+p.z)*190)<.3f?.75f:1.1f);return M;case T_TIE:M.a=tn(0x8a2226,0xc04040,l+.2f);return M;
 case T_PATCH:{V q=p-PC;F e=fmaxf(fabsf(q.x+.28f*q.z)-.026f,fabsf(q.z-.22f*q.x)-.024f);V c=tn(0x5c5242,0x8c7c60,.3f+.6f*l);if(e>-.0062f&&fractf((q.x-q.z)*88)<.45f)c=hex(0xd8c69a);M.a=c;return M;}
 case T_GLOW:M.a=V(.6f,.35f,.12f);M.e=V(1.25f,.50f,.10f);return M;}
 return M;}
int main(int c,char**v){ // out x0 y0 w h ss | CAM as in town.cpp | TRAV=x,y,facing x,facing y,wind
 F E[7]={0},Q[5]={0};auto rd=[](const char*n,F*o,int k){char b[200];strcpy(b,getenv(n));int i=0;for(char*t=strtok(b,",");t&&i<k;t=strtok(0,","))o[i++]=atof(t);};rd("CAM",E,7);rd("TRAV",Q,5);AT=V(0,0,0);V at(Q[0],Q[1],0);
 F l=hypotf(Q[2],Q[3]);CA=Q[2]/l;SA=Q[3]/l;WIND=Q[4];lookAt(V(E[0],E[1],E[2])-at,V(E[3],E[4],E[5])-at,E[6]);FARZ=30;
 // the two fires beyond him, and what he hides in his fist
 V Fi(2.6f,.98f,.27f);LIGHTS.push_back({V(12.55f,10.45f,1.3f)-at,Fi*2.4f,12});LIGHTS.push_back({V(10.45f,12.55f,1.3f)-at,Fi*2.8f,12});LIGHTS.push_back({V(13.0f,14.6f,.9f)-at,Fi*1.5f,7});
 {V h=HAR+V(-.006f,.020f,-.012f);V w=V(h.y*CA-h.x*SA,h.x*CA+h.y*SA,h.z)*TALL;LIGHTS.push_back({w,V(.62f,.25f,.055f),.34f});}
 render(v[1],atoi(v[2]),atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),2);return 0;}
