"""The traveller's journal: pictures drawn in ink and wash on the page itself, each with one colour."""
import numpy as np, pixel as P, view as V
from PIL import Image
W,H=316,176;K=W/236.
h=lambda c:np.array([int(c[i:i+2],16) for i in (0,2,4)],float)
TONES=[h(c) for c in ('f4ecd8','e8dabb','d2bd93','b09568','83674a','573d2b')];INK=h('2a1a10');PEN=h('6b4c33')
ACC=dict(warm=['8a3c12','c2641c','ea962e','fbc860','fff0b8'],cold=['3c6470','5f94a0','96c4c8','cfe8e4','f6ffff'],blue=['22365e','3a5a92','5c82be','8fb0dc','c4d8ee'],red=['5e1a18','96281f','c4402e','dc6a4a','f0a07c'],green=['1e5a4c','2f8a70','5fbf98','a4e2c0','e4fbe8'],gold=['7a5218','b07c28','d8a840','f0cc74','fdeeb4'])
DAY=dict(sky=(.55,.55,.55),gnd=(.22,.22,.22),moon=(1.0,1.0,1.0),lamp=.9,em=.6,exp=1.0)
def vig(seed,fade,win=None):
    y,x=np.mgrid[0:H,0:W].astype(float);k,r0,am=fade;wx,wy,ww,wh=win or (W/2,H/2,W/2,H/2);r=((np.abs(x-wx+.5)/ww)**k+(np.abs(y-wy+.5)/wh)**k)**(1/k);w=V.fbm(x/17./K+seed*3.7,y/17./K+seed,seed,3)-.5;w2=V.noise(x/2.6+seed,y/2.6,seed+5)-.5;return r,r+am*w*1.6+.06*w2
def bay(): return np.tile(P.BAYER,(H//4+1,W//4+1))[:H,:W]
def lum(B,g): return V.tone(B,g)@np.array([.30,.55,.15])/255
def ink(B,g=DAY,lo=4,hi=97,gam=1.0,acc=None,accm=None,em=.36,ez=1.,fade=(3.0,.96,.20),win=None,seed=1,hatch=1.,edge=(.42,.62),bg=1.0,bias=0.,ghost=None,halo=.30,tags=None,pre=None):
    """acc: colour for what shines; accm: {material: colour}; keep: mask never faded"""
    a=B[...,15]>=.5;d=np.where(a,B[...,16],-1e9);n=B[...,17:20];m=np.round(B[...,20]).astype(int);c=lum(B,g)
    v=c[a];p0,p1=np.percentile(v,lo),np.percentile(v,hi);L=np.clip((c-p0)/max(p1-p0,1e-3),0,1.15)**gam+bias;L=np.where(a,L,bg)
    ek=np.where(a,B[...,12:15].sum(-1),0)
    for tg,(mu,ad) in (tags or {}).items(): L=np.where(m==tg,L*mu+ad,L)
    if halo:
        from scipy.ndimage import gaussian_filter as gf
        hh=np.clip(ek,0,2.5)*(ek>em);L=L+halo*np.clip(gf(hh,7*K)*3.2,0,1)*(ek<=em)
    if pre is not None: L=pre(L,a,m)
    y,x=np.mgrid[0:H,0:W].astype(float);b=bay();q=L+b*.13;T=np.array(TONES);lev=np.zeros((H,W),int)
    for i,t in enumerate((.86,.66,.47,.30,.15)):lev[q<t]=i+1
    # pen strokes that follow the form
    ex=n[...,0]*.71-n[...,1]*.71;ph=y+x*.55+ex*6;l1=np.floor(ph)%3==0;ph2=y-x*.8-ex*5;l2=np.floor(ph2)%4==0
    lev=np.where((L<.56*hatch)&l1,np.minimum(lev+1,5),lev);lev=np.where((L<.33*hatch)&l2,np.minimum(lev+1,5),lev)
    e=np.zeros((H,W),bool);s=np.zeros((H,W),bool);lim=np.minimum(edge[0],1e9)
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        na=P.shift(a,dx,dy,False);nd=P.shift(d,dx,dy,-1e9);nm=P.shift(m,dx,dy,-1);nn=P.shift(n,dx,dy,0.)
        op=P.shift(d,-dx,-dy,-1e9);slope=np.where(op>-1e8,np.clip(d-op,0,9),0);jump=nd-d;grd=(m>=300)&(m<303)
        e|=(a&~na)|(a&na&(jump>np.where(grd,.5,edge[0]*.16))&(jump>2.4*slope+.02)&~((nm==m)&((n*nn).sum(-1)>.985)&(jump<1.2)&(slope>.02)));s|=a&na&((nm!=m)&(d<=nd)&((m<300)|(m>302))&((nm<300)|(nm>302))|((n*nn).sum(-1)<edge[1])&(d<=nd))
    e[0]=e[-1]=e[:,0]=e[:,-1]=False;out=T[lev].copy();out[s]=np.where((L>.30)[...,None],PEN,INK)[s];out[e]=INK
    # what shines keeps its colour
    mask=np.zeros((H,W),bool)
    def tint(mk,name,lv=None):
        r=np.array([h(k) for k in ACC[name]]);z=np.clip((L if lv is None else lv)+b*.16,0,1);out[mk]=r[np.clip((z*5).astype(int),0,4)][mk]
    if acc:
        k=B[...,12:15].sum(-1);mk=a&(k>em);z=np.clip(k/np.percentile(k[mk],92)*ez,0,1) if mk.any() else k;tint(mk,acc,.30+.70*z);mask|=mk
    for mt,name in (accm or {}).items():
        mk=a&(m==mt)&~e;tint(mk,name);mask|=mk
    if ghost is not None:
        out=np.where((ghost&~(e|s))[...,None],np.minimum(out*1.0+22,T[0]),out)
    # the drawing stops where the pen got tired
    r0=fade[1];r,R=vig(seed,fade,win)
    al=(R<r0-.10)|((R<r0+.02)&(lev>=1)&(l1|e))|((R<r0-.03)&(lev>=2));al&=(r<.995)
    al&=~((lev==0)&~e&~s&~mask);im=np.zeros((H,W,4),np.uint8);im[...,:3]=out;im[...,3]=al*255;return im
def page(im):
    o=np.zeros((H,W,3),float);o[:]=TONES[0];k=im[...,3:]>0;return np.where(k,im[...,:3],o).astype(np.uint8)
