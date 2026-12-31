#include "engine.h"
typedef unsigned long long U;
U VIS,OCC; std::vector<Light> LIGHTS; bool SPR=getenv("SPR")!=0; V MOON=norm(V(-.42f,.62f,.78f));
F OPEN=0; F ALEPH=0; F TEAR=1;
enum{G_GROUND,G_SLEEP,G_GALLERY,G_HEADF,G_GATE,G_RAIL,G_CART,G_LAMPH,G_LADDER,G_STUDY,G_KILN,G_OFFICE,G_CRUC,G_BOOTH,G_BAR,G_C1,G_C2,G_C3,G_C4,G_C5,G_WOOD,G_TREES,G_HEROREF,G_TREE1,G_TREE2,G_TREE3,G_SLAG,G_SIGN,G_POSTS,G_PUMP,G_SHED,G_N};
#define B(g) (1ull<<(g))
enum{M_GROUND,M_CLAY,M_CLAYDARK,M_LID,M_EYE,M_PLANK,M_BEAM,M_STONE,M_LOG,M_PLASTER,M_ROOF,M_ROOF2,M_SHINGLE,M_GLASS,M_COLD,M_LAMP,M_COPPER,M_VERD,M_ZINC,M_ZINCD,M_PLUM,M_IRON,M_BRICK,M_DARK,M_PINE,M_TRUNK,M_DOOR,M_GOLDW,M_FIRE,M_BREAD,M_SLAG,M_RAIL,M_CLAYDOME,M_HERO,M_PAPER,M_CUT,M_BOARD,M_ORE,M_FLOOR,M_WALL,M_TILEF,M_RUG,M_DRAWER,M_SHEET,M_QUILT,M_ZWALL,M_ODD,M_POSTER,M_WAX,M_FLAME,M_LAMPGL,M_KRAFT};
int ROOM=0;
static inline void U1(F d,int id,F&D,int&m){if(d<D){D=d;m=id;}}
static inline F bb(V p,V a,V b){V c=(a+b)*.5f,h=(b-a)*.5f;return sdBox(p-c,h);}
// ── terrain masks ────────────────────────────────────────────────────
static F segd(F x,F y,F ax,F ay,F bx,F by){F px=x-ax,py=y-ay,dx=bx-ax,dy=by-ay;F h=sat((px*dx+py*dy)/(dx*dx+dy*dy));return hypotf(px-dx*h,py-dy*h);}
static const F STR[][3]={{18.35,9.1,.16},{18.5,10.9,.20},{19.5,11.7,.30},{21.3,12.9,.24},{22.1,15.2,.26},{21.9,18.2,.34},{20.9,20.6,.40},{20.5,23,.46},{19.6,30,.6}};
static F stream(F x,F y){F d=9;for(int i=0;i<8;i++){F px=x-STR[i][0],py=y-STR[i][1],dx=STR[i+1][0]-STR[i][0],dy=STR[i+1][1]-STR[i][1];F h=sat((px*dx+py*dy)/(dx*dx+dy*dy));d=fminf(d,hypotf(px-dx*h,py-dy*h)-mixf(STR[i][2],STR[i+1][2],h));}return d+.26f*(vnoise(V(x*1.7f,y*1.7f,3))-.5f)+.08f*(vnoise(V(x*6,y*6,3))-.5f);}
static F road(F x,F y){F d=fmaxf(fabsf(y-12)-.92f,x-16.6f);return d+.35f*(vnoise(V(x*1.3f,y*1.3f,5))-.5f);}
static F lane(F x,F y){F d=fmaxf(fabsf(x-14)-.8f,fmaxf(12-y,y-20.3f));
 static const F P[][5]={{5.42,10.4,5.42,11.4,.30},{9.6,10.4,9.6,11.4,.38},{8.1,12.8,7.8,16,.72},{7.6,16.0,8.2,17.6,1.45},{10,17.5,8,17.7,.72},{8.2,18,7.2,22.6,.46},{2.6,22.6,7.2,22.7,.55},{9,18.4,14,19.0,.40},{11.2,17.4,14,17.2,.34},{13.6,9.6,13.8,12,.55},{13.5,10.25,23,10.25,.48},{14,16.4,19.6,16.5,.34},{18.6,16.5,17.3,17.2,.26},{17.3,17.2,17.3,19.4,.26},{17.3,19.4,19.6,19.35,.26},{14.2,20,15.6,22.4,.30},{15.6,22.4,17.8,22.5,.28},{1.2,16.4,7,17.0,.32},{3.4,16.8,3.4,19.6,.26},{1.4,20.3,2.6,22.4,.24},{11.4,24.3,7.4,23.0,.30},{12.3,12.8,12.6,14.8,.42},{3.6,12.6,3.4,16.4,.34}};
 for(auto&q:P)d=fminf(d,segd(x,y,q[0],q[1],q[2],q[3])-q[4]);
 return d+.42f*(vnoise(V(x*1.6f,y*1.6f,9))-.5f);}
static F railD(F x,F y){F a=fmaxf(fabsf(y-10.25f),13.4f-x);F b=9;/*branch down the lane*/ if(y>11.2f)b=fmaxf(fabsf(x-14),y-19.9f);else if(y>9.8f){F q=hypotf(x-15.45f,y-11.7f)-1.45f;b=(x<15.45f&&y<11.7f)?fabsf(q):9;}return fminf(a,b);}
static F ground(V p,F&rd,F&ln,F&st){
 F x=p.x,y=p.y;st=stream(x,y);rd=road(x,y);ln=lane(x,y);
 F h=.10f*(fbm(V(x*.55f,y*.55f,1),3)-.5f)+.05f*(vnoise(V(x*3.1f,y*3.1f,2))-.5f);
 F off=fmaxf(fmaxf(-1.5f-x,-1.5f-y),fmaxf(x-25.5f,y-25.5f));
 if(rd<.35f){F id;F c=cells(x*4.2f,y*4.2f,id);F k=smooth(.25f,-.05f,rd)*smooth(.95f,.4f,id*.3f+vnoise(V(x*2,y*2,8)));h=mixf(h,h*.3f+.03f,k)+k*(.045f*smooth(.02f,.3f,c)+.02f*id-.03f);h-=.035f*k*(expf(-sqrtf(fabsf(y-11.55f))*5)+expf(-sqrtf(fabsf(y-12.45f))*5));}
 if(ln<.3f){F k=smooth(.25f,-.1f,ln);h-=k*.05f;h+=k*.02f*(vnoise(V(x*7,y*7,4))-.5f);}
 if(st<.5f){h-=.15f*smooth(.30f,-.10f,st);if(st<0)h=fmaxf(h,-.10f);}
 return h-(off>0?off*.10f:0);}
// ── the Sleeper ──────────────────────────────────────────────────────
static const F CX=20.3f, EX=18.55f, EZ=4.62f;
static const F HX=19.2f,HY=.55f,HA=.42f;static const F HC=cosf(HA),HS=sinf(HA);
// the head is turned toward the town: work in its own frame
static inline V HL(V p){F dx=p.x-HX,dy=p.y-HY;return V(CX+dx*HC-dy*HS,1.05f+dx*HS+dy*HC,p.z);}
static inline V HW(V l){F a=l.x-CX,b=l.y-1.05f;return V(HX+a*HC+b*HS,HY-a*HS+b*HC,l.z);}
static F letters(F u,F v,int which){ // carved strokes, in letter boxes 1x1
 F d=9;auto s=[&](F a,F b,F c,F e,F w){d=fminf(d,segd(u,v,a,b,c,e)-w);};
 if(which==0){s(.2,.9,.85,.9,.07);s(.85,.9,.85,.08,.075);s(.85,.08,.42,.08,.07);s(.2,.9,.16,.1,.07);s(.2,.95,.34,.74,.05);} // mem
 if(which==1){s(.12,.9,.88,.9,.075);s(.86,.9,.86,.06,.07);s(.26,.88,.24,.12,.065);s(.24,.1,.06,.06,.06);} // tav
 if(which==2){s(.14,.95,.88,.05,.08);s(.84,.95,.66,.42,.065);s(.16,.05,.36,.6,.065);s(.84,.95,.95,.84,.055);s(.16,.05,.05,.17,.055);} // aleph
 return d;}
static F forehead(V p,F&al){F u=(p.x-CX),v=p.z-6.12f;al=9;F d=9;F s=1.02f;d=fminf(d,letters((u+1.62f)/s,v/s,1));d=fminf(d,letters((u+.5f)/s,v/s,0));al=letters((u-.62f)/s,v/s,2);return d;}
static F sleeper(V p,int&id){
 F d,e;id=M_CLAY;
 F wob=.10f*(fbm(p*V(.9f,.9f,.9f),3)-.5f);
 // body behind, shoulders
 d=sdEll(p-V(20.5f,-4.2f,1.2f),V(9.5f,6.2f,5.2f));
 d=smin(d,sdEll(p-V(15.0f,1.2f,2.1f),V(2.2f,3.0f,3.1f)),.8f);
 d=smin(d,sdEll(p-V(26.6f,1.4f,2.6f),V(3.0f,3.4f,3.6f)),.8f);
 // the head
 F hd;{V w=p;V p=HL(w);F ax=fabsf(p.x-CX);V q(ax,p.y,p.z);
 hd=sdBox(p-V(CX,1.05f,5.0f),V(3.35f,2.95f,3.35f),1.75f);
 hd=smin(hd,sdBox(p-V(CX,1.7f,3.2f),V(2.75f,2.4f,1.9f),1.2f),.7f);       // jaw
 hd=smin(hd,sdEll(p-V(CX,3.55f,2.05f),V(1.25f,1.0f,.75f)),.45f);            // chin
 // brow
 hd=smin(hd,sdCap(q,V(.45f,3.95f,5.35f),V(2.75f,3.55f,5.45f),.34f,.42f),.32f);
 // cheekbones
 hd=smin(hd,sdEll(q-V(2.0f,3.45f,3.35f),V(1.05f,.75f,.62f)),.45f);
 // sockets
 hd=smax(hd,-sdEll(q-V(1.75f,4.62f,EZ-.05f),V(1.16f,.80f,.68f)),.22f);
 // nose
 F no=sdCap(p,V(CX,3.95f,5.2f),V(CX,4.95f,3.45f),.30f,.50f);no=smin(no,sdEll(q-V(.42f,4.75f,3.3f),V(.34f,.42f,.32f)),.18f);no=smax(no,-(p.z-3.02f),.12f);
 hd=smin(hd,no,.22f);
 // lips
 {F lz=2.72f+.05f*ax*ax;F up=sdCap(q,V(0,4.02f,2.84f),V(1.15f,3.72f,2.72f),.20f,.07f),lo=sdCap(q,V(0,4.0f,2.50f),V(1.0f,3.72f,2.62f),.22f,.08f);hd=smin(hd,smin(up,lo,.04f),.14f);(void)lz;}
 // ear on the near side
 {V r=p-V(CX+3.38f,1.2f,4.45f);F ea=sdEll(r,V(.30f,.62f,.95f));ea=smax(ea,-sdEll(r-V(.26f,.06f,.08f),V(.26f,.38f,.62f)),.08f);hd=smin(hd,ea,.15f);}
}
 d=smin(d,hd,.35f);
 // arms folded under the chin: the terraces
 F a2=sdBox(p-V(19.3f,6.35f,.95f),V(5.2f,.92f,1.05f),.36f);          // upper forearm, top z=2.0
 a2=smin(a2,sdEll(p-V(25.2f,4.6f,1.5f),V(1.8f,2.4f,1.9f)),.6f);       // its elbow
 F a1=sdBox(p-V(19.2f,8.25f,.35f),V(5.35f,1.0f,.65f),.28f);            // lower forearm, top z=1.0
 a1=smin(a1,sdEll(p-V(14.7f,5.2f,.9f),V(1.25f,2.6f,1.35f)),.5f);      // its elbow
 // hands
 for(int i=0;i<4;i++){F yy=5.72f+i*.40f;F f=sdCap(p,V(14.6f,yy+.05f,1.62f),V(13.75f-.10f*(i==1||i==2),yy+.18f,1.18f),.235f,.2f);f=fminf(f,sdCap(p,V(13.75f-.10f*(i==1||i==2),yy+.18f,1.18f),V(13.75f,yy+.3f,.55f),.2f,.17f));a2=smin(a2,f,.05f);}
 for(int i=0;i<4;i++){F yy=7.65f+i*.40f;F ex=25.35f+.22f*(i==1||i==2)-.1f*(i==3);F f=sdCap(p,V(24.4f,yy,.72f),V(ex,yy+.06f,.62f),.24f,.21f);f=fminf(f,sdCap(p,V(ex,yy+.06f,.62f),V(ex+.42f,yy+.1f,.05f),.21f,.17f));a1=smin(a1,f,.05f);}
 F arms=fminf(a1,a2);
 // steps: ramp up to the first terrace, stair between them
 d=smin(d,arms,.10f);
 {F t=sat((10.15f-p.y)/1.75f);F z=floorf(t*7)/7.f*1.0f;F r=fmaxf(bb(p,V(13.05f,8.0f,-.4f),V(14.05f,10.15f,1.0f)),p.z-z);d=fminf(d,r*.7f);}
 {F t=sat((8.75f-p.y)/1.75f);F z=1.0f+floorf(t*7)/7.f;F r=fmaxf(bb(p,V(21.05f,6.2f,.4f),V(22.0f,8.75f,2.0f)),p.z-z);d=fminf(d,r*.7f);}
 d-=wob*.55f;
 // slab seams, worked copper
 {F u=p.x*.62f+.18f*p.z+3.3f,v=p.z*.72f-.1f*p.y+1.7f;F idc;if(d<.2f){F c=cells(u+p.y*.35f,v+p.y*.22f,idc);d+=.055f*smooth(.09f,0,c);d-=.02f*(idc-.5f);}}
 // scraped forehead and the letters
 {V w=p;V p=HL(w);F ax=fabsf(p.x-CX);
 if(p.y>3&&p.z>5.7f&&p.z<7.5f&&ax<2.3f){F al;F l=forehead(p,al);d+=.10f*smooth(.03f,-.03f,l);F sc=fmaxf(fabsf(p.x-CX-1.14f)-.62f,fabsf(p.z-6.64f)-.60f)+.18f*(vnoise(V(p.x*5,p.z*5,1))-.5f);d+=.07f*smooth(.08f,-.06f,sc)+.012f*smooth(.05f,-.05f,sc)*sinf(p.x*46+p.z*20);if(ALEPH>0)d+=.06f*ALEPH*smooth(.03f,-.03f,al);}
 // eyeballs and lids
 {V r=p-V(CX+1.75f,3.62f,EZ-.05f);F lid=sdEll(r,V(1.10f,.70f,.72f));F g=fabsf(r.z+.24f-.14f*r.x*r.x)-.022f;lid+=.05f*smooth(.03f,0,g)*(r.y>0);if(lid<d){d=lid;id=M_LID;}}
 {V r=p-V(EX,3.62f,EZ-.05f);F ball=sdEll(r,V(1.03f,.655f,.66f));F lid=sdEll(r,V(1.10f,.72f,.73f));
  F cut=-.24f+.14f*r.x*r.x; F up=mixf(cut,.60f-.46f*r.x*r.x,OPEN),dn=mixf(cut,-.58f+.40f*r.x*r.x,OPEN*.8f);
  if(OPEN<=0){F g=fabsf(r.z-cut)-.022f;lid+=.055f*smooth(.03f,0,g)*(r.y>0);if(lid<d){d=lid;id=M_LID;}}
  else{F lu=fmaxf(lid,up-r.z),ll=fmaxf(lid,r.z-dn);F l=fminf(lu,ll);if(ball<d){d=ball;id=M_EYE;}if(l<d){d=l;id=M_LID;}}}
}
 return d;}
// ── carpentry ────────────────────────────────────────────────────────
static F pine(V p,F H,F R,F s,int&id){F r=hypotf(p.x,p.y);F a=atan2f(p.y,p.x);id=M_PINE;F z=p.z-.28f*H*.35f;F t=z/(H-.1f*H);F tr=fmaxf(r-.07f,fmaxf(p.z-H*.5f,-.2f-p.z));if(t<-.25f||t>1.2f){F q=fmaxf(r-R,fmaxf(-z,z-H));return fminf(tr,fmaxf(q,.08f));}
 F lay=6.f;F k=t*lay+.18f*sinf(a*3+s);F f=k-floorf(k);F w=R*(1-t)*(1.12f-.55f*f)+.02f;w+=.05f*sinf(a*9+s*3+floorf(k)*2)*(1-t)+.04f*(vnoise(p*9.f+V(s,s,s))-.5f);F d=fmaxf((r-w)*.55f,fmaxf(-z,(p.z-H)));if(tr<d){id=M_TRUNK;return tr;}return d;}
struct T{F x,y,h,r,s;};static std::vector<T> TR;static std::vector<int> CELL[44*44];
static void addTree(F x,F y,F h,F r,F s){TR.push_back({x,y,h,r,s});int id=TR.size()-1;for(int j=-10;j<34;j++)for(int i=-10;i<34;i++){F dx=fmaxf(fmaxf(i-x,x-i-1),0),dy=fmaxf(fmaxf(j-y,y-j-1),0);if(hypotf(dx,dy)<r+.45f)CELL[(j+10)*44+i+10].push_back(id);}}
static F trees(V p,int&id){int i=(int)floorf(p.x)+10,j=(int)floorf(p.y)+10;F d=.45f;id=M_PINE;if(i<0||j<0||i>=44||j>=44)return .8f;if(p.z>4.6f)return p.z-4.2f;for(int k:CELL[j*44+i]){auto&t=TR[k];int m;F q=pine(p-V(t.x,t.y,0),t.h,t.r,t.s,m);if(q<d){d=q;id=m;}}return d;}
struct S{F x,y,r;int t;};static std::vector<S> SC;static std::vector<int> SCELL[44*44];
static void addS(F x,F y,F r,int t){SC.push_back({x,y,r,t});int id=SC.size()-1;for(int j=-10;j<34;j++)for(int i=-10;i<34;i++){F dx=fmaxf(fmaxf(i-x,x-i-1),0),dy=fmaxf(fmaxf(j-y,y-j-1),0);if(hypotf(dx,dy)<r+.3f)SCELL[(j+10)*44+i+10].push_back(id);}}
static void scatter(V p,F&d,int&m){if(p.z>.75f){if(p.z-.6f<d)d=p.z-.6f;return;}int i=(int)floorf(p.x)+10,j=(int)floorf(p.y)+10;if(i<0||j<0||i>=44||j>=44)return;if(.28f<d)d=.28f;
 for(int k:SCELL[j*44+i]){auto&t=SC[k];V q=p-V(t.x,t.y,0);F a=hash1(k,3,3);if(t.t==0){F c=cosf(a*6),s=sinf(a*6);V r(q.x*c+q.y*s,q.y*c-q.x*s,q.z);U1((sdBox(r-V(0,0,t.r*.12f),V(t.r,t.r*.72f,t.r*.5f),t.r*.42f)-.05f*(vnoise(p*7.f)-.5f))*.8f,M_STONE,d,m);}
  else if(t.t==1){U1(fmaxf(hypotf(q.x,q.y)-t.r*(1+.35f*smooth(.12f,0,q.z)),fabsf(q.z-.08f)-.13f)*.8f,q.z>.195f?M_CUT:M_TRUNK,d,m);}
  else if(t.t==2){for(int e=0;e<7;e++){F b=hash1(k,e,5)*6.28f,rr=t.r*hash1(k,e,6),h=.28f+.32f*hash1(k,e,7);V o(rr*cosf(b),rr*sinf(b),0);U1(sdCap(q,o,o+V(.09f*cosf(b),.09f*sinf(b),h),.020f,.008f)*.9f,M_PINE,d,m);if(e%3==0)U1(sdCap(q,o+V(.07f*cosf(b),.07f*sinf(b),h*.78f),o+V(.09f*cosf(b),.09f*sinf(b),h),.03f,.026f),M_TRUNK,d,m);}}
  else if(t.t>=4){int mt=t.t==5?206:t.t==4?205:204;mt=t.t==5?217:t.t==4?216:210;if(t.t==6){for(int e=0;e<4;e++){F b=hash1(k,e,5)*6.28f;V o(t.r*.5f*cosf(b),t.r*.5f*sinf(b),0);U1((sdEll(q-o-V(0,0,.09f),V(.045f,.045f,.10f))-.03f*(vnoise(p*22.f)-.5f))*.8f,e%2?216:210,d,m);}}else U1((sdEll(q-V(0,0,t.r*.55f),V(t.r,t.r,t.r*.78f))-(t.t==4?.05f:.012f)*(vnoise(p*14.f)-.5f))*.8f,mt,d,m);}
  else {U1((sdEll(q-V(0,0,t.r*.35f),V(t.r,t.r,t.r*.8f))-.12f*(vnoise(p*8.f+V(a*9,0,0))-.5f))*.75f,M_PINE,d,m);}}}
static inline F planks(F u,F w){return smooth(.05f,0,fabsf(fractf(u/w)-.5f)>.47f?0:.05f);}
// gable roof over [x0,x1]x[y0,y1], eave height z, rise h, thickness; ridge along x
static F roofX(V p,F x0,F x1,F y0,F y1,F z,F h,F th){V q=p-V((x0+x1)/2,(y0+y1)/2,z);F w=(y1-y0)/2,l=(x1-x0)/2;F n=1/hypotf(w,h);F s=(fabsf(q.y)*h+q.z*w-w*h)*n;F al=(fabsf(q.y)*w-q.z*h+h*h)*n;F row=al*6.5f;s-=.022f*(1-fractf(row))*0+.022f*fractf(row);return fmaxf(fmaxf(s,-s-th),fmaxf(fabsf(q.x)-l,fabsf(q.y)-w))*.9f;}
static F roofHip(V p,V c,F wx,F wy,F z,F h,F curve,F th){V q=p-V(c.x,c.y,z);F t=sat(q.z/h);F k=1-t;k=mixf(k,k*k,curve);F s=fmaxf(fabsf(q.x)-wx*k,fabsf(q.y)-wy*k)*(h/hypotf(h,fminf(wx,wy)));s-=.02f*fractf(q.z*6.f);(void)th;return fmaxf(s,fmaxf(-q.z-.03f,q.z-h*.985f))*.85f;}
static F logs(V p,F z0,F w){return .028f*fabsf(sinf((p.z-z0)*3.14159f/w));}
// window in the +y wall: frame, panes
static void winY(V p,F cx,F y,F cz,F hw,F hh,int glass,F&d,int&m){V q=p-V(cx,y,cz);if(sdBox(q,V(hw+.1f,.12f,hh+.1f))>d)return;F fr=fmaxf(sdBox(q,V(hw+.055f,.05f,hh+.055f)),-sdBox(q,V(hw,.2f,hh)));U1(fr,M_BEAM,d,m);U1(sdBox(q-V(0,-.01f,0),V(hw,.02f,hh)),glass,d,m);U1(sdBox(q,V(.014f,.035f,hh)),M_BEAM,d,m);U1(sdBox(q,V(hw,.035f,.014f)),M_BEAM,d,m);U1(sdBox(q-V(0,.03f,-hh-.07f),V(hw+.08f,.06f,.022f)),M_STONE,d,m);}
static void winX(V p,F x,F cy,F cz,F hw,F hh,int glass,F&d,int&m){winY(V(p.y,p.x,p.z),cy,x,cz,hw,hh,glass,d,m);}
static void doorY(V p,F cx,F y,F hw,F hh,F&d,int&m){V q=p-V(cx,y,hh);F fr=fmaxf(sdBox(q,V(hw+.06f,.06f,hh+.06f)),-sdBox(q+V(0,0,.05f),V(hw,.2f,hh)));U1(fr,M_BEAM,d,m);U1(sdBox(q,V(hw,.025f,hh)),M_DOOR,d,m);U1(sdBox(q-V(0,.16f,-hh+.03f),V(hw+.1f,.16f,.035f)),M_STONE,d,m);U1(len(q-V(hw*.6f,.045f,-.02f))-.02f,M_COPPER,d,m);}
static void lantern(V p,V c,F s,F&d,int&m){V q=(p-c)*(1/s);if(len(q)*s>d+.25f)return;U1((sdBox(q,V(.055f,.055f,.075f),.02f))*s,M_LAMP,d,m);U1((sdBox(q-V(0,0,.095f),V(.075f,.075f,.018f)))*s,M_IRON,d,m);U1((sdBox(q+V(0,0,.09f),V(.07f,.07f,.014f)))*s,M_IRON,d,m);U1(sdCap(q,V(0,0,.1f),V(0,0,.19f),.012f,.012f)*s,M_IRON,d,m);}
static F chimney(V p,F x,F y,F z0,F z1,F r){V q=p-V(x,y,(z0+z1)/2);F d=sdBox(q,V(r,r,(z1-z0)/2),.02f);d=fminf(d,sdBox(q-V(0,0,(z1-z0)/2-.03f),V(r+.04f,r+.04f,.05f),.01f));return fmaxf(d,-sdBox(p-V(x,y,z1),V(r*.55f,r*.55f,.2f)));}
// a miner's cottage, footprint 2x2 at (x,y); v picks its habits
static void cottage(V p,F x,F y,int v,F&d,int&m){V q=p-V(x,y,0);F bd=bb(q,V(-.45f,-.45f,-.2f),V(2.45f,2.5f,3.05f));if(bd>.3f){if(bd+.05f<d)d=bd+.05f;return;}
 F wz=1.30f+.06f*(v%3);U1(sdBox(q-V(1,1,.05f),V(1.0f,.98f,.20f),.05f),M_STONE,d,m);F w=sdBox(q-V(1,1,wz/2+.1f),V(.93f,.91f,wz/2+.02f),.01f)+logs(q,.2f,.17f);int wm=v%2?M_PLASTER:M_LOG;
 F gb=fmaxf(sdGable(q-V(1,1,wz+.1f),.91f,.93f,.98f),-q.z);U1(gb,M_BOARD,d,m);U1(v%2?sdBox(q-V(1,1,wz/2+.1f),V(.93f,.91f,wz/2+.02f),.02f):w,wm,d,m);
 if(v%2){for(int i=0;i<3;i++)U1(sdBox(q-V(.12f+.88f*i,1.915f,wz/2+.15f),V(.045f,.03f,wz/2)),M_BEAM,d,m);for(int i=0;i<3;i++)U1(sdBox(q-V(1.935f,.14f+.86f*i,wz/2+.15f),V(.03f,.045f,wz/2)),M_BEAM,d,m);U1(sdBox(q-V(1,1.92f,wz+.06f),V(.95f,.03f,.045f)),M_BEAM,d,m);U1(sdBox(q-V(1.94f,1,wz+.06f),V(.03f,.95f,.045f)),M_BEAM,d,m);}
 U1(roofX(q,-.18f,2.2f,-.20f,2.20f,wz-.06f,1.16f,.10f),v%3==0?M_ROOF:(v%3==1?M_SHINGLE:M_ROOF2),d,m);
 U1(sdBox(q-V(2.2f,1,0)-V(0,0,wz+1.04f),V(.03f,.05f,.16f)),M_BEAM,d,m);
 U1(chimney(q,v%2?.45f:1.5f,.62f,1.5f,2.72f,.14f),M_BRICK,d,m);
 F dx=v%2?1.45f:.55f,wx=v%2?.6f:1.4f;doorY(q,dx,1.92f,.20f,.53f,d,m);winY(q,wx,1.93f,.86f,.23f,.22f,M_GLASS,d,m);winX(q,1.95f,1.0f,.86f,.23f,.22f,M_GLASS,d,m);winX(q,1.93f,1.0f,wz+.42f,.12f,.12f,M_GLASS,d,m);
 lantern(q,V(dx+.34f,2.04f,1.0f),1,d,m);
 if(v==1||v==4)for(int i=0;i<9;i++){int r=i<4?0:(i<7?1:2);F yy=.35f+.2f*(i-(r==0?0:r==1?4:7))+r*.1f;V l=q-V(2.12f,yy,.1f+.17f*r);U1(hypotf(l.y,l.z)-.09f<fabsf(l.x)-.16f?fabsf(l.x)-.16f:hypotf(l.y,l.z)-.09f,M_TRUNK,d,m);}
 if(v==2||v==3){U1(sdCyl(q-V(.98f,2.16f,.17f),.13f,.17f),M_LOG,d,m);U1(sdCyl(q-V(.98f,2.16f,.17f),.137f,.02f),M_IRON,d,m);}}

// ── ROOMS ────────────────────────────────────────────────────────────
// floor z=0 over [1,N-1]^2; the two far walls stand, the near two are cut low
static void shell(V p,F N,F H,F dx0,F dx1,int wall,int floorm,F&d,int&m){
 U1(sdBox(p-V(N/2,N/2,-.2f),V(N/2-1,N/2-1,.2f)),floorm,d,m);
 F t=.13f;F nw=sdBox(p-V(N/2-t/2,1-t,H/2-.2f),V(N/2-1+t*1.5f,t,H/2+.2f)),ww=sdBox(p-V(1-t,N/2-t/2,H/2-.2f),V(t,N/2-1+t*1.5f,H/2+.2f));U1(fminf(nw,ww),wall,d,m);
 F lip=.10f;U1(sdBox(p-V(N/2,N-1+lip,-.16f),V(N/2-1+.2f,lip,.24f)),M_BEAM,d,m);U1(sdBox(p-V(N-1+lip,N/2,-.16f),V(lip,N/2-1+.2f,.24f)),M_BEAM,d,m);
 if(dx1>dx0){U1(sdBox(p-V((dx0+dx1)/2,N-1+.12f,.0f),V((dx1-dx0)/2,.22f,.05f)),M_PLANK,d,m);}
 U1(sdBox(p-V(N/2,1+.02f,.09f),V(N/2-1,.035f,.09f)),M_BEAM,d,m);U1(sdBox(p-V(1+.02f,N/2,.09f),V(.035f,N/2-1,.09f)),M_BEAM,d,m);
 U1(sdBox(p-V(N/2,1-.10f,H+.03f),V(N/2-1+.25f,.17f,.055f)),M_BEAM,d,m);U1(sdBox(p-V(1-.10f,N/2,H+.03f),V(.17f,N/2-1+.25f,.055f)),M_BEAM,d,m);}
static void lampjar(V p,V c,F h,int core,F&d,int&m){V q=p-c;if(len(q-V(0,0,h/2))-.28f>d)return;F r=hypotf(q.x,q.y);U1(fmaxf(r-.085f,fabsf(q.z-.03f)-.03f),M_COPPER,d,m);F gl=fmaxf(r-(.062f+.018f*sinf(sat((q.z-.06f)/(h-.12f))*3.14f)),fabsf(q.z-h*.5f)-(h*.5f-.06f));U1(gl,core,d,m);U1(fmaxf(r-.06f,fabsf(q.z-h+.05f)-.022f),M_IRON,d,m);F ar=fabsf(hypotf(q.x,q.z-h+.03f)-.065f)-.011f;U1(fmaxf(fmaxf(ar,fabsf(q.y)-.012f),-(q.z-h+.04f)),M_IRON,d,m);}
static void tableAt(V p,V c,F hx,F hy,F z,F&d,int&m){V q=p-c;U1(sdBox(q-V(0,0,z),V(hx,hy,.035f),.01f),M_PLANK,d,m);U1(sdBox(q-V(0,0,z-.08f),V(hx-.07f,hy-.07f,.05f)),M_BEAM,d,m);for(int i=0;i<4;i++)U1(sdBox(q-V(i&1?hx-.08f:-hx+.08f,i&2?hy-.08f:-hy+.08f,z/2),V(.04f,.04f,z/2)),M_BEAM,d,m);}
static void candle(V p,V c,F h,F&d,int&m){V q=p-c;U1(sdCyl(q-V(0,0,.012f),.075f,.012f),M_COPPER,d,m);U1(sdCyl(q-V(0,0,h/2),.026f,h/2),M_WAX,d,m);U1(sdEll(q-V(0,0,h+.05f),V(.022f,.022f,.05f)),M_FLAME,d,m);}
static void mug(V p,V c,F&d,int&m){V q=p-c;F r=hypotf(q.x,q.y);U1(fmaxf(fabsf(r-.05f)-.012f,fabsf(q.z-.06f)-.06f),M_COPPER,d,m);U1(fmaxf(r-.05f,fabsf(q.z-.03f)-.03f),M_DARK,d,m);}
static void barrel(V p,V c,F r,F h,F&d,int&m){V q=p-c;U1(sdCyl(q-V(0,0,h),r*(1+.12f*cosf((q.z-h)/h*1.3f)),h),M_PLANK,d,m);for(int i=0;i<2;i++)U1(sdCyl(q-V(0,0,h*(i?1.5f:.5f)),r*1.11f+.012f,.022f),M_IRON,d,m);}
static F wyrMap(V p,U g,int&m);static F babaRoom(V p,U g,int&m);
static F jouMap(V p,int&m);static bool jouMat(int m,V p,V n,F n1,F n2,Mat&M);static void jouSetup();static F visMap(V p,int&m);static bool visMat(int m,V p,V n,F n1,F n2,Mat&M);static void visSetup();
static F roomMap(V p,U g,int&m){F d=1e3;m=0;if(ROOM>=51)return jouMap(p,m);if(ROOM>=31&&ROOM<=39)return visMap(p,m);if(ROOM==20)return wyrMap(p,g,m);if(ROOM==4)return babaRoom(p,g,m);
 if(ROOM==9){ // the road between the towns: u runs across the picture, s toward us
  V q=p-V(12,12,0);F u=(q.x-q.y)*.70711f,s=(q.x+q.y)*.70711f;int id;
  if(p.z>.5f)d=p.z-.4f;else{F n=vnoise(V(u*.8f,s*.8f,3))-.5f;F rd=fabsf(s+.25f*n)-.95f;F h=.16f*(fbm(V(p.x*.5f,p.y*.5f,1),3)-.5f)+.04f*(vnoise(V(p.x*4,p.y*4,2))-.5f);if(rd<.4f){F k=smooth(.3f,-.1f,rd);h=mixf(h,h*.4f-.07f,k);h-=.05f*k*(expf(-fabsf(s-.38f)*9)+expf(-fabsf(s+.40f)*9));h+=.03f*k*(vnoise(V(p.x*8,p.y*8,5))-.5f);}d=(p.z-h)*.8f;m=M_GROUND;}
  scatter(p,d,m);F a=trees(p,id);U1(a,id,d,m);
  {V r(u-2.6f,s+1.5f,p.z);if(len(V(r.x,r.y,0))<.8f){U1(sdBox(r-V(0,0,.7f),V(.05f,.05f,.72f)),M_BEAM,d,m);U1(sdBox(r-V(0,0,1.12f),V(.30f,.04f,.045f)),M_BEAM,d,m);U1(sdBox(r-V(.02f,.055f,.98f),V(.13f,.012f,.15f)-V(0,0,.0f)),M_SHEET,d,m);U1(sdCap(r,V(-.05f,.07f,.92f),V(.09f,.07f,1.06f),.014f,.014f),M_RUG,d,m);U1(sdCap(r,V(.09f,.07f,.92f),V(-.05f,.07f,1.06f),.014f,.014f),M_RUG,d,m);U1(sdCap(r,V(.22f,.05f,1.1f),V(.27f,.06f,.72f),.016f,.012f),M_PLUM,d,m);}else if(len(V(r.x,r.y,0))-.7f<d)d=fmaxf(.05f,len(V(r.x,r.y,0))-.7f);}
  {V r(u-7.0f,s+4.1f,p.z);F l=len(V(r.x,r.y,0));if(l<2.0f){F ten=fmaxf(sdGable(V(r.y+.55f,r.x+.95f,r.z),.60f,.52f,.98f),-sdGable(V(r.y+.40f,r.x+.95f,r.z+.06f),.60f,.42f,.80f));U1(ten,M_SHEET,d,m);for(int i=0;i<5;i++){F t=i*1.256f;U1(sdCap(r,V(.17f*cosf(t),.17f*sinf(t),.02f),V(-.03f*cosf(t),-.03f*sinf(t),.20f),.035f,.03f),M_TRUNK,d,m);}U1(sdEll(r-V(0,0,.20f),V(.10f,.10f,.17f)),M_FIRE,d,m);for(int i=0;i<8;i++){F t=i*.785f;U1(sdEll(r-V(.30f*cosf(t),.30f*sinf(t),.03f),V(.08f,.07f,.06f)),M_STONE,d,m);}for(int i=0;i<2;i++)U1(sdCap(r,V(i?.40f:-.40f,.0f,0),V(0,0,.72f),.022f,.02f),M_BEAM,d,m);U1(sdEll(r-V(0,0,.44f),V(.10f,.10f,.08f)),M_IRON,d,m);}else if(l-1.8f<d)d=fmaxf(.05f,l-1.8f);}
 }
 if(ROOM==1){ // the lamp house, 8
  if(g&1){shell(p,8,2.55f,3,5,M_WALL,M_FLOOR,d,m);
   for(int t=0;t<3;t++){F z=.78f+.60f*t;U1(sdBox(p-V(3.95f,1.14f,z),V(2.85f,.16f,.026f)),M_PLANK,d,m);for(int i=0;i<4;i++)U1(sdBox(p-V(1.3f+1.77f*i,1.12f,z-.08f),V(.03f,.11f,.07f)),M_BEAM,d,m);
    F fx=(p.x-1.35f)/.5f;int i=(int)roundf(clampf(fx,0,10));for(int k=std::max(0,i-1);k<=std::min(10,i+1);k++){bool odd=t==2&&k==8;lampjar(p,V(1.35f+.5f*k,1.15f,z+.026f),.27f+.10f*hash1(k,t,1),odd?M_ODD:M_LAMPGL,d,m);}}
   for(int t=0;t<3;t++){F z=.78f+.60f*t;U1(sdBox(p-V(1.14f,4.05f,z),V(.16f,2.45f,.026f)),M_PLANK,d,m);for(int i=0;i<4;i++)U1(sdBox(p-V(1.12f,1.8f+1.5f*i,z-.08f),V(.11f,.03f,.07f)),M_BEAM,d,m);
    F fy=(p.y-1.85f)/.5f;int i=(int)roundf(clampf(fy,0,8));for(int k=std::max(0,i-1);k<=std::min(8,i+1);k++)if(hash1(k,t,2)<.88f)lampjar(p,V(1.15f,1.85f+.5f*k,z+.026f),.25f+.12f*hash1(k,t,3),hash1(k,t,4)<.12f?M_GLASS:M_LAMPGL,d,m);}
   F r=hypotf((p.x-4.2f),(p.y-4.35f));U1(fmaxf(r-1.55f,fabsf(p.z-.006f)-.014f),M_RUG,d,m);
   barrel(p,V(1.45f,6.55f,0),.24f,.30f,d,m);barrel(p,V(2.02f,6.62f,0),.19f,.24f,d,m);
   for(int s=0;s<2;s++){F y=5.25f+(s?.17f:-.17f);U1(sdCap(p,V(2.05f,y,0),V(1.36f,y,2.15f),.03f,.026f),M_PLANK,d,m);}for(int i=1;i<9;i++){V c=mixv(V(2.05f,5.25f,0),V(1.36f,5.25f,2.15f),i/9.f);U1(sdCap(p,c-V(0,.17f,0),c+V(0,.17f,0),.02f,.02f),M_PLANK,d,m);}
   }
  if(g&2){V c(4.7f,4.3f,0);tableAt(p,c,.72f,.42f,.52f,d,m);lampjar(p,c+V(-.45f,-.05f,.555f),.36f,M_LAMPGL,d,m);{V q=p-c-V(.02f,-.12f,.66f);U1(sdCyl(q,.075f,.11f),M_VERD,d,m);U1(sdCyl(q-V(0,0,.13f),.035f,.03f),M_COPPER,d,m);}for(int i=0;i<5;i++)U1(sdCap(p-c,V(.20f+.07f*i,.02f,.565f),V(.27f+.07f*i,.24f,.565f),.014f,.014f),M_WAX,d,m);U1(sdCap(p-c,V(-.15f,.2f,.565f),V(.08f,.26f,.565f),.014f,.008f),M_IRON,d,m);U1(sdCap(p-c,V(-.12f,.28f,.565f),V(.08f,.2f,.565f),.014f,.008f),M_IRON,d,m);U1(sdBox(p-c-V(.52f,-.22f,.60f),V(.12f,.09f,.045f)),M_PAPER,d,m);}
  if(g&4){V c(6.35f,2.15f,0);V q=p-c;U1(sdBox(q-V(0,0,.42f),V(.05f,.05f,.42f)),M_BEAM,d,m);U1(sdBox(q-V(0,0,.03f),V(.2f,.17f,.03f)),M_BEAM,d,m);V r=q-V(0,.03f,.90f);F a=.5f;V t(r.x,r.y*cosf(a)-r.z*sinf(a),r.y*sinf(a)+r.z*cosf(a));U1(sdBox(t,V(.30f,.21f,.025f)),M_PLANK,d,m);U1(sdBox(t-V(-.13f,0,.045f),V(.125f,.17f,.022f),.01f),M_PAPER,d,m);U1(sdBox(t-V(.13f,0,.045f),V(.125f,.17f,.022f),.01f),M_PAPER,d,m);for(int i=0;i<5;i++)for(int k=0;k<2;k++)U1(sdBox(t-V(k?.13f:-.13f,-.11f+.055f*i,.068f),V(.09f-.02f*(i%2),.006f,.003f)),M_DARK,d,m);candle(p,c+V(.27f,-.16f,1.0f),.14f,d,m);}
 }
 if(ROOM==2){ // The Ladder's common room, 10
  if(g&1){shell(p,10,3.3f,4,6,M_PLASTER,M_FLOOR,d,m);
   for(int i=0;i<6;i++){U1(sdBox(p-V(1.05f+1.58f*i,1.02f,1.65f),V(.07f,.05f,1.65f)),M_BEAM,d,m);U1(sdBox(p-V(1.02f,1.05f+1.58f*i,1.65f),V(.05f,.07f,1.65f)),M_BEAM,d,m);}U1(sdBox(p-V(5,1.02f,1.55f),V(4,.05f,.06f)),M_BEAM,d,m);U1(sdBox(p-V(1.02f,5,1.55f),V(.05f,4,.06f)),M_BEAM,d,m);
   // hearth
   {V q=p-V(2.05f,1,0);F st=sdBox(q-V(0,.22f,.62f),V(.72f,.26f,.62f),.04f);F id;st-=.02f*smooth(0,.12f,cells(q.x*3.6f+q.y*3.6f,q.z*4.6f,id));F mo=sdBox(q-V(0,.42f,.36f),V(.40f,.34f,.34f),.1f);st=smax(st,-mo,.03f);U1(st,M_STONE,d,m);U1(sdBox(q-V(0,.18f,2.2f),V(.44f,.18f,1.1f)),M_BRICK,d,m);U1(sdBox(q-V(0,.28f,1.28f),V(.80f,.32f,.05f)),M_BEAM,d,m);U1(sdBox(q-V(0,.62f,.02f),V(.78f,.22f,.035f)),M_STONE,d,m);
    for(int i=0;i<3;i++)U1(sdCap(q,V(-.22f+.12f*i,.24f,.10f+.03f*i),V(.02f+.1f*i,.40f,.08f),.05f,.05f),M_TRUNK,d,m);for(int i=0;i<4;i++)U1(sdEll(q-V(-.16f+.11f*i,.30f,.20f+.05f*(i%2)),V(.06f,.05f,.13f)),M_FIRE,d,m);
    U1(sdEll(q-V(0,.40f,.50f),V(.13f,.12f,.11f)),M_IRON,d,m);U1(sdCap(q,V(0,.40f,.6f),V(0,.40f,.72f),.012f,.012f),M_IRON,d,m);U1(sdCap(q,V(.1f,.42f,.52f),V(.22f,.46f,.58f),.022f,.014f),M_IRON,d,m);
    for(int i=0;i<3;i++)U1(sdCyl(q-V(-.5f+.34f*i,.32f,1.40f),.055f,.07f),i==1?M_VERD:M_COPPER,d,m);candle(p,V(2.65f,1.32f,1.33f),.12f,d,m);}
   // bar shelves
   for(int t=0;t<2;t++){F z=1.05f+.48f*t+.62f*0;U1(sdBox(p-V(4.55f,1.15f,z),V(1.15f,.15f,.024f)),M_PLANK,d,m);F fx=(p.x-3.55f)/.22f;int i=(int)roundf(clampf(fx,0,9));for(int k=std::max(0,i-1);k<=std::min(9,i+1);k++){if(t==0)mug(p,V(3.55f+.22f*k,1.16f,z+.024f),d,m);else{V q=p-V(3.55f+.22f*k,1.15f,z+.024f);F h=.09f+.05f*hash1(k,1,1);F r=hypotf(q.x,q.y);U1(fmaxf(r-(q.z>h*1.3f?.020f:.05f),fabsf(q.z-h)-h),k%3==0?M_VERD:(k%3==1?M_COPPER:M_PLUM),d,m);}}}
   // the stair, and the door that is always shut
   {F t=sat((4.72f-p.y)/2.9f);F z=1.92f*floorf(t*9+.0001f)/9.f;F st=fmaxf(bb(p,V(7.95f,1.0f,-.1f),V(9.0f,4.72f,1.95f)),p.z-z);U1(st*.72f,M_PLANK,d,m);if(p.x>8.96f&&st<.05f)m=M_BOARD;
    U1(sdCap(p,V(7.98f,4.7f,.62f),V(7.98f,1.85f,2.52f),.035f,.035f),M_BEAM,d,m);for(int i=0;i<6;i++){F y=4.62f-.55f*i;F zz=1.92f*floorf(sat((4.72f-y)/2.9f)*9)/9.f;U1(sdBox(p-V(7.98f,y,zz+.32f),V(.028f,.028f,.34f)),M_BEAM,d,m);}
    doorY(p-V(0,0,1.93f),8.5f,1.03f,.26f,.52f,d,m);U1(sdBox(p-V(8.72f,1.08f,2.46f),V(.035f,.02f,.05f)),M_IRON,d,m);U1(sdBox(p-V(8.5f,1.075f,2.78f),V(.10f,.012f,.055f)),M_PAPER,d,m);}
   // windows on the west wall, the ladder hung there, hats on pegs
   for(int i=0;i<2;i++)winX(p,1.02f,2.9f+4.4f*i,1.28f*0+1.05f,.30f,.30f,M_COLD,d,m);
   {for(int s=0;s<2;s++)U1(sdCap(p,V(1.10f,3.85f,2.1f+.26f*s),V(1.10f,6.65f,2.1f+.26f*s),.03f,.03f),M_PLANK,d,m);for(int i=0;i<9;i++)U1(sdCap(p,V(1.10f,4.0f+.31f*i,2.1f),V(1.10f,4.0f+.31f*i,2.36f),.02f,.02f),M_PLANK,d,m);}
   for(int i=0;i<4;i++){V c(6.25f+.36f*i,1.12f,1.86f);U1(sdCap(p,c-V(0,.08f,0),c+V(0,.05f,.02f),.016f,.016f),M_BEAM,d,m);if(i!=2){U1(fmaxf(sdEll(p-c-V(0,.06f,-.02f),V(.10f,.09f,.10f)),-(p.z-c.z+.03f)),M_IRON,d,m);U1(sdBox(p-c-V(0,.13f,.02f),V(.022f,.02f,.022f)),M_LAMP,d,m);}else U1(sdBox(p-c-V(0,.05f,-.28f),V(.10f,.05f,.28f),.03f),M_SHEET,d,m);}
   // guest cot
   {V q=p-V(1.62f,6.3f,0);U1(sdBox(q-V(0,0,.20f),V(.48f,.86f,.06f)),M_BEAM,d,m);U1(sdBox(q-V(0,-.86f,.34f),V(.48f,.04f,.34f)),M_BEAM,d,m);U1(sdBox(q-V(0,.86f,.24f),V(.48f,.04f,.24f)),M_BEAM,d,m);U1(sdBox(q-V(0,.1f,.32f),V(.45f,.74f,.09f),.06f),M_QUILT,d,m);U1(sdBox(q-V(0,-.62f,.42f),V(.34f,.17f,.08f),.07f),M_SHEET,d,m);U1(sdBox(q-V(0,-.38f,.37f),V(.46f,.10f,.07f),.05f),M_SHEET,d,m);}
   U1(fmaxf(fmaxf(fabsf(p.x-5.2f)-1.75f,fabsf(p.y-5.3f)-1.15f),fabsf(p.z-.006f)-.014f),M_RUG,d,m);
   barrel(p,V(6.75f,1.5f,0),.26f,.33f,d,m);barrel(p,V(7.4f,1.45f,0),.24f,.31f,d,m);}
  if(g&2){ // the bar
   U1(sdBox(p-V(4.35f,2.95f,.38f),V(1.45f,.22f,.38f)),M_BOARD,d,m);U1(sdBox(p-V(4.35f,2.98f,.80f),V(1.55f,.30f,.04f),.01f),M_PLANK,d,m);U1(sdBox(p-V(4.35f,3.19f,.07f),V(1.47f,.02f,.07f)),M_BEAM,d,m);for(int i=0;i<4;i++)U1(sdBox(p-V(2.95f+.93f*i,3.18f,.40f),V(.04f,.02f,.38f)),M_BEAM,d,m);
   for(int i=0;i<7;i++)mug(p,V(3.1f+.17f*i,2.98f+.05f*(i%2),.84f),d,m);candle(p,V(5.55f,2.92f,.84f),.16f,d,m);{V q=p-V(5.05f,2.98f,.84f);U1(sdBox(q-V(0,0,.02f),V(.16f,.11f,.018f)),M_PLANK,d,m);U1(sdEll(q-V(0,0,.09f),V(.13f,.085f,.07f)),M_BREAD,d,m);}
   for(int i=0;i<3;i++){V q=p-V(3.2f+1.05f*i,3.62f,0);U1(sdCyl(q-V(0,0,.44f),.13f,.025f),M_PLANK,d,m);for(int k=0;k<3;k++){F a=k*2.09f+i;U1(sdCap(q,V(.05f*cosf(a),.05f*sinf(a),.43f),V(.13f*cosf(a),.13f*sinf(a),0),.02f,.018f),M_BEAM,d,m);}}}
  if(g&4){ // the long table
   V c(5.2f,5.3f,0);tableAt(p,c,1.45f,.40f,.50f,d,m);for(int s=0;s<2;s++){V b=c+V(0,s?.72f:-.72f,0);U1(sdBox(p-b-V(0,0,.27f),V(1.35f,.13f,.025f)),M_PLANK,d,m);for(int i=0;i<2;i++)U1(sdBox(p-b-V(i?1.1f:-1.1f,0,.13f),V(.03f,.11f,.13f)),M_BEAM,d,m);}
   candle(p,c+V(-.05f,0,.535f),.2f,d,m);candle(p,c+V(.95f,-.08f,.535f),.13f,d,m);mug(p,c+V(-.55f,.12f,.535f),d,m);mug(p,c+V(.45f,-.14f,.535f),d,m);{V q=p-c-V(-.95f,-.02f,.55f);U1(sdCyl(q,.13f,.012f),M_ZINC,d,m);U1(sdEll(q-V(.02f,0,.04f),V(.08f,.06f,.04f)),M_BREAD,d,m);}U1(sdCyl(p-c-V(.55f,.16f,.545f),.10f,.01f),M_ZINC,d,m);}
  if(g&8){V q=p-V(6.6f,8.25f,0);U1(sdBox(q-V(0,0,.62f),V(.05f,.05f,.62f)),M_BEAM,d,m);U1(sdBox(q-V(0,0,.03f),V(.18f,.18f,.03f)),M_BEAM,d,m);U1(sdCap(q,V(0,0,1.2f),V(-.32f,0,1.2f),.03f,.025f),M_BEAM,d,m);V b=q-V(-.27f,0,.98f);F r=hypotf(b.x,b.y);F h=sat((.14f-b.z)/.26f);U1(fmaxf(r-(.045f+.085f*h*h),fabsf(b.z)-.13f)*.8f,M_COPPER,d,m);U1(len(b+V(0,0,.15f))-.028f,M_IRON,d,m);U1(sdCap(b,V(0,0,-.15f),V(.0f,0,-.42f),.008f,.008f),M_WAX,d,m);}
 }
 if(ROOM==3){ // the Requisition Office, 9
  if(g&1){shell(p,9,2.85f,4,6,M_ZWALL,M_TILEF,d,m);
   {F fx=(p.x-1.75f)/.72f,fz=(p.z-.32f)/.44f;int i=(int)roundf(clampf(fx,0,6)),k=(int)roundf(clampf(fz,0,4));U1(sdBox(p-V(3.9f,1.17f,1.2f),V(2.62f,.17f,1.12f)),M_ZINCD,d,m);V q=p-V(1.75f+.72f*i,1.36f,.32f+.44f*k);bool aj=(i==5&&k==2);if(aj)q.y-=.12f;U1(sdBox(q,V(.32f,aj?.16f:.03f,.185f),.012f),M_DRAWER,d,m);U1(sdBox(q-V(0,(aj?.16f:.03f)+.012f,.06f),V(.11f,.008f,.045f)),M_PAPER,d,m);U1(sdCap(q,V(-.07f,(aj?.16f:.03f)+.035f,-.06f),V(.07f,(aj?.16f:.03f)+.035f,-.06f),.014f,.014f),M_COPPER,d,m);}
   for(int i=0;i<4;i++)U1(sdBox(p-V(2.0f+1.15f*i,1.2f,2.42f+.03f*(i%2)),V(.32f,.14f,.10f)),i%2?M_PAPER:M_KRAFT,d,m);
   // clock over the files' end, the banner
   {V q=p-V(7.35f,1.06f,2.2f);F r=hypotf(q.x,q.z);U1(fmaxf(r-.30f,fabsf(q.y)-.04f),M_PAPER,d,m);U1(fmaxf(fabsf(r-.31f)-.035f,fabsf(q.y)-.06f),M_ZINCD,d,m);U1(sdCap(q,V(0,.05f,0),V(0,.05f,.2f),.014f,.01f),M_DARK,d,m);U1(sdCap(q,V(0,.05f,0),V(.13f,.05f,.02f),.014f,.01f),M_DARK,d,m);}
   U1(sdBox(p-V(7.35f,1.05f,1.05f),V(.26f,.025f,.62f)),M_PLUM,d,m);U1(sdBox(p-V(7.35f,1.08f,1.25f),V(.13f,.012f,.13f)),M_ZINC,d,m);
   // west wall: the poster, a bench for the queue, a cold window
   U1(sdBox(p-V(1.03f,3.6f,1.45f),V(.018f,.36f,.50f)),M_POSTER,d,m);U1(fmaxf(sdBox(p-V(1.03f,3.6f,1.45f),V(.03f,.40f,.54f)),-sdBox(p-V(1.1f,3.6f,1.45f),V(.2f,.355f,.495f))),M_ZINCD,d,m);
   winX(p,1.02f,5.9f,1.5f,.42f,.42f,M_COLD,d,m);
   U1(sdBox(p-V(1.36f,5.7f,.34f),V(.22f,1.15f,.03f)),M_PLANK,d,m);U1(sdBox(p-V(1.14f,5.7f,.62f),V(.03f,1.15f,.16f)),M_PLANK,d,m);for(int i=0;i<2;i++)U1(sdBox(p-V(1.36f,4.8f+1.8f*i,.17f),V(.2f,.04f,.17f)),M_ZINCD,d,m);
   for(int i=0;i<2;i++){V q=p-V(7.5f-.5f*i,1.55f+.1f*i,0);U1(sdBox(q-V(0,0,.17f),V(.2f,.2f,.17f),.01f),M_PLANK,d,m);if(!i){U1(sdBox(q-V(.02f,0,.48f),V(.18f,.18f,.14f),.01f),M_KRAFT,d,m);}else U1(sdBox(q-V(0,0,.35f),V(.16f,.15f,.03f))-.03f*vnoise(p*12.f),M_COPPER,d,m);}}
  if(g&2){U1(sdBox(p-V(5.4f,3.6f,.40f),V(2.15f,.28f,.40f)),M_ZINC,d,m);U1(sdBox(p-V(5.4f,3.62f,.83f),V(2.25f,.37f,.04f)),M_ZINCD,d,m);U1(sdBox(p-V(5.4f,3.885f,.62f),V(2.16f,.012f,.05f)),M_PLUM,d,m);
   for(int i=0;i<3;i++){V q=p-V(3.75f+.42f*i,3.6f+.05f*(i%2),.87f);F h=.05f+.05f*((i*7)%3);U1(sdBox(q-V(0,0,h),V(.14f,.18f,h)),M_PAPER,d,m);if(i==1)U1(sdBox(q-V(0,0,h*2+.012f),V(.09f,.02f,.012f)),M_PLUM,d,m);}
   {V q=p-V(6.6f,3.66f,.87f);U1(fmaxf(sdEll(q,V(.12f,.12f,.11f)),-q.z),M_GOLDW,d,m);U1(sdCap(q,V(0,0,.1f),V(0,0,.15f),.018f,.018f),M_COPPER,d,m);U1(sdCyl(q-V(0,0,.01f),.13f,.012f),M_BEAM,d,m);}
   {V q=p-V(5.3f,3.52f,.87f);U1(sdCyl(q-V(0,0,.05f),.05f,.05f),M_DARK,d,m);U1(sdCap(q,V(0,0,.09f),V(.12f,.02f,.27f),.010f,.006f),M_PAPER,d,m);V r=q-V(-.32f,.05f,0);U1(sdBox(r-V(0,0,.04f),V(.07f,.05f,.035f)),M_BEAM,d,m);U1(sdCap(r,V(0,0,.07f),V(0,0,.16f),.022f,.03f),M_BEAM,d,m);}
   {V q=p-V(7.25f,3.55f,.87f);U1(sdCyl(q-V(0,0,.015f),.09f,.015f),M_ZINCD,d,m);U1(sdCap(q,V(0,0,.02f),V(0,0,.34f),.016f,.014f),M_ZINCD,d,m);U1(fmaxf(sdEll(q-V(0,0,.32f),V(.15f,.15f,.10f)),-(q.z-.32f)),M_VERD,d,m);U1(sdEll(q-V(0,0,.31f),V(.05f,.05f,.04f)),M_COLD,d,m);}}
  if(g&4){for(int i=0;i<3;i++){V q=p-V(3.6f+1.3f*i,5.2f,0);U1(sdCap(q,V(0,0,0),V(0,0,.62f),.028f,.024f),M_ZINCD,d,m);U1(sdCyl(q-V(0,0,.02f),.12f,.02f),M_ZINCD,d,m);U1(len(q-V(0,0,.66f))-.045f,M_COPPER,d,m);if(i<2){F t=sat(q.x/1.3f);F z=.58f-.16f*4*t*(1-t);U1((hypotf(q.y,q.z-z)-.022f)*.8f>fabsf(q.x-.65f)-.65f?(hypotf(q.y,q.z-z)-.022f)*.8f:fabsf(q.x-.65f)-.65f,M_PLUM,d,m);}}}
 }
 return d;}
F map(V p,U g,int&m){if(ROOM)return roomMap(p,g,m);F d=1e3;m=0;F a;int id;
 if(g&B(G_GROUND)){if(p.z>.42f)d=p.z-.32f;else{F r,l,s;d=(p.z-ground(p,r,l,s))*.8f;m=M_GROUND;}if(!SPR)scatter(p,d,m);}
 if(g&B(G_SLEEP)){a=bb(p,V(10.6f,-11,-1),V(30.5f,10.6f,8.7f));if(a>.4f)d=fminf(d,a+.05f);else{a=sleeper(p,id)*.85f;U1(a,id,d,m);}}
 if(g&B(G_GALLERY)){a=bb(p,V(14.6f,3.7f,.8f),V(20.2f,7.4f,4.6f));if(a>.3f)d=fminf(d,a+.05f);else{
   F b=sdBox(p-V(17.35f,4.58f,3.13f),V(2.4f,.50f,.045f));b+=.02f*smooth(.42f,.5f,fabsf(fractf(p.x*4.2f)-.5f));U1(b,M_PLANK,d,m);
   U1(sdBox(p-V(17.35f,5.0f,3.04f),V(2.42f,.05f,.06f)),M_BEAM,d,m);
   for(int i=0;i<5;i++){F x=15.1f+i*1.12f;U1(sdBox(p-V(x,5.02f,2.5f),V(.055f,.055f,.62f)),M_BEAM,d,m);U1(sdCap(p,V(x,5.02f,2.55f),V(x+(i<4?.55f:-.55f),5.02f,3.02f),.035f,.035f),M_BEAM,d,m);}
   {F t=sat((6.55f-p.y)/1.55f);F z=2.0f+1.17f*floorf(t*8+.001f)/8.f;F s=fmaxf(bb(p,V(15.05f,4.95f,1.9f),V(15.95f,6.55f,3.2f)),fmaxf(p.z-z,z-.13f-p.z));U1(s*.7f,M_PLANK,d,m);U1(sdCap(p,V(16.0f,6.6f,1.95f),V(16.0f,5.0f,3.12f),.05f,.05f),M_BEAM,d,m);U1(sdCap(p,V(15.0f,6.6f,1.95f),V(15.0f,5.0f,3.12f),.05f,.05f),M_BEAM,d,m);}
   lantern(p,V(16.3f,4.16f,3.85f),1.15f,d,m);lantern(p,V(19.75f,4.55f,3.62f),1.0f,d,m);}}
 if(g&B(G_HEADF)){V q=p-V(14.7f,1.6f,5.0f);a=bb(q,V(-1.2f,-1.3f,-.4f),V(1.5f,2.6f,3.6f));if(a>.3f)d=fminf(d,a+.05f);else{
   for(int i=0;i<4;i++){F sx=i&1?1:-1,sy=i&2?1:-1;U1(sdCap(q,V(sx*.72f,sy*.62f,-.35f),V(sx*.30f,sy*.26f,2.55f),.065f,.055f),M_BEAM,d,m);}
   for(int k=0;k<3;k++){F z=.35f+k*.75f,f=1-(z+.35f)/2.9f*.58f;for(int i=0;i<2;i++){F s=i?1:-1;U1(sdCap(q,V(-.72f*f,s*.62f*f,z),V(.72f*f,s*.62f*f,z),.036f,.036f),M_BEAM,d,m);U1(sdCap(q,V(s*.72f*f,-.62f*f,z),V(s*.72f*f,.62f*f,z),.036f,.036f),M_BEAM,d,m);F f2=1-(z+.75f+.35f)/2.9f*.58f;if(k<2){U1(sdCap(q,V(-.72f*f,s*.62f*f,z),V(.72f*f2,s*.62f*f2,z+.75f),.028f,.028f),M_BEAM,d,m);U1(sdCap(q,V(s*.72f*f,.62f*f,z),V(s*.72f*f2,-.62f*f2,z+.75f),.028f,.028f),M_BEAM,d,m);}}}
   U1(sdBox(q-V(0,0,2.55f),V(.42f,.42f,.05f)),M_PLANK,d,m);
   {V w=q-V(0,.0f,3.0f);F r=hypotf(w.x,w.z);F rim=hypotf(r-.42f,w.y)-.05f;U1(rim,M_IRON,d,m);F an=atan2f(w.z,w.x);F sp=fabsf(fractf(an/(6.2832f/8)+.5f)-.5f)*r*(6.2832f/8);U1(fmaxf(fmaxf(sp-.018f,r-.42f),fabsf(w.y)-.02f)*.8f,M_IRON,d,m);U1(fmaxf(r-.06f,fabsf(w.y)-.16f),M_IRON,d,m);U1(sdCap(q,V(-.3f,.2f,2.6f),V(0,.14f,3.0f),.035f,.035f),M_BEAM,d,m);U1(sdCap(q,V(.3f,.2f,2.6f),V(0,.14f,3.0f),.035f,.035f),M_BEAM,d,m);}
   lantern(q,V(.36f,.4f,2.35f),1.2f,d,m);}}
 if(g&B(G_GATE)){a=bb(p,V(16.6f,7.2f,.8f),V(17.4f,7.95f,1.9f));if(a>.3f)d=fminf(d,a+.05f);else{V q=p-V(17.0f,7.58f,1.30f);F st=sdBox(q,V(.17f-.05f*q.z,.09f,.36f),.08f)-.05f*(vnoise(p*6.f)-.5f);st=smax(st,-(hypotf(q.x,q.z-.06f)-.075f+fabsf(q.y-.10f)*.8f),.02f);U1(st*.8f,M_STONE,d,m);U1(fmaxf(hypotf(q.x,q.z-.06f)-.07f,fabsf(q.y-.045f)-.02f),M_VERD,d,m);}}
 if(g&B(G_GATE)){a=bb(p,V(14.7f,8.8f,-.1f),V(17.7f,9.95f,1.35f));if(a>.3f)d=fminf(d,a+.05f);else{V q=p-V(15.5f,9.28f,0);
   U1(sdBox(q-V(0,.0f,.42f),V(.46f,.06f,.44f)),M_DARK,d,m);U1(sdBox(q-V(-.52f,.05f,.48f),V(.075f,.12f,.5f)),M_BEAM,d,m);U1(sdBox(q-V(.52f,.05f,.48f),V(.075f,.12f,.5f)),M_BEAM,d,m);U1(sdBox(q-V(0,.06f,1.03f),V(.72f,.15f,.085f)),M_BEAM,d,m);
   {V r=q-V(0,.12f,.45f);F c=.12f;V t(r.x*cosf(c)+r.z*sinf(c),r.y,-r.x*sinf(c)+r.z*cosf(c));U1(sdBox(t-V(0,0,.2f),V(.6f,.022f,.06f)),M_PLANK,d,m);c=-.2f;V s(r.x*cosf(c)+r.z*sinf(c),r.y,-r.x*sinf(c)+r.z*cosf(c));U1(sdBox(s+V(0,0,.05f),V(.6f,.022f,.06f)),M_PLANK,d,m);U1(sdBox(r+V(0,0,.27f),V(.6f,.022f,.055f)),M_PLANK,d,m);}
   U1(sdBox(q-V(.0f,.17f,.52f),V(.16f,.02f,.11f)),M_ZINC,d,m);
   // the Skarbnik's ledge
   {V r=p-V(17.05f,9.42f,.42f);U1(sdBox(r,V(.36f,.16f,.045f),.02f),M_STONE,d,m);U1(sdBox(r-V(0,-.06f,-.25f),V(.10f,.10f,.22f),.03f),M_STONE,d,m);U1(sdEll(r-V(-.1f,.03f,.09f),V(.11f,.07f,.06f)),M_BREAD,d,m);U1(sdEll(r-V(.10f,.06f,.06f),V(.03f,.03f,.02f)),M_BREAD,d,m);lantern(r,V(.24f,0,.13f),.85f,d,m);U1(fmaxf(sdBox(r-V(0,-.12f,.34f),V(.32f,.04f,.26f),.02f),-sdBox(r-V(0,-.02f,.30f),V(.24f,.12f,.22f),.1f)),M_STONE,d,m);}}}
 if(g&B(G_RAIL)){if(p.z>.3f)d=fminf(d,p.z-.15f);else if(p.x>12.9f&&p.x<24&&p.y>9.4f&&p.y<20.4f){F r=railD(p.x,p.y);if(r>.6f)d=fminf(d,.3f);else{F t=fabsf(r-.17f)-.018f;U1(fmaxf(t,fabsf(p.z-.035f)-.03f)*.8f,M_RAIL,d,m);bool al=p.y>11.3f&&p.x<14.6f;F u=al?p.y:p.x;F s=fabsf(fractf(u*3.1f)-.5f)/3.1f-.055f;U1(fmaxf(fmaxf(s,r-.30f),fabsf(p.z-.0f)-.022f)*.8f,M_BEAM,d,m);}}}
 if(g&B(G_CART)){V q=p-V(20.6f,10.25f,0);a=bb(q,V(-.7f,-.5f,0),V(.7f,.5f,1.0f));if(a>.25f)d=fminf(d,a+.05f);else{V r=q-V(0,0,.42f);F tp=.05f*(r.z);F bx=sdBox(r,V(.46f+tp,.27f+tp,.22f),.03f);bx=fmaxf(bx,-sdBox(r-V(0,0,.12f),V(.40f,.21f,.2f)));U1(bx,M_IRON,d,m);U1(sdBox(r-V(0,0,.2f),V(.48f,.29f,.025f)),M_COPPER,d,m);U1(sdEll(r-V(0,0,.12f),V(.42f,.24f,.2f))-.05f*vnoise(q*9.f),M_ORE,d,m);for(int i=0;i<4;i++){V w=q-V(i&1?.27f:-.27f,i&2?.19f:-.19f,.12f);U1(fmaxf(hypotf(w.x,w.z)-.11f,fabsf(w.y)-.025f),M_IRON,d,m);}}}
 if(g&B(G_LAMPH)){V q=p-V(5,8,0);a=bb(q,V(-.4f,-.4f,-.2f),V(2.4f,2.5f,4.1f));if(a>.3f)d=fminf(d,a+.05f);else{
   U1(sdBox(q-V(1,1,.08f),V(1.02f,1.0f,.22f),.05f),M_STONE,d,m);U1(sdBox(q-V(1,1,.84f),V(.94f,.93f,.72f),.02f)+logs(q,.2f,.15f),M_LOG,d,m);
   U1(roofHip(q,V(1,1,0),1.24f,1.24f,1.48f,1.0f,.35f,.1f),M_ROOF,d,m);
   {V c=q-V(1,1,.28f);F o=fmaxf(fmaxf(fabsf(c.x),fabsf(c.y)),(fabsf(c.x)+fabsf(c.y))*.7071f);U1(fmaxf(o-.40f,fabsf(c.z-1.98f)-.12f),M_BEAM,d,m);F gl=fmaxf(o-.31f,fabsf(c.z-2.38f)-.31f);U1(gl,M_LAMP,d,m);F an=atan2f(c.y,c.x);F mu=fabsf(fractf(an/(6.2832f/8))-.5f)*(6.2832f/8);F rr=hypotf(c.x,c.y);U1(fmaxf(fmaxf((.3927f-mu)*rr-.022f,o-.345f),fabsf(c.z-2.38f)-.32f)*.8f,M_COPPER,d,m);U1(fmaxf(o-.35f,fabsf(c.z-2.38f)-.018f),M_COPPER,d,m);U1(fmaxf(o-.44f,fabsf(c.z-2.71f)-.03f),M_VERD,d,m);U1(roofHip(c,V(0,0,0),.40f,.40f,2.73f,.5f,.7f,.1f),M_VERD,d,m);U1(sdCap(c,V(0,0,3.1f),V(0,0,3.45f),.02f,.015f),M_COPPER,d,m);U1(len(c-V(0,0,3.32f))-.05f,M_COPPER,d,m);}
   doorY(q,.42f,1.94f,.21f,.54f,d,m);winY(q,1.34f,1.95f,.86f,.42f,.32f,M_GLASS,d,m);winX(q,1.95f,1.0f,.86f,.58f,.32f,M_GLASS,d,m);
   for(int i=0;i<6;i++)lantern(q,V(.02f+.39f*i,2.16f,1.36f),.95f,d,m);for(int i=0;i<5;i++)lantern(q,V(2.16f,.18f+.42f*i,1.36f),.95f,d,m);
   U1(chimney(q,.42f,.55f,1.7f,2.85f,.12f),M_BRICK,d,m);}}
 if(g&B(G_LADDER)){V q=p-V(8,8,0);a=bb(q,V(-.5f,-.5f,-.2f),V(3.95f,2.75f,4.55f));if(a>.3f)d=fminf(d,a+.05f);else{
   U1(sdBox(q-V(1.5f,1,.70f),V(1.45f,.95f,.72f),.03f)-.02f*smooth(0,.12f,[&]{F id;return cells(q.x*3.4f+q.y*3.4f,q.z*4.4f,id);}()),M_STONE,d,m);
   {V q0=q;V q=q0-V(0,0,.20f);
   U1(sdBox(q-V(1.5f,1,1.24f),V(1.6f,1.1f,.06f)),M_BEAM,d,m);U1(sdBox(q-V(1.5f,1,1.80f),V(1.54f,1.04f,.54f)),M_PLASTER,d,m);
   for(int i=0;i<6;i++)U1(sdBox(q-V(.04f+.584f*i,2.05f,1.8f),V(.045f,.03f,.54f)),M_BEAM,d,m);for(int i=0;i<4;i++)U1(sdBox(q-V(3.05f,.04f+.64f*i,1.8f),V(.03f,.045f,.54f)),M_BEAM,d,m);U1(sdBox(q-V(1.5f,2.05f,2.3f),V(1.56f,.035f,.05f)),M_BEAM,d,m);U1(sdBox(q-V(3.05f,1,2.3f),V(.035f,1.06f,.05f)),M_BEAM,d,m);U1(sdCap(q,V(.08f,2.05f,1.32f),V(.58f,2.05f,2.26f),.032f,.032f),M_BEAM,d,m);U1(sdCap(q,V(2.92f,2.05f,1.32f),V(2.42f,2.05f,2.26f),.032f,.032f),M_BEAM,d,m);
   U1(sdGable(q-V(1.5f,1,2.34f),1.52f,1.04f,1.2f),M_BOARD,d,m);U1(roofX(q,-.22f,3.26f,-.28f,2.28f,2.2f,1.44f,.11f),M_SHINGLE,d,m);
   // dormer
   {V r=q-V(1.75f,1.72f,2.78f);U1(sdBox(r,V(.30f,.36f,.26f)),M_PLASTER,d,m);U1(roofX(V(r.y,r.x,r.z),-.5f,.46f,-.42f,.42f,.20f,.34f,.07f),M_SHINGLE,d,m);winY(r,0,.36f,-.0f,.15f,.15f,M_GLASS,d,m);}
   U1(chimney(q,.55f,.7f,2.6f,4.0f,.17f),M_BRICK,d,m);U1(chimney(q,2.7f,.75f,2.8f,3.95f,.13f),M_BRICK,d,m);
   }
   doorY(q,1.6f,1.97f,.25f,.55f,d,m);U1(roofX(q,1.18f,2.02f,1.9f,2.62f,1.24f,.0f+.18f,.05f),M_SHINGLE,d,m);
   winY(q,.62f,1.97f,.84f,.32f,.26f,M_GLASS,d,m);winY(q,2.5f,1.97f,.84f,.32f,.26f,M_GLASS,d,m);winX(q,2.97f,1.0f,.84f,.36f,.26f,M_GLASS,d,m);
   winY(q,.92f,2.06f,2.02f,.17f,.22f,M_GLASS,d,m);winY(q,2.08f,2.06f,2.02f,.17f,.22f,M_DARK,d,m);winX(q,3.06f,.70f,2.02f,.17f,.22f,M_GLASS,d,m);winX(q,3.06f,1.36f,2.02f,.17f,.22f,M_GLASS,d,m);winX(q,3.04f,1.0f,3.06f,.14f,.16f,M_GLASS,d,m);
   // the ladder it is named for, against the gable
   {V A(3.72f,1.72f,0),C(3.14f,1.72f,2.95f);for(int s=0;s<2;s++){F y=s?.17f:-.17f;U1(sdCap(q,A+V(0,y,0),C+V(0,y,0),.032f,.028f),M_PLANK,d,m);}for(int i=1;i<12;i++){V c=mixv(A,C,i/12.f);U1(sdCap(q,c+V(0,-.17f,0),c+V(0,.17f,0),.02f,.02f),M_PLANK,d,m);}}
   // hanging sign
   {V q0=q;V q=q0-V(0,0,.22f);   U1(sdCap(q,V(.12f,2.05f,1.52f),V(.12f,2.6f,1.52f),.022f,.022f),M_IRON,d,m);U1(sdBox(q-V(.12f,2.38f,1.26f),V(.025f,.20f,.17f)),M_BOARD,d,m);U1(sdBox(q-V(.15f,2.33f,1.26f),V(.012f,.018f,.12f)),M_GOLDW,d,m);U1(sdBox(q-V(.15f,2.44f,1.26f),V(.012f,.018f,.12f)),M_GOLDW,d,m);for(int i=0;i<3;i++)U1(sdBox(q-V(.15f,2.385f,1.18f+.08f*i),V(.012f,.05f,.012f)),M_GOLDW,d,m);
   }
   lantern(q,V(1.2f,2.12f,1.0f),1.1f,d,m);lantern(q,V(2.0f,2.12f,1.0f),1.1f,d,m);
   U1(sdBox(q-V(.6f,2.26f,.22f),V(.34f,.09f,.022f)),M_PLANK,d,m);U1(sdBox(q-V(.34f,2.26f,.1f),V(.03f,.07f,.11f)),M_BEAM,d,m);U1(sdBox(q-V(.86f,2.26f,.1f),V(.03f,.07f,.11f)),M_BEAM,d,m);
   {V r=q-V(2.62f,2.24f,.19f);U1(sdCyl(r,.15f+.02f*cosf(r.z*7),.19f),M_LOG,d,m);U1(sdCyl(r-V(0,0,.1f),.165f,.018f),M_IRON,d,m);U1(sdCyl(r+V(0,0,.1f),.165f,.018f),M_IRON,d,m);}}}
 if(g&B(G_STUDY)){V q=p-V(18,14,0);a=bb(q,V(-.45f,-.45f,-.2f),V(2.45f,2.45f,4.7f));if(a>.3f)d=fminf(d,a+.05f);else{
   U1(sdBox(q-V(1,1,.1f),V(1.0f,.99f,.24f),.05f),M_STONE,d,m);U1(sdBox(q-V(1,1,1.05f),V(.92f,.92f,.85f))+.012f*smooth(.4f,.5f,fabsf(fractf((q.x+q.y)*5.f)-.5f)),M_BOARD,d,m);
   for(int i=0;i<3;i++){U1(sdBox(q-V(.09f+.91f*i,1.93f,1.05f),V(.05f,.03f,.85f)),M_BEAM,d,m);U1(sdBox(q-V(1.93f,.09f+.91f*i,1.05f),V(.03f,.05f,.85f)),M_BEAM,d,m);}
   {V q0=q;V q=q0-V(0,0,.52f);U1(roofHip(q,V(1,1,0),1.24f,1.24f,1.30f,.92f,.5f,.1f),M_SHINGLE,d,m);U1(sdBox(q-V(1,1,1.92f),V(.58f,.58f,.20f)),M_BOARD,d,m);U1(sdBox(q-V(1,1,2.10f),V(.61f,.61f,.03f)),M_BEAM,d,m);
   U1(roofHip(q,V(1,1,0),.86f,.86f,2.1f,.72f,.55f,.1f),M_SHINGLE,d,m);U1(sdBox(q-V(1,1,2.62f),V(.27f,.27f,.17f)),M_BOARD,d,m);U1(roofHip(q,V(1,1,0),.46f,.46f,2.76f,.72f,.6f,.1f),M_VERD,d,m);U1(sdCap(q-V(1,1,0),V(0,0,3.4f),V(0,0,3.75f),.018f,.014f),M_COPPER,d,m);U1(len(q-V(1,1,3.58f))-.055f,M_COPPER,d,m);
   }
   // tall arched windows
   auto arch=[&](V r){F b=sdBox(r-V(0,0,-.06f),V(.15f,.05f,.40f));F c=fmaxf(hypotf(r.x,r.z-.34f)-.15f,fabsf(r.y)-.05f);return fminf(b,c);};
   for(int i=0;i<2;i++){V r=q-V(i?1.62f:.98f,1.93f,1.12f);F o=arch(r)-.045f;U1(fmaxf(o,-arch(r+V(0,-.06f,0))),M_BEAM,d,m);U1(fmaxf(arch(r),r.y-.012f),M_GLASS,d,m);U1(sdBox(r,V(.012f,.03f,.46f)),M_BEAM,d,m);U1(sdBox(r,V(.15f,.03f,.012f)),M_BEAM,d,m);U1(sdBox(r-V(0,0,.2f),V(.15f,.03f,.012f)),M_BEAM,d,m);}
   for(int i=0;i<2;i++){V t=q-V(1.93f,i?1.45f:.55f,1.12f);V r(t.y,t.x,t.z);F o=arch(r)-.045f;U1(fmaxf(o,-arch(r+V(0,-.06f,0))),M_BEAM,d,m);U1(fmaxf(arch(r),r.y-.012f),M_GLASS,d,m);U1(sdBox(r,V(.012f,.03f,.46f)),M_BEAM,d,m);U1(sdBox(r,V(.15f,.03f,.012f)),M_BEAM,d,m);}
   for(int i=0;i<2;i++){winY(q,1,1.59f,2.45f,.16f,.085f,M_GLASS,d,m);winX(q,1.59f,1,2.45f,.16f,.085f,M_GLASS,d,m);}
   doorY(q,.42f,1.94f,.21f,.55f,d,m);lantern(q,V(.74f,2.05f,1.12f),1,d,m);U1(sdBox(q-V(.42f,2.22f,.05f),V(.32f,.2f,.06f)),M_STONE,d,m);}}
 if(g&B(G_KILN)){V q=p-V(9,15,0);a=bb(q,V(-.3f,-.3f,-.2f),V(3.0f,2.75f,3.3f));if(a>.3f)d=fminf(d,a+.05f);else{
   U1(sdBox(q-V(1,.98f,.18f),V(1.0f,.98f,.30f),.05f)-.015f*smooth(0,.12f,[&]{F id;return cells(q.x*3.8f+q.y*3.8f,q.z*5.f,id);}()),M_STONE,d,m);
   F dm=sdEll(q-V(1,.95f,.45f),V(.90f,.88f,.98f));F mo=sdEll(q-V(1,1.75f,.66f),V(.27f,.42f,.24f));dm=smax(dm,-mo,.03f);U1(dm,M_CLAYDOME,d,m);U1(sdEll(q-V(1,1.38f,.62f),V(.32f,.2f,.26f)),M_FIRE,d,m);
   {V r=q-V(1,1.72f,.62f);F ar=hypotf(r.x*.95f,fmaxf(r.z,-.02f))-.33f;U1(fmaxf(fmaxf(fabsf(ar)-.055f,fabsf(r.y)-.10f),-r.z-.16f),M_BRICK,d,m);}
   U1(sdBox(q-V(1,1.86f,.44f),V(.42f,.16f,.035f)),M_STONE,d,m);
   U1(chimney(q,.62f,.42f,.6f,2.9f,.19f),M_BRICK,d,m);U1(sdBox(q-V(.62f,.42f,1.2f),V(.27f,.27f,.3f),.04f),M_BRICK,d,m);
   // recipe shelf on the near side
   {V r=q-V(2.08f,.85f,0);for(int i=0;i<2;i++)U1(sdBox(r-V(0,i?.42f:-.42f,.6f),V(.04f,.04f,.62f)),M_BEAM,d,m);U1(sdBox(r-V(0,0,.62f),V(.12f,.46f,.022f)),M_PLANK,d,m);U1(sdBox(r-V(0,0,.92f),V(.12f,.46f,.022f)),M_PLANK,d,m);U1(roofX(V(r.y,r.x,r.z),-.56f,.56f,-.26f,.26f,1.16f,.16f,.05f),M_SHINGLE,d,m);for(int i=0;i<5;i++)U1(sdBox(r-V(.02f,-.34f+.16f*i,.70f+.015f*(i%2)),V(.07f,.045f,.06f)),i%2?M_PAPER:M_BREAD,d,m);for(int i=0;i<4;i++)U1(sdBox(r-V(.03f,-.3f+.2f*i,1.0f),V(.015f,.07f,.055f)),M_PAPER,d,m);}
   // logs and the bench of loaves
   for(int i=0;i<7;i++){int r=i<4?0:1;V l=q-V(.12f,.55f+.2f*(i-(r?4:0))+r*.1f,.1f+.17f*r)-V(-.18f,.0f,0);U1(fmaxf(hypotf(l.y,l.z)-.09f,fabsf(l.x)-.17f),M_TRUNK,d,m);}
   {V r=q-V(2.25f,2.25f,.36f);U1(sdBox(r,V(.42f,.17f,.025f)),M_PLANK,d,m);for(int i=0;i<4;i++)U1(sdBox(r-V(i&1?.36f:-.36f,i&2?.12f:-.12f,-.18f),V(.025f,.025f,.18f)),M_BEAM,d,m);for(int i=0;i<3;i++)U1(sdEll(r-V(-.26f+.26f*i,.0f,.07f),V(.11f,.09f,.075f)),M_BREAD,d,m);}
   lantern(q,V(1.52f,1.86f,1.02f),1,d,m);}}
 if(g&B(G_OFFICE)){V q=p-V(3,20,0);a=bb(q,V(-.3f,-.3f,-.2f),V(3.3f,2.75f,4.2f));if(a>.3f)d=fminf(d,a+.05f);else{
   F rb=.012f*smooth(.36f,.5f,fabsf(fractf((q.x+q.y)*3.f)-.5f));U1(sdBox(q-V(1.5f,1,.12f),V(1.5f,1.0f,.16f)),M_ZINCD,d,m);U1(sdBox(q-V(1.5f,1,.98f),V(1.44f,.94f,.86f))+rb,M_ZINC,d,m);U1(sdBox(q-V(1.5f,1,1.86f),V(1.52f,1.02f,.07f)),M_ZINCD,d,m);F pr=fmaxf(sdBox(q-V(1.5f,1,2.0f),V(1.46f,.96f,.12f)),-sdBox(q-V(1.5f,1,2.1f),V(1.38f,.88f,.14f)));U1(pr,M_ZINC,d,m);
   U1(sdBox(q-V(1.5f,1,1.56f),V(1.455f,.955f,.075f)),M_PLUM,d,m);
   // tower
   U1(sdBox(q-V(.62f,.62f,1.6f),V(.56f,.56f,1.45f))+rb,M_ZINC,d,m);U1(sdBox(q-V(.62f,.62f,3.08f),V(.64f,.64f,.06f)),M_ZINCD,d,m);U1(roofHip(q,V(.62f,.62f,0),.56f,.56f,3.12f,.42f,0,.1f),M_ZINCD,d,m);U1(sdCap(q-V(.62f,.62f,0),V(0,0,3.4f),V(0,0,4.0f),.02f,.018f),M_IRON,d,m);U1(sdBox(q-V(.82f+.02f*sinf(q.x*9),.62f+.04f*sinf(q.x*9),3.82f),V(.20f,.012f,.12f)),M_PLUM,d,m);
   {V r=q-V(.62f,1.19f,2.62f);F c=hypotf(r.x,r.z);U1(fmaxf(c-.26f,fabsf(r.y)-.03f),M_PAPER,d,m);U1(fmaxf(fabsf(c-.27f)-.03f,fabsf(r.y)-.05f),M_IRON,d,m);U1(sdCap(r,V(0,.04f,0),V(.0f,.04f,.18f),.014f,.01f),M_DARK,d,m);U1(sdCap(r,V(0,.04f,0),V(.12f,.04f,.03f),.014f,.01f),M_DARK,d,m);}
   {V t=q-V(1.19f,.62f,2.62f);F c=hypotf(t.y,t.z);U1(fmaxf(c-.26f,fabsf(t.x)-.03f),M_PAPER,d,m);U1(fmaxf(fabsf(c-.27f)-.03f,fabsf(t.x)-.05f),M_IRON,d,m);U1(sdCap(t,V(.04f,0,0),V(.04f,0,.18f),.014f,.01f),M_DARK,d,m);U1(sdCap(t,V(.04f,0,0),V(.04f,.12f,.03f),.014f,.01f),M_DARK,d,m);}
   doorY(q,.5f,1.97f,.24f,.56f,d,m);U1(sdBox(q-V(.5f,2.16f,1.30f),V(.44f,.24f,.03f)),M_ZINCD,d,m);for(int i=0;i<3;i++)winY(q,1.28f+.58f*i,1.95f,.95f,.15f,.32f,M_COLD,d,m);for(int i=0;i<3;i++)winX(q,2.95f,.42f+.58f*i,.95f,.15f,.32f,M_COLD,d,m);
   U1(sdBox(q-V(.5f,2.2f,.06f),V(.42f,.22f,.05f)),M_STONE,d,m);U1(sdBox(q-V(.96f,1.99f,.62f),V(.11f,.02f,.15f)),M_PAPER,d,m);
   for(int i=0;i<2;i++)U1(sdCyl(q-V(1.9f+.6f*i,.8f,2.1f),.11f,.22f),M_ZINCD,d,m);
   // crates of requisitioned copper
   {V r=q-V(2.62f,2.24f,.17f);U1(sdBox(r,V(.2f,.16f,.17f),.01f),M_PLANK,d,m);U1(sdBox(r-V(0,0,.18f),V(.17f,.13f,.03f))-.03f*vnoise(q*12.f),M_COPPER,d,m);U1(sdBox(r-V(-.44f,.04f,-.05f),V(.17f,.14f,.12f),.01f),M_PLANK,d,m);}}}
 if(g&B(G_CRUC)){V q=p-V(7.1f,22.1f,0);a=bb(q,V(-.8f,-.7f,-.1f),V(1.0f,.8f,1.75f));if(a>.3f)d=fminf(d,a+.05f);else{
   F r=hypotf(q.x,q.y);F b=fmaxf(r-(.46f-.05f*q.z),fabsf(q.z-.24f)-.26f);b=fmaxf(b,-sdBox(q-V(0,.45f,.16f),V(.15f,.3f,.14f)));U1(b,M_BRICK,d,m);U1(sdBox(q-V(0,.28f,.12f),V(.15f,.05f,.10f)),M_FIRE,d,m);
   F pot=fmaxf(fabsf(sdEll(q-V(0,0,.72f),V(.40f,.40f,.34f)))-.035f,q.z-.84f);U1(pot,M_IRON,d,m);U1(fmaxf(fabsf(r-.39f)-.045f,fabsf(q.z-.84f)-.03f),M_IRON,d,m);U1(fmaxf(r-.36f,fabsf(q.z-.74f)-.02f),M_FIRE,d,m);
   for(int i=0;i<2;i++)U1(sdCap(q,V(i?.62f:-.62f,0,0),V(i?.5f:-.5f,0,1.45f),.04f,.035f),M_BEAM,d,m);U1(sdCap(q,V(-.6f,0,1.42f),V(.6f,0,1.42f),.04f,.04f),M_BEAM,d,m);U1(sdCap(q,V(-.38f,0,.86f),V(-.38f,0,1.42f),.012f,.012f),M_IRON,d,m);U1(sdCap(q,V(.38f,0,.86f),V(.38f,0,1.42f),.012f,.012f),M_IRON,d,m);
   for(int i=0;i<9;i++){V c(.62f+.24f*hash1(i,1,1),.25f+.36f*hash1(i,2,1),.04f+.02f*i*hash1(i,3,1));U1(sdEll(q-c,V(.06f,.045f,.03f)),i%3?M_COPPER:M_GOLDW,d,m);}}}
 if(g&B(G_BOOTH)){V q=p-V(2.55f,10.0f,0);a=bb(q,V(-.3f,-.3f,-.1f),V(1.3f,1.3f,2.2f));if(a>.3f)d=fminf(d,a+.05f);else{F rb=.01f*smooth(.36f,.5f,fabsf(fractf((q.x+q.y)*4.f)-.5f));U1(sdBox(q-V(.5f,.5f,.75f),V(.42f,.42f,.75f))+rb,M_ZINC,d,m);U1(sdBox(q-V(.5f,.5f,1.52f),V(.54f,.54f,.05f)),M_ZINCD,d,m);U1(roofHip(q,V(.5f,.5f,0),.46f,.46f,1.56f,.22f,0,.1f),M_ZINCD,d,m);U1(sdBox(q-V(.5f,.5f,.44f),V(.43f,.43f,.05f)),M_PLUM,d,m);winY(q,.5f,.92f,.98f,.24f,.2f,M_COLD,d,m);winX(q,.92f,.5f,.98f,.24f,.2f,M_COLD,d,m);U1(sdBox(q-V(.5f,1.02f,.72f),V(.3f,.1f,.022f)),M_ZINCD,d,m);U1(sdBox(q-V(.5f,.5f,.04f),V(.52f,.52f,.05f)),M_STONE,d,m);}}
 if(g&B(G_BAR)){V q=p-V(3.95f,10.95f,0);a=bb(q,V(-.3f,-.3f,-.1f),V(.4f,2.7f,2.4f));if(a>.3f)d=fminf(d,a+.05f);else{U1(sdBox(q-V(0,0,.42f),V(.07f,.07f,.44f)),M_ZINCD,d,m);V A(0,-.2f,.74f),C(0,1.25f,2.15f);F c=sdCap(q,A,C,.04f,.03f);F h=dot(q-A,norm(C-A));U1(c,fractf(h*2.2f)<.5f?M_PLUM:M_PAPER,d,m);U1(sdBox(q-V(0,-.22f,.70f),V(.08f,.1f,.1f)),M_IRON,d,m);U1(sdBox(q-V(.26f,-.12f,.62f),V(.028f,.2f,.15f)),M_PAPER,d,m);U1(sdBox(q-V(.24f,-.12f,.3f),V(.022f,.025f,.32f)),M_IRON,d,m);for(int i=0;i<3;i++)U1(sdBox(q-V(.292f,-.12f,.68f-.06f*i),V(.004f,.14f-.03f*i,.012f)),i?M_DARK:M_PLUM,d,m);}}
 if(g&B(G_C1))cottage(p,10,22,1,d,m); if(g&B(G_C2))cottage(p,18,17,2,d,m); if(g&B(G_C3))cottage(p,1,14,3,d,m); if(g&B(G_C4))cottage(p,1,18,4,d,m); if(g&B(G_C5))cottage(p,16,20,6,d,m);
 if(g&B(G_WOOD)){V q=p-V(12.1f,8.9f,0);a=bb(q,V(-.9f,-.7f,0),V(1,.7f,.9f));if(a>.3f)d=fminf(d,a+.05f);else for(int i=0;i<9;i++){int r=i<4?0:(i<7?1:2);V l=q-V(0,-.33f+.22f*(i-(r==0?0:r==1?4:7))+r*.11f,.11f+.19f*r);F o=.08f*(hash1(i,4,4)-.5f);l.x-=o;U1(fmaxf(hypotf(l.y,l.z)-.10f,fabsf(l.x)-.72f),fabsf(l.x)>.70f?M_CUT:M_TRUNK,d,m);}}
 if(g&B(G_SHED)){V q=p-V(4.3f,15.0f,0);a=bb(q,V(-.3f,-.3f,-.1f),V(2.2f,1.6f,1.7f));if(a>.3f)d=fminf(d,a+.05f);else{for(int i=0;i<4;i++)U1(sdBox(q-V(i&1?1.8f:.1f,i&2?1.2f:.1f,.5f),V(.05f,.05f,.55f)),M_BEAM,d,m);U1(sdBox(q-V(.95f,.1f,.5f),V(.9f,.03f,.5f)),M_BOARD,d,m);{V r=q-V(.95f,.65f,1.14f+(.65f-q.y)*.28f);U1(sdBox(r,V(1.1f,.76f,.04f))*.9f-.015f*fractf(q.y*5),M_SHINGLE,d,m);}for(int i=0;i<3;i++){V r=q-V(.4f+.42f*i,.55f,.2f);U1(sdCyl(r,.15f,.2f),i==1?M_COPPER:M_LOG,d,m);U1(sdCyl(r-V(0,0,.09f),.16f,.015f),M_IRON,d,m);}}}
 if(g&B(G_SLAG)){a=bb(p,V(3.6f,3.7f,-.3f),V(9.6f,7.1f,2.2f));if(a>.3f)d=fminf(d,a+.05f);else{F s=sdEll(p-V(5.6f,5.3f,-.3f),V(1.9f,1.5f,1.75f));s=smin(s,sdEll(p-V(7.8f,5.6f,-.35f),V(1.5f,1.2f,1.3f)),.5f);s-=.16f*(fbm(p*2.6f,4)-.5f);U1(s*.8f,M_SLAG,d,m);}}
 if(g&B(G_SIGN)){V q=p-V(1.0f,10.55f,0);a=bb(q,V(-.6f,-.3f,0),V(.6f,.5f,1.5f));if(a>.3f)d=fminf(d,a+.05f);else{U1(sdBox(q-V(0,0,.65f),V(.045f,.045f,.68f)),M_BEAM,d,m);V r=q-V(-.12f,.06f,1.1f);F b=sdBox(r,V(.36f,.022f,.09f));b=fminf(b,fmaxf((fabsf(r.z)+(-r.x-.36f)*.75f-.10f)*.8f,fmaxf(fabsf(r.y)-.022f,r.x+.34f)));U1(b,M_PLANK,d,m);U1(sdBox(r-V(0,.024f,0),V(.24f,.004f,.02f)),M_DARK,d,m);}}
 if(g&B(G_PUMP)){V q=p-V(12.25f,13.75f,0);a=bb(q,V(-.6f,-.6f,0),V(.6f,.7f,1.3f));if(a>.3f)d=fminf(d,a+.05f);else{F t=fmaxf(sdBox(q-V(0,.22f,.17f),V(.42f,.26f,.17f),.02f),-sdBox(q-V(0,.22f,.26f),V(.35f,.19f,.17f)));U1(t,M_STONE,d,m);U1(sdBox(q-V(0,.22f,.22f),V(.36f,.2f,.015f)),M_VERD,d,m);U1(sdCap(q,V(0,-.14f,0),V(0,-.14f,.92f),.07f,.055f),M_IRON,d,m);U1(sdCap(q,V(0,-.14f,.72f),V(0,.16f,.60f),.035f,.03f),M_IRON,d,m);U1(sdCap(q,V(0,-.14f,.95f),V(.36f,-.14f,.62f),.024f,.02f),M_COPPER,d,m);U1(len(q-V(0,-.14f,.98f))-.07f,M_COPPER,d,m);}}
 if(g&B(G_POSTS)){static const F L[][2]={{7.35f,10.75f},{11.6f,13.2f},{16.2f,13.9f},{15.2f,18.3f},{7.1f,14.4f}};for(int i=0;i<5;i++){V q=p-V(L[i][0],L[i][1],0);if(len(V(q.x,q.y,0))-.6f>d||hypotf(q.x,q.y)>.9f){d=fminf(d,fmaxf(hypotf(q.x,q.y)-.6f,.05f));continue;}U1(sdCap(q,V(0,0,0),V(0,0,1.42f),.045f,.035f),M_BEAM,d,m);U1(sdCap(q,V(0,0,1.36f),V(.26f,.0f,1.40f),.024f,.02f),M_IRON,d,m);lantern(q,V(.26f,0,1.16f),1.25f,d,m);}}
 if(g&B(G_TREES)){a=trees(p,id);U1(a,id,d,m);}
 if(g&B(G_TREE1)){a=pine(p,3.1f,.78f,1,id);U1(a,id,d,m);} if(g&B(G_TREE2)){a=pine(p,2.5f,.70f,4,id);U1(a,id,d,m);} if(g&B(G_TREE3)){a=pine(p,3.7f,.85f,8,id);U1(a,id,d,m);}
 if(g&B(G_HEROREF)){U1(sdBox(p-V(18.1f,4.6f,3.18f+.4f),V(.14f,.14f,.42f)),M_HERO,d,m);}
 return d;}
static V tone(V a,V b,F t){return mixv(a,b,sat(t));}
static bool wyrMat(int m,V p,V n,F n1,F n2,Mat&M);static Mat wyrGround(V p,V n,F n1,F n2);
Mat material(int m,V p,V n){Mat M;F n1=fbm(p*2.3f,4),n2=vnoise(p*11.f),n3=vnoise(p*V(3,3,3)+V(9,1,4));
 auto wood=[&](unsigned c0,unsigned c1,F along){F g=vnoise(V(along*2.2f,(p.x+p.y)*0+p.z*22,(p.x-p.y)*3));return tone(hex(c0),hex(c1),.25f+.5f*g+.35f*(n2-.5f));};
 if(m>=560){jouMat(m,p,n,n1,n2,M);return M;}if(m>=500){visMat(m,p,n,n1,n2,M);return M;}
 if(m>=200){wyrMat(m,p,n,n1,n2,M);return M;}
 switch(m){
 case M_GROUND:if(ROOM==20)return wyrGround(p,n,n1,n2);{F x=p.x,y=p.y,rd=9,ln=9,st=9,rut=0;
  if(ROOM==9){V q=p-V(12,12,0);F u=(q.x-q.y)*.70711f,s=(q.x+q.y)*.70711f;ln=(fabsf(s+.25f*(vnoise(V(u*.8f,s*.8f,3))-.5f))-.95f)*1.0f+.10f*(vnoise(V(x*2.6f,y*2.6f,9))-.5f);rut=expf(-fabsf(s-.38f)*10)+expf(-fabsf(s+.40f)*10);}
  else{ground(p,rd,ln,st);rut=.6f*(expf(-sqrtf(fabsf(y-11.55f))*7)+expf(-sqrtf(fabsf(y-12.45f))*7));}
  F lx=(x-y)*32,ly=(x+y)*16-(p.z)*39.2f;                    // the same point in picture pixels
  // grass: three broad greens with firm edges, darker in the wet, then blades
  F big=fbm(V(x*.42f,y*.42f,12),3),mid=fbm(V(x*1.5f,y*1.5f,14),3),wet=fbm(V(x*.55f+9,y*.55f,40),3);
  F t=.30f+.9f*(big-.5f)+.55f*(mid-.5f);t=floorf(t*7+.35f*(n2-.5f)*2)/7.f;
  V moss=tone(hex(0x24382f),hex(0x567350),sat(.18f+t));moss=mixv(moss,hex(0x2a4242),smooth(.52f,.68f,wet)*.55f);
  V c=moss;F grass=1;
  // slate plates breaking through
  {F id;F s=cells(x*1.75f,y*1.75f,id);F ro=fbm(V(x*.8f,y*.8f,20),4);F e=ro-.545f-.10f*id;if(e>0&&ln>.12f&&rd>.2f&&st>.25f){F ed=fminf(s,e*7);F h=hash1((int)floorf(id*977),3,1);V pl=tone(hex(0x3b4e52),hex(0x70877f),.18f+.5f*h+.45f*(n2-.35f));
    F id2;F s2=cells(x*1.75f+.045f,y*1.75f+.045f,id2);if(ed<.045f)pl=pl*.42f;else if(s2<.10f&&id2!=id)pl=pl*1.38f;else if(ed<.09f)pl=pl*.80f;c=mixv(c,pl,ed<.02f?.75f:1);grass=0;M.gloss=.10f;}}
  // loose stones, ore flecks
  {F id;F s=cells(x*5.2f,y*5.2f,id);F dr=fbm(V(x*.45f,y*.45f,77),3);if(grass>0&&id>.93f-.10f*smooth(.45f,.65f,dr)&&s>.22f){F id2;cells(x*5.2f-.16f,y*5.2f-.16f,id2);F id3;cells(x*5.2f+.18f,y*5.2f+.18f,id3);V q=tone(hex(0x46585a),hex(0x82958c),n2);if(id2!=id)q=q*1.35f;if(id3!=id)q=q*.55f;c=q;grass=0;}}
  F rust=smooth(.60f,.72f,fbm(V(x*.7f+7,y*.7f,31),3));c=mixv(c,hex(0x6b4a30),rust*.22f);
  {F a=floorf(lx/2),b=floorf(ly);F h=hash1((int)a,(int)b,55);if(h<.030f*rust&&ln>.1f)c=hex(h<.012f?0xc07a45:0x8a5230);}
  // the lanes: packed earth, darker at the lip where the turf overhangs
  F edge=9;
  if(ln<.34f){F w=ln+.10f*(vnoise(V(x*5.5f,y*5.5f,61))-.5f);edge=w;if(w<.10f){F k=.38f+.75f*(mid-.5f)+.30f*(vnoise(V(x*3.4f,y*3.4f,2))-.5f);k=floorf(k*8+.6f*(n2-.5f))/8.f;V mud=tone(hex(0x3b2f28),hex(0x80684f),sat(k));mud=mud*(1-.30f*sat(rut));
     {F id;F s=cells(x*6.4f,y*6.4f,id);if(id>.915f&&s>.20f){F i2,i3;cells(x*6.4f-.17f,y*6.4f-.17f,i2);cells(x*6.4f+.19f,y*6.4f+.19f,i3);V q=tone(hex(0x55534c),hex(0x9a9484),hash1((int)(id*4096),1,1));mud=q*(i2!=id?1.3f:i3!=id?.55f:1);}}
     {F a=floorf(lx/3),b=floorf(ly);F h=hash1((int)a,(int)b,81);if(h<.020f)mud=mud*.72f;else if(h>.985f)mud=mud*1.28f;}
     mud=mud*(1-.42f*smooth(-.10f,.10f,w));c=mud;grass=0;}}
  if(rd<.35f){F id;F s=cells(x*4.2f,y*4.2f,id);V cob=tone(hex(0x475a5e),hex(0x93a7a0),.12f+.75f*id);if(id>.82f)cob=mixv(cob,hex(0x8a6a50),.45f);F i2,i3;cells(x*4.2f-.13f,y*4.2f-.13f,i2);cells(x*4.2f+.13f,y*4.2f+.13f,i3);if(i2!=id)cob=cob*1.30f;else if(i3!=id)cob=cob*.68f;cob=mixv(hex(0x202624),cob,smooth(.02f,.10f,s));
     F k=smooth(.25f,-.05f,rd)*smooth(.95f,.4f,id*.3f+vnoise(V(x*2,y*2,8)));V mud=tone(hex(0x3b2f28),hex(0x6b5642),floorf(n1*6)/6.f);bool in=smooth(.3f,.0f,rd)>.35f+.3f*vnoise(V(x*7,y*7,4));if(in){c=k>.45f?cob:mud;if(k<=.45f&&s<.05f)c=c*.8f;grass=k>.45f?0:.25f;edge=9;}else edge=rd*.5f;M.gloss=.10f*k;}
  // puddles, with a lit rim on the far side
  {F pu=fbm(V(x*1.1f,y*1.1f,60),3);if((ln<-.14f||rd<-.2f)&&pu>.605f){F p2=fbm(V((x-.05f)*1.1f,(y-.05f)*1.1f,60),3),p3=fbm(V((x+.06f)*1.1f,(y+.06f)*1.1f,60),3);if(pu<.62f)c=c*.62f;else{c=mixv(hex(0x223b40),hex(0x3d6466),smooth(.62f,.72f,pu));if(p2<.62f)c=hex(0x16282b);else if(p3<.62f)c=hex(0x7fa39c);M.gloss=.6f;}grass=0;}}
  // copper stain by the stream; the water itself
  if(st<.7f){F w=st+.10f*(vnoise(V(x*6,y*6,33))-.5f);if(w<.20f&&w>=0){c=tone(hex(0x5a3a28),hex(0x9a6a44),n2);if(w<.07f)c=hex(0x4fa088);grass=0;}else if(w<.40f)c=mixv(c,hex(0x7a5236),.40f);if(st<.0f){F r=vnoise(V(x*4+y*1.5f,y*2.2f-x,70)),r2=vnoise(V(x*13+y*3,y*7-x*2,71));F gl=.55f*r+.45f*r2;c=tone(hex(0x174b49),hex(0x2f8a78),floorf((.15f+1.1f*r*r2)*5)/5.f);if(gl>.70f)c=hex(0x79d2b4);else if(gl>.62f)c=hex(0x4fae92);if(st>-.035f)c=hex(0x123a3c);M.gloss=gl>.7f?.3f:0;M.e=c*.02f;grass=0;}}
  // blades: every tuft is a few strokes, dark at the root, light at the tip
  {const F GX=8,GY=6;int I=(int)floorf(lx/GX),J=(int)floorf(ly/GY);F best=-1e9f;V bc=c;
   for(int j=0;j<=1;j++)for(int i=-1;i<=1;i++){int a=I+i,b=J+j;F h=hash1(a,b,91);F bx=(a+.15f+.7f*hash1(a,b,92))*GX,by=(b+.15f+.7f*hash1(a,b,93))*GY;
     F wx=(bx/32+by/16)*.5f,wy=(by/16-bx/32)*.5f;F cl=vnoise(V(wx*1.9f,wy*1.9f,95));F dens=.12f+.62f*smooth(.40f,.75f,cl);if(edge<.45f&&edge>-.05f)dens=fmaxf(dens,.62f);if(h>dens)continue;
     F rr,ll=9,ss=9;if(ROOM==9){F u=(wx-wy)*.70711f,s=(wx+wy-24)*.70711f;ll=fabsf(s+.25f*(vnoise(V(u*.8f,s*.8f,3))-.5f))-.95f;rr=9;}else{rr=road(wx,wy);ll=lane(wx,wy);ss=stream(wx,wy);}if(ll<.06f||rr<.10f||ss<.22f)continue;
     int n=3+(int)(hash1(a,b,96)*3);F sh=.5f*fabsf(lx-bx)/ (n*.9f)+fabsf(ly-by);if(sh<1.0f&&by-.5f>best){best=by-.5f;bc=moss*.52f;}
     for(int k=0;k<n;k++){F q=(k-(n-1)*.5f);F H=(3.0f+3.2f*hash1(a*7+k,b,97))*(1-.10f*fabsf(q));F v=(by-ly)/H;if(v<0||v>1)continue;F cx=bx+q*1.35f+q*.95f*v*v+(hash1(a,b*5+k,98)-.5f)*1.2f*v;if(fabsf(lx-cx)<.62f-.18f*v&&by+k*.01f>best){best=by+k*.01f;F lt=.18f+.75f*v+.35f*(cl-.5f)+.25f*t;bc=tone(hex(0x22372b),hex(0x7f9a5e),sat(lt));if(h<.02f&&v>.72f)bc=hex(0xb9c79a);}}}
   if(best>-1e8f)c=bc;}
  M.a=c;return M;}
 case M_CLAY:case M_LID:{F top=smooth(.55f,.9f,n.z+.35f*(n1-.5f));V c=tone(hex(0x4a5f5e),hex(0x8fa79c),.05f+n1*.85f+.35f*(n2-.5f));
  F st=smooth(.52f,.7f,fbm(V(p.x*1.2f+p.y*.6f,p.y*.6f,p.z*.45f)+V(40,0,0),3));c=mixv(c,hex(0x9a5f3c),st*.42f);
  F run=smooth(.56f,.75f,vnoise(V(p.x*3.4f+p.y*2,p.y*.3f,p.z*.5f+5)));c=mixv(c,hex(0x4a9a86),run*.38f*(1-top));
  F idc;F ce=cells(p.x*.62f+.18f*p.z+3.3f+p.y*.35f,p.z*.72f-.1f*p.y+1.7f+p.y*.22f,idc);c=c*(.90f+.22f*idc);
  if(ce<.05f){F cu=vnoise(p*1.1f+V(3,8,1));if(cu>.52f){c=mixv(hex(0xc07a42),hex(0xe8a765),n2);M.gloss=.6f;}else c=c*.42f;}
  bool onpath=(p.y>5.75f&&p.y<7.15f&&p.x<22.2f&&p.x>14.9f&&p.z>1.8f&&p.z<2.2f)||(p.y>7.75f&&p.y<9.0f&&p.x<22.3f&&p.x>14&&p.z>.8f&&p.z<1.2f);
  if(onpath&&n.z>.6f)c=tone(hex(0x5d5a4c),hex(0x9a927a),.2f+n1*.6f+.4f*(n2-.5f));
  else if(p.y<2.4f||p.x<15.4f||p.x>23.4f)c=mixv(c,tone(hex(0x2f4a38),hex(0x5f7c55),n1+.4f*(n2-.5f)),top*(p.z>1.0f?.92f:.6f)*(m==M_LID?0:1));
  else c=mixv(c,tone(hex(0x3a5642),hex(0x6b8a62),n1+.3f*(n2-.5f)),top*.5f*(m==M_LID?0:1)*(p.z>5.2f&&p.z<6?1.6f:.7f));
  V hl=HL(p);if(m==M_LID){c=mixv(c,hex(0xa9bfae),.42f);V w=p;V p=HL(w);V r=p-V(EX,3.62f,EZ-.05f);if(p.x<CX&&OPEN>0){F cut=-.24f+.14f*r.x*r.x;F up=mixf(cut,.60f-.46f*r.x*r.x,OPEN);if(fabsf(r.z-up)<.05f)c=hex(0x3a3026);}else{F rx=p.x<CX?r.x:p.x-(CX+1.75f);if(fabsf(p.z-(EZ-.05f)-(-.24f+.14f*rx*rx))<.04f&&n.y>-.2f)c=hex(0x1c2422);}}
  // the scraped patch, the two letters that were left, the one that was taken
  {V w=p;V p=hl;if(p.y>3&&p.z>5.8f&&p.z<7.5f&&fabsf(p.x-CX)<2.3f){F al;F l=forehead(p,al);F sc=fmaxf(fabsf(p.x-CX-1.14f)-.62f,fabsf(p.z-6.64f)-.60f)+.18f*(vnoise(V(p.x*5,p.z*5,1))-.5f);c=mixv(c,tone(hex(0xb4a68a),hex(0xe0d2b0),n2),smooth(.06f,-.05f,sc)*.85f);c=mixv(c,hex(0x1a2422),smooth(.02f,-.02f,l)*.92f);if(ALEPH>0&&al<.03f){F k=smooth(.03f,-.02f,al)*ALEPH;c=mixv(c,hex(0xffc060),k);M.e=V(2.1f,.92f,.20f)*k;}}}
  // the tear
  {F t=9;F wn=.10f*(vnoise(V(p.z*2.2f,1,p.y))-.5f);if(p.y>3.0f&&p.y<5.5f&&p.z>1.6f&&p.z<EZ-.18f&&hl.y>3)t=fabsf(hl.x-(EX-.42f+.10f*(EZ-p.z)*.5f)-wn)-.075f-.05f*sat((EZ-p.z)*.4f)-.10f*(vnoise(V(p.x*9,p.z*3,2))-.5f);else if(p.y>5.4f&&p.y<9.6f&&p.z<2.3f){F w2=.30f*(vnoise(V(p.y*1.1f,p.z*1.6f,8))-.5f);t=fabsf(p.x-18.35f-w2)-.11f-.22f*(vnoise(V(p.y*2.7f+p.z*2,p.x*5,2))-.45f);}if(t<.12f){F k=smooth(.10f,-.03f,t);if(TEAR>.5f){c=mixv(c,tone(hex(0x1f6e60),hex(0x74d6b2),.35f+.6f*vnoise(V(p.x*14,p.z*2,p.y*2))),k*.92f);M.gloss=.5f*k;M.e=M.e+c*(.05f*k);}else c=mixv(c,tone(hex(0x5f7a6e),hex(0xa8bfa9),vnoise(V(p.x*14,p.z*2,p.y*2))),k*.6f);}}
  M.a=c;if(M.gloss==0)M.gloss=.05f;return M;}
 case M_EYE:{V l=HL(p);V r=l-V(EX,3.62f,EZ-.05f);F q=hypotf(r.x,r.z+.02f);F an=atan2f(r.z,r.x);V c;
  if(q<.15f)c=V(.02f,.01f,.005f);else if(q<.52f){F f=.5f+.5f*sinf(an*15+4*vnoise(V(an*3,q*9,1)));c=tone(V(.50f,.12f,.012f),V(1.45f,.60f,.085f),.15f+.45f*f+.75f*smooth(.46f,.18f,q));F s7=fractf(an*7/6.2832f+.5f);if(fabsf(q-.37f)<.045f&&s7>.22f&&s7<.78f&&!(an>1.35f&&an<2.1f))c=V(.10f,.02f,.0f);}
  else if(q<.58f)c=V(.10f,.03f,.01f);else c=V(.46f,.27f,.115f)*(1.1f-.5f*fabsf(r.x));
  {F hx=r.x+.17f,hz=r.z-.20f;if(hypotf(hx,hz)<.07f)c=V(3,2.4f,1.5f);}
  M.a=V(.02f,.012f,.006f);M.e=c*sat(OPEN*1.4f);M.gloss=0;return M;}
 case M_PLANK:M.a=wood(0x5f4631,0xa07a54,p.x+p.y);return M; case M_BEAM:M.a=wood(0x33241a,0x6a4c33,p.x+p.y);return M; case M_BOARD:M.a=wood(0x4a3526,0x7e5e42,p.z)*(.85f+.3f*hash1((int)floorf((p.x+p.y)*5),3,3));return M;
 case M_LOG:{F r=(p.z-.2f)/.16f;V c=wood(0x4c3423,0x93694a,p.x+p.y);c=c*(.8f+.4f*hash1((int)floorf(r),1,2));if(fractf(r)<.16f||fractf(r)>.86f)c=c*.5f;M.a=c;return M;}
 case M_PLASTER:{V c=tone(hex(0x8f907e),hex(0xc9c2a2),n1*1.1f);c=mixv(c,hex(0x5f7a70),smooth(.55f,.8f,n1)*.5f);c=mixv(c,hex(0x4a4a40),smooth(.45f,.1f,p.z)*.35f);M.a=c;return M;}
 case M_STONE:{F id;F s=cells(p.x*3.4f+p.y*3.4f,p.z*4.4f+p.x*.7f,id);V c=tone(hex(0x3d4c4e),hex(0x8b9c95),.1f+.8f*id+.3f*(n2-.5f));if(s<.08f)c=c*.45f;M.a=c;M.gloss=.05f;return M;}
 case M_ROOF:case M_ROOF2:case M_SHINGLE:{F sl=(fabsf(n.y)>fabsf(n.x)?p.x:p.y);F r=(m==M_SHINGLE?p.z*8.f:p.z*8.5f);int ri=(int)floorf(r);F u=sl*6.5f+(ri&1)*.5f;int ui=(int)floorf(u);F h=hash1(ui,ri,m);V a,b;if(m==M_ROOF){a=hex(0x2b3d47);b=hex(0x6a838a);}else if(m==M_ROOF2){a=hex(0x55301f);b=hex(0x9a5a38);}else{a=hex(0x3e3028);b=hex(0x7d6650);}V c=tone(a,b,.1f+.75f*h+.3f*(n2-.5f));F mo=smooth(.52f,.7f,fbm(p*1.5f+V(5,5,5),3));c=mixv(c,hex(0x4f7a58),mo*.62f);if(fractf(r)<.2f)c=c*.52f;else if(fractf(u)<.13f)c=c*.66f;M.a=c;M.gloss=.05f;return M;}
 case M_GLASS:{M.a=V(.06f,.09f,.10f);F g=.75f+.5f*n1;V w=V(2.3f,1.15f,.34f)*g;if(!ROOM&&p.y>7.8f&&p.y<10.2f&&p.x<7.3f&&p.x>4.7f){F u=fractf((p.x+p.y)*6.f),v=fractf((p.z-.1f)*5.f);F q=hypotf(u-.5f,v-.45f);w=q<.22f?V(4,2.3f,.8f):V(1.1f,.5f,.14f);}M.e=w;M.gloss=.3f;return M;}
 case M_COLD:M.a=V(.10f,.12f,.14f);M.e=V(.62f,.86f,.98f)*(.7f+.5f*n1);M.gloss=.4f;return M;
 case M_LAMP:M.a=V(.4f,.3f,.15f);M.e=V(2.3f,1.22f,.34f);return M;
 case M_FIRE:M.a=V(.3f,.1f,.04f);M.e=tone(V(1.5f,.36f,.05f),V(3.0f,1.45f,.32f),vnoise(p*13.f));return M;
 case M_COPPER:M.a=mixv(tone(hex(0x8a4a2a),hex(0xd38a55),n2),hex(0x4fa08a),smooth(.5f,.7f,n1)*.6f);M.gloss=.7f;return M;
 case M_VERD:M.a=tone(hex(0x2c7565),hex(0x7cc8aa),.15f+n1*.7f+.3f*(n2-.5f));M.gloss=.25f;return M;
 case M_ZINC:{F u=(p.x+p.y)*3.f;V c=tone(hex(0x7a8694),hex(0xb0bac6),.2f+.6f*n1);c=mixv(c,hex(0x8a5a40),smooth(.6f,.78f,vnoise(V(u*1.4f,p.z*.8f,2)))*.35f);if(fabsf(fractf(u)-.5f)>.44f)c=c*.62f;M.a=c;M.gloss=.22f;return M;}
 case M_ZINCD:M.a=tone(hex(0x434d5b),hex(0x6b7888),n1);M.gloss=.2f;return M; case M_PLUM:M.a=tone(hex(0x4c2f5c),hex(0x7a4e8c),n1);return M; case M_IRON:M.a=tone(hex(0x2c3138),hex(0x58626c),n1);M.gloss=.35f;return M;
 case M_BRICK:{F r=p.z*9;int ri=(int)floorf(r);F u=(p.x+p.y)*5.5f+(ri&1)*.5f;V c=tone(hex(0x5e3426),hex(0xa8664a),.1f+.8f*hash1((int)floorf(u),ri,4));if(fractf(r)<.2f||fractf(u)<.13f)c=hex(0x3a332e);c=mixv(c,hex(0x1c1a1a),smooth(.5f,.8f,n1)*.3f);M.a=c;return M;}
 case M_CLAYDOME:{V c=tone(hex(0x8a6248),hex(0xc9977a),n1*1.0f);F id;F s=cells(p.x*2.4f+p.y,p.z*2.4f+p.y,id);if(s<.035f)c=c*.6f;c=mixv(c,hex(0x2a2220),smooth(.7f,.2f,len(V(p.x-10,p.y-16.85f,p.z-.95f)))*.6f);M.a=c;return M;}
 case M_DARK:M.a=V(.012f,.014f,.02f);return M; case M_PAPER:M.a=tone(hex(0xb8a988),hex(0xe6d9b8),n2);return M; case M_GOLDW:M.a=hex(0xd8a648);M.gloss=.6f;return M;
 case M_BREAD:M.a=tone(hex(0x9a5f2e),hex(0xd9a262),n2);return M; case M_CUT:M.a=hex(0xb8935f);return M;
 case M_PINE:{V c=tone(hex(0x142a26),hex(0x3b5c48),.15f+.8f*n2+.35f*n.z);c=mixv(c,hex(0x5c7f64),smooth(.55f,.95f,n.z)*.35f);M.a=c;return M;}
 case M_TRUNK:M.a=wood(0x33261d,0x6a4f3a,p.x);return M; case M_DOOR:{V c=wood(0x3f2a1c,0x7a5434,p.z);F u=fractf((p.x+p.y)*9);if(u<.14f)c=c*.5f;M.a=c;return M;}
 case M_SLAG:{V c=tone(hex(0x2b2f36),hex(0x5d6468),n1+.5f*(n2-.5f));c=mixv(c,hex(0x9a5a36),smooth(.58f,.75f,fbm(p*1.8f+V(8,8,8),3))*.7f);c=mixv(c,hex(0x3f8a76),smooth(.62f,.78f,fbm(p*1.6f+V(1,30,8),3))*.7f);M.a=c;return M;}
 case M_ORE:{V c=tone(hex(0x3f4a4c),hex(0x7d8c86),n2);F q=vnoise(p*15.f+V(4,4,4));if(q>.6f)c=hex(0xc07a42);else if(q<.3f)c=hex(0x4fae92);M.a=c;return M;}
 case M_FLOOR:{F u=p.y*3.1f;int r=(int)floorf(u);F L=1.6f;F v=(p.x+hash1(r,1,8)*L)/L;int k=(int)floorf(v);V c=tone(hex(0x5a3e29),hex(0x94694a),.15f+.6f*hash1(r,k,9)+.35f*(vnoise(V(p.x*2.2f,p.y*26,1))-.5f)+.2f*(n1-.5f));if(fractf(u)<.07f||fractf(v)<.02f)c=c*.42f;c=mixv(c,hex(0x3a2c22),smooth(.6f,.8f,n1)*.35f);M.a=c;M.gloss=.05f;return M;}
 case M_WALL:M.a=wood(0x3f2c20,0x73543a,p.z)*(.80f+.35f*hash1((int)floorf((p.x+p.y)*3.4f),3,3))*(fractf((p.x+p.y)*3.4f)<.05f?.45f:1.f);return M;
 case M_ZWALL:{V c=p.z<1.0f?tone(hex(0x5a6674),hex(0x7a8694),n1):tone(hex(0x8f9aa2),hex(0xb4bcc0),n1);if(fabsf(p.z-1.0f)<.03f)c=hex(0x5d3d6e);M.a=c;return M;}
 case M_TILEF:{int a=(int)floorf(p.x*1.5f),b=(int)floorf(p.y*1.5f);V c=((a+b)&1)?tone(hex(0x5b6873),hex(0x7b8892),n1):tone(hex(0x8e9aa1),hex(0xb3bcbf),n1);F u=fractf(p.x*1.5f),v=fractf(p.y*1.5f);if(u<.035f||v<.035f)c=c*.55f;if(p.y>4&&p.y<8)c=mixv(c,hex(0x5a4d40),.32f*smooth(1.1f,.1f,fabsf(p.x-4.8f)+.5f*(n1-.5f)));M.a=c;M.gloss=.3f;return M;}
 case M_RUG:{F u,v;if(ROOM==1){F r=hypotf(p.x-4.2f,p.y-4.35f)/1.55f;F an=atan2f(p.y-4.35f,p.x-4.2f)*8/3.14159f;V c=r>.93f?hex(0xc8a868):r>.84f?hex(0x3a2030):r>.60f?(fabsf(fractf(an)-.5f)+ (r-.60f)*1.2f<.42f?hex(0xb98a3e):hex(0x6d2630)):r>.54f?hex(0xc8a868):r>.22f?(fabsf(fractf(an*.5f)-.5f)>(r-.2f)*1.2f?hex(0x2f5c56):hex(0x6d2630)):hex(0xb98a3e);M.a=c*(.8f+.4f*n2);return M;}
  u=(p.x-5.2f)/1.75f;v=(p.y-5.3f)/1.15f;F e=fmaxf(fabsf(u),fabsf(v));V c=e>.94f?hex(0xc8a868):e>.84f?hex(0x3a2030):e>.70f?(fractf((p.x+p.y)*3)<.5f?hex(0xb98a3e):hex(0x6d2630)):(fabsf(fractf(p.x*1.4f)-.5f)+fabsf(fractf(p.y*1.4f)-.5f)<.32f?hex(0x9c5a34):hex(0x3b4b5c));M.a=c*(.8f+.4f*n2);return M;}
 case M_DRAWER:{V c=tone(hex(0x76828f),hex(0xa3aeba),n1*.8f+.3f*hash1((int)roundf((p.x-1.75f)/.72f),(int)roundf((p.z-.32f)/.44f),5));M.a=c;M.gloss=.2f;return M;}
 case M_SHEET:M.a=tone(hex(0xa89f88),hex(0xe6dcc2),n1);return M; case M_KRAFT:M.a=tone(hex(0x80613f),hex(0xb08d60),n1);return M;
 case M_QUILT:{int a=(int)floorf(p.x*4.4f),b=(int)floorf(p.y*4.4f);unsigned cs[6]={0x6d2630,0x3b5466,0x8a7446,0x2f5c56,0x9c5a34,0x5a3e5e};V c=hex(cs[(int)(hash1(a,b,3)*5.99f)]);F u=fractf(p.x*4.4f),v=fractf(p.y*4.4f);if(u<.1f||v<.1f)c=c*.6f;M.a=c*(.85f+.3f*n2);return M;}
 case M_ODD:M.a=V(.1f,.3f,.25f);M.e=V(.5f,2.6f,1.75f);return M; case M_WAX:M.a=hex(0xe8dcc0);M.e=V(.12f,.07f,.02f);return M; case M_FLAME:M.a=V(.3f,.2f,.1f);M.e=V(3.0f,1.7f,.5f);return M;
 case M_LAMPGL:{F h=hash1((int)roundf(p.x*4),(int)roundf(p.y*4),(int)roundf(p.z*1.7f));M.a=V(.4f,.3f,.15f);M.e=V(1.75f,.86f,.20f)*(.62f+.75f*h);return M;}
 case M_POSTER:{F u=(p.y-3.6f)/.36f,v=(p.z-1.45f)/.5f;u=-u;V c=hex(0xd9d2bd);if(v>.62f)c=hex(0x5d3d6e);else if(v>.42f&&fabsf(u)<.8f)c=fractf(u*4.2f)<.72f?hex(0x33263c):c;else if(v>-.35f&&v<.34f){F r=hypotf(u*.72f,v+.02f);c=r<.26f?hex(0x9d3a3c):c;if(r<.26f&&fabsf(u)<.05f+.08f*(v+.3f))c=hex(0xe8a765);}else if(v<-.45f&&v>-.9f&&fabsf(u)<.82f)c=fractf(v*9)<.45f?hex(0x5a5560):c;M.a=c;return M;}
 case M_RAIL:M.a=hex(0x8a8f94);M.gloss=.9f;return M; case M_HERO:M.a=hex(0xc05040);M.e=V(.5f,.1f,.05f);return M;}
 return M;}
static void lamp(F x,F y,F z,F r,V c){LIGHTS.push_back({V(x,y,z),c,r});}
#include "wyrdow.inc"
static void dummy(){}
#include "vision.inc"
#include "journal.inc"
int tagOf(int m,V p){if(m==Q_TURF)return 300;if(m==Q_ROAD)return 301;if(EYE&&m==M_GROUND){F r=fminf(wroad(p.x,p.y),wpath(p.x,p.y));if(p.y>18&&wmarsh(p.x,p.y)<0)return 302;return r<.02f||hypotf(p.x-11.5f,p.y-11.5f)<2.35f?301:300;}return m;}
int main(int c,char**v){ // out x0 y0 w h ss zmax vis occ [open] [aleph]
 U all=0;for(int i=0;i<G_N;i++)all|=B(i);all&=~(B(G_HEROREF)|B(G_TREE1)|B(G_TREE2)|B(G_TREE3));
 auto grp=[&](const char*s)->U{if(!strcmp(s,"all"))return all;if(!strncmp(s,"all-",4)){U r=all;char b[400];strcpy(b,s+4);for(char*t=strtok(b,",");t;t=strtok(0,","))r&=~B(atoi(t));return r;}U r=0;char b[400];strcpy(b,s);for(char*t=strtok(b,",");t;t=strtok(0,","))r|=B(atoi(t));return r;};
 VIS=grp(v[8]);OCC=grp(v[9]);OPEN=c>10?atof(v[10]):0;ALEPH=c>11?atof(v[11]):0;
TEAR=c>12?atof(v[12]):1;
 if(!strcmp(v[1],"mask")){U sol=all&~(B(G_GROUND)|B(G_RAIL)|B(G_SLEEP)|B(G_GALLERY)|B(G_HEADF)|B(G_GATE)|B(G_TREES)|B(G_POSTS)|B(G_BAR)|B(G_SIGN));for(int y=0;y<24;y++){for(int x=0;x<24;x++){int n=0,k;for(int j=0;j<5;j++)for(int i=0;i<5;i++)if(map(V(x+.1f+.2f*i,y+.1f+.2f*j,.30f),sol,k)<0||map(V(x+.1f+.2f*i,y+.1f+.2f*j,.75f),sol,k)<0)n++;printf("%c",n>8?'#':n>3?'+':'.');}printf("\n");}return 0;}
 if(getenv("ROOM")){ROOM=atoi(getenv("ROOM"));V W(1.5f,.78f,.27f),Fi(2.4f,.95f,.27f),K(.60f,.80f,.92f);
  if(ROOM==20){all=0;for(int i=0;i<W_N;i++)all|=B(i);U spr=B(W_DEAD1)|B(W_DEAD2)|B(W_BIRCH1)|B(W_BIRCH2)|B(W_BIRCH3)|B(W_PINE1)|B(W_PINE2)|B(W_KNOT0)|B(W_KNOT1);all&=~spr;VIS=grp(v[8]);OCC=grp(v[9]);wyrSetup(all);}
  if(ROOM==21||ROOM==22){int R=ROOM;ROOM=20;all=0;for(int i=0;i<W_N;i++)all|=B(i);U spr=B(W_DEAD1)|B(W_DEAD2)|B(W_BIRCH1)|B(W_BIRCH2)|B(W_BIRCH3)|B(W_PINE1)|B(W_PINE2)|B(W_KNOT0)|B(W_KNOT1)|B(W_STAR)|B(W_SEAT)|B(W_LINE);all&=~spr;VIS=OCC=all;EYE=R;VIS=grp(v[8]);OCC=grp(v[9]);wyrSetup(all);
   F E[9]={0};{char b[200];strcpy(b,getenv("CAM"));int i=0;for(char*t=strtok(b,",");t&&i<9;t=strtok(0,","))E[i++]=atof(t);}lookAt(V(E[0],E[1],E[2]),V(E[3],E[4],E[5]),E[6]);if(getenv("SUN")){F a,b,c;sscanf(getenv("SUN"),"%f,%f,%f",&a,&b,&c);MOON=norm(V(a,b,c));}
   if(getenv("PROJ")){F x,y,z;while(scanf("%f %f %f",&x,&y,&z)==3){V v=V(x,y,z)-CO;F k=dot(v,CF);printf("%.1f %.1f %.2f\n",dot(v,CR)*CFL/k,-dot(v,CU)*CFL/k,k);}return 0;}}
  if(ROOM>=31){VIS=OCC=1;SPR=ROOM==37;if(ROOM>=51)jouSetup();else visSetup();F E[9]={0};{char b[200];strcpy(b,getenv("CAM"));int i=0;for(char*t=strtok(b,",");t&&i<9;t=strtok(0,","))E[i++]=atof(t);}lookAt(V(E[0],E[1],E[2]),V(E[3],E[4],E[5]),E[6]);if(getenv("SUN")){F a,b,c;sscanf(getenv("SUN"),"%f,%f,%f",&a,&b,&c);MOON=norm(V(a,b,c));}
   if(getenv("PROJ")){F x,y,z;while(scanf("%f %f %f",&x,&y,&z)==3){V v=V(x,y,z)-CO;F k=dot(v,CF);printf("%.1f %.1f %.2f\n",dot(v,CR)*CFL/k,-dot(v,CU)*CFL/k,k);}return 0;}}
  if(ROOM==9){auto W2=[&](F u,F s){return V(12+(s+u)*.70711f,12+(s-u)*.70711f,0);};for(int i=0;i<430;i++){F u=-16.5f+33*hash1(i,1,5),s=-13+10.9f*hash1(i,2,5);if(s>-2.0f)continue;if(hypotf(u-7.0f,s+4.0f)<1.7f)continue;if(fabsf(u-6.6f)<.9f&&s>-4&&s<-1)continue;V w=W2(u,s);bool ok=true;for(auto&t:TR)if(hypotf(t.x-w.x,t.y-w.y)<.80f)ok=false;if(ok)addTree(w.x,w.y,2.5f+1.7f*hash1(i,3,5),.62f+.26f*hash1(i,4,5),i);}
   for(int i=0;i<150;i++){F u=-16+32*hash1(i,1,6),s=-2.6f+6.0f*hash1(i,2,6);if(fabsf(s)<1.25f)continue;V w=W2(u,s);F h=hash1(i,3,6);addS(w.x,w.y,h<.35f?.07f+.12f*hash1(i,4,6):.12f+.08f*hash1(i,4,6),h<.35f?0:h<.45f?1:3);}
   V f=W2(7.0f,-4.1f);lamp(f.x,f.y,.45f,4.2f,Fi*1.5f);f=W2(7.0f,-3.6f);lamp(f.x,f.y,.9f,3.0f,Fi*.8f);}
  if(ROOM==1){for(int t=0;t<3;t++)for(int i=0;i<4;i++)lamp(1.9f+1.45f*i,1.65f,1.0f+.6f*t,2.5f,W*.95f);for(int t=0;t<3;t++)for(int i=0;i<3;i++)lamp(1.65f,2.4f+1.6f*i,1.0f+.6f*t,2.4f,W*.9f);lamp(5.35f,1.55f,2.25f,1.5f,V(.2f,1.5f,1.0f));lamp(4.25f,4.25f,1.0f,3.2f,W*1.0f);lamp(6.6f,2.1f,1.35f,1.7f,W*.9f);lamp(4.0f,4.6f,2.5f,6.0f,W*.55f);}
  if(ROOM==2){lamp(2.05f,2.0f,.55f,4.2f,Fi*1.35f);lamp(2.65f,1.5f,1.7f,1.6f,W*.8f);lamp(5.55f,3.0f,1.25f,2.6f,W*1.0f);lamp(5.15f,5.3f,1.0f,3.6f,W*1.35f);lamp(6.15f,5.2f,.95f,2.4f,W*.8f);lamp(6.3f,1.4f,1.9f,1.5f,W*.6f);lamp(7.0f,1.4f,1.9f,1.5f,W*.6f);lamp(1.4f,2.9f,1.1f,1.9f,K*.55f);lamp(1.4f,7.3f,1.1f,1.9f,K*.55f);lamp(5,5,3.2f,8.0f,W*.50f);lamp(8.4f,2.2f,3.0f,2.6f,W*.6f);}
  if(ROOM==4){lamp(2.1f,2.25f,.50f,4.4f,Fi*1.30f);lamp(2.1f,1.7f,.36f,1.0f,Fi);lamp(4.70f,4.45f,.95f,3.6f,W*1.35f);lamp(1.5f,7.3f,1.3f,2.0f,K*.55f);lamp(5,5,3.2f,8.2f,W*.66f);lamp(7.0f,3.0f,2.0f,4.0f,W*.80f);}
  if(ROOM==3){lamp(4.5f,4.6f,3.2f,7.5f,K*.95f);lamp(7.2f,3.6f,1.05f,2.4f,V(.9f,1.2f,1.0f));lamp(1.5f,5.9f,1.5f,2.8f,K*1.0f);lamp(4,2.2f,2.6f,3.6f,K*.6f);lamp(7,6,2.4f,4,K*.4f);}
  render(v[1],atoi(v[2]),atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),atof(v[7]));return 0;}
 // forest along the north and west rim, a fringe on the Sleeper's head and back
 for(int i=0;i<150;i++){F x=-5+hash1(i,1,5)*18.5f,y=-5+hash1(i,2,5)*7.2f;if(x>9.8f&&y>-2.5f)continue;if(x<12.2f&&y>2.0f+.8f*sinf(x))continue;bool ok=true;for(auto&t:TR)if(hypotf(t.x-x,t.y-y)<.72f)ok=false;if(ok)addTree(x,y,2.4f+1.5f*hash1(i,3,5),.6f+.25f*hash1(i,4,5),i);}
 for(int i=0;i<60;i++){F x=-5.2f+hash1(i,1,6)*4.4f,y=1.5f+hash1(i,2,6)*8.2f;if(x>-.7f)continue;bool ok=true;for(auto&t:TR)if(hypotf(t.x-x,t.y-y)<.8f)ok=false;if(ok)addTree(x,y,2.4f+1.4f*hash1(i,3,6),.6f+.25f*hash1(i,4,6),i+300);}
 for(int i=0;i<420;i++){F x=-1+hash1(i,1,9)*26,y=2.5f+hash1(i,2,9)*22.5f;if(x>13&&y<9.6f)continue;F st=stream(x,y),r=road(x,y),l=lane(x,y);int k;U sv=VIS;(void)sv;F ob=map(V(x,y,.4f),all&~(B(G_GROUND)|B(G_RAIL)|B(G_TREES)),k);if(ob<.35f)continue;F h=hash1(i,3,9);
  if(st>.02f&&st<.22f){addS(x,y,.12f+.08f*h,h<.7f?2:0);continue;}if(l<.12f||r<.15f||st<.1f)continue;
  F dr=fbm(V(x*.45f,y*.45f,77),3);if(h<.42f){if(dr>.5f)addS(x,y,.07f+.16f*hash1(i,4,9)*hash1(i,5,9)+.04f,0);}else if(h<.47f)addS(x,y,.13f,1);else if(h<.72f&&dr<.55f)addS(x,y,.11f+.10f*hash1(i,4,9),3);}
 for(int i=0;i<60;i++){F t=hash1(i,1,10)*18+9.5f;for(F x=17;x<23.5f;x+=.05f){F s=stream(x,t);if(s>.02f&&s<.08f&&hash1(i,2,10)<.3f+.7f*((x-17)/6)){addS(x+.05f,t,.10f+.07f*hash1(i,3,10),2);break;}}}
 V W(1.55f,.80f,.27f),K(.42f,.62f,.75f),Fi(2.6f,.95f,.25f);
 // lamplight
 lamp(6,10.5f,.9f,2.6f,W*1.5f);lamp(7.5f,9,.9f,2.5f,W*1.4f);lamp(6,9,3.3f,3.4f,W*1.5f);lamp(5.0f,10.4f,1.0f,1.4f,W);
 lamp(9.6f,10.6f,.95f,2.3f,W*1.4f);lamp(8.6f,10.5f,.8f,1.8f,W);lamp(10.6f,10.5f,.8f,1.8f,W);lamp(11.6f,9,.9f,2.0f,W*1.1f);lamp(11.5f,9,2.0f,1.6f,W*.6f);lamp(9.3f,10.6f,2,1.5f,W*.6f);
 lamp(19.3f,16.5f,1.1f,2.3f,W*1.1f);lamp(20.5f,15,1.1f,2.0f,W);lamp(18.7f,16.3f,1.1f,1.5f,W);
 lamp(10,17.2f,.75f,2.8f,Fi*1.0f);lamp(10.5f,17.1f,1.1f,1.6f,W);
 lamp(5,22.7f,1,2.0f,K*.9f);lamp(6.6f,21,1,2.0f,K*.9f);lamp(3.05f,11.4f,1.0f,1.5f,K*.8f);lamp(3.9f,10.5f,1,1.3f,K*.7f);
 lamp(7.1f,22.4f,1.25f,2.5f,Fi*1.0f);lamp(7.1f,22.8f,.25f,1.4f,Fi*.8f);
 F ct[5][3]={{10,22,1},{18,17,2},{1,14,3},{1,18,4},{16,20,6}};for(auto&q:ct){bool o=((int)q[2])%2;lamp(q[0]+(o?.6f:1.4f),q[1]+2.35f,.75f,1.7f,W*.9f);lamp(q[0]+(o?1.77f:.87f),q[1]+2.25f,.8f,1.5f,W*.8f);lamp(q[0]+2.4f,q[1]+1,.8f,1.6f,W*.8f);}
 F pl[][2]={{7.35f,10.75f},{11.6f,13.2f},{16.2f,13.9f},{15.2f,18.3f},{7.1f,14.4f}};for(auto&q:pl)lamp(q[0]+.26f,q[1],1.12f,2.6f,W*1.35f);
 lamp(16.3f,4.5f,3.8f,1.9f,W*1.2f);lamp(19.75f,4.85f,3.6f,1.4f,W*.9f);lamp(17.3f,9.75f,.6f,1.6f,W*1.1f);lamp(15.1f,2.2f,7.3f,2.2f,W);
 if(OPEN>0){V e=HW(V(EX,4.9f,EZ));lamp(e.x,e.y,e.z,3.6f,V(1.9f,.90f,.22f)*OPEN);e=HW(V(EX,6.4f,3.6f));lamp(e.x,e.y,e.z,4.6f,V(1.1f,.50f,.12f)*OPEN);}
 if(ALEPH>0){V e=HW(V(CX+1.1f,4.7f,6.7f));lamp(e.x,e.y,e.z,2.2f,V(1.3f,.62f,.15f)*ALEPH);}
 if(getenv("CAM")){F E[9]={0};sscanf(getenv("CAM"),"%f,%f,%f,%f,%f,%f,%f",E,E+1,E+2,E+3,E+4,E+5,E+6);lookAt(V(E[0],E[1],E[2]),V(E[3],E[4],E[5]),E[6]);if(getenv("SUN")){F a,b,c;sscanf(getenv("SUN"),"%f,%f,%f",&a,&b,&c);MOON=norm(V(a,b,c));}}
 render(v[1],atoi(v[2]),atoi(v[3]),atoi(v[4]),atoi(v[5]),atoi(v[6]),atof(v[7]));}
