"""Eye-level pictures: the title and the first sight of the village.
   python3 view.py menu|field SS [grade only]   ->  out/NAME_*.png , pack/"""
import subprocess,os,sys,json,numpy as np
from PIL import Image
import pixel as P
W,H=900,420
h_=lambda c:np.array([int(c[i:i+2],16) for i in (0,2,4)],float)
SKYR=['07060f','0c0a1a','131028','1c1638','291d49','3a2658','502f64','6d3c6a','8e4a66','b05f5a','cf7f4e','e6a552','f4cb7a','fbe6ae']
SKYB=['070a14','0b101f','111a2e','19263f','243452','344463','4b5570','686577','8a7373','ac8068','cb9560','e4b066','f3cf8c','fae8bd']
PALV=np.vstack([P.WPAL,[h_(c) for c in SKYR],[h_(c) for c in SKYB]])
V={'menu':dict(ROOM='21',CAM='11.5,21.9,1.75,11.5,11.5,1.28,575',SUN='-.35,.75,.62',FIG='10.06,17.52,.36,-1'),
   'field':dict(ROOM='22',CAM='-9.5,11.35,1.55,11.5,11.45,1.18,620',SUN='.8,-.3,.35')}
SKIP={'menu':[12,13,17],'field':[13,17]}      # W_WELL, W_SIGN, W_STOOL would stand in the way
G={'menu':dict(sky=(.170,.165,.300),gnd=(.06,.05,.07),moon=(.62,.60,.86),lamp=1.42,em=1.05,exp=1.22),
   'field':dict(sky=(.230,.245,.390),gnd=(.09,.07,.09),moon=(1.35,.74,.40),lamp=1.25,em=1.0,exp=1.12)}
FOG={'menu':(34.,h_('3a2a58')),'field':(38.,h_('6a5a74'))}
WINDS=6;FIGG=dict(sky=(.185,.175,.270),gnd=(.07,.06,.07),moon=(.74,.70,.80),lamp=1.85,em=1.05,exp=1.24)
def shoot(n,ss):
    v=dict(V[n]);fig=v.pop('FIG',None);env={**os.environ,**v};a=[str(-W//2),str(-H//2),str(W),str(H),str(ss)]
    sk='all-'+','.join(str(i) for i in SKIP[n])
    subprocess.run(['./town',f'out/{n}.bin',*a,'5',sk,sk],env=env,check=True)
    if fig:figure(n,ss)
def figure(n,ss):
        v=dict(V[n]);fig=v.pop('FIG');env={**os.environ,**v}
        for i in range(WINDS): subprocess.run(['./traveller',f'out/{n}_fig{i}.bin','-280','-10','200','230',str(ss+1)],env={**env,'TRAV':fig+',%.3f'%(i*6.28318/WINDS)},check=True)
def project(n,pts):
    v=dict(V[n]);v.pop('FIG',None);r=subprocess.run(['./town','x','0','0','1','1','1','5','all','all'],input='\n'.join('%f %f %f'%tuple(p) for p in pts)+'\n',env={**os.environ,**v,'PROJ':'1'},capture_output=True,text=True).stdout
    return [(float(a)+W/2,float(b)+H/2,float(c)) for a,b,c in (l.split() for l in r.strip().split('\n'))]
def tone(B,g):
    c=np.maximum(P.light(B,g),0);c=c/(1+c*.30);s=np.clip(c,0,1)**(1/2.2)*255;m=s.mean(-1,keepdims=True);return np.clip(m+(s-m)*1.12,0,255)
def contours(B,edge=.40,inner=.40):
    a=B[...,15]>=.5;d=np.where(a,B[...,16],-1e9);n=B[...,17:20];mul=np.ones(a.shape);t=B[...,20]
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        na=P.shift(a,dx,dy,True);mul=np.where(a&~na,np.minimum(mul,edge),mul);j=P.shift(d,dx,dy,-1e9)-d
        mul=np.where(a&na&(j>.42)&~((t>=300)&(t<303)&(j<1.6)),np.minimum(mul,1-inner),mul)
    up=P.shift(d,0,1,-1e9);un=P.shift(n,0,1,0.);cr=a&(((n*un).sum(-1)<.80)&(un[...,2]>n[...,2]+.2)&(abs(up-d)<.3));return np.where(cr&(mul>=1),1.16,mul)
def quant(s,pal=PALV,dither=.017,a=None):
    L=P.lab(np.clip(s,0,255));h,w=s.shape[:2];L[...,0]+=np.tile(P.BAYER,(h//4+1,w//4+1))[:h,:w]*dither;PL=P.lab(pal);f=L.reshape(-1,3);idx=np.zeros(len(f),int);k=np.array([1,1.3,1.3])
    for i in range(0,len(f),50000):idx[i:i+50000]=(((f[i:i+50000,None]-PL[None])*k)**2).sum(-1).argmin(1)
    o=np.zeros((h,w,4),np.uint8);o[...,:3]=pal[idx].reshape(h,w,3);o[...,3]=255 if a is None else a*255;return o
def ramp(cols,t):
    c=np.array([h_(x) for x in cols]);x=np.clip(t,0,1)*(len(c)-1);i=np.minimum(x.astype(int),len(c)-2);f=(x-i)[...,None];return c[i]*(1-f)+c[i+1]*f
def noise(x,y,s=0):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);fx=x-X;fy=y-Y;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
    hh=lambda a,b:(np.abs(np.sin((a*127.1+b*311.7+s*74.7))*43758.5453)%1)
    return (hh(X,Y)*(1-fx)+hh(X+1,Y)*fx)*(1-fy)+(hh(X,Y+1)*(1-fx)+hh(X+1,Y+1)*fx)*fy
def fbm(x,y,s=0,o=4): return sum(noise(x*2**i,y*2**i,s+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
def sky(n,hz):
    y,x=np.mgrid[0:H,0:W].astype(float);u=np.clip((hz-y)/hz,0,1);rng=np.random.default_rng(5)
    if n=='menu':
        t=.62*(1-u)**1.75+.10*np.exp(-((x-450)/210)**2)*(1-u)+.02;s=ramp(SKYR,t)
        mx,my,mr=450,150,64;r=np.hypot(x-mx,y-my);gl=np.exp(-np.maximum(r-mr,0)/40);s=s+gl[...,None]*np.array([92,62,40])*.62
        cl=fbm(x/170,y/13,3);k=np.clip((cl-.57)*4.4,0,1)*np.clip((y-84)/60,0,1)*np.clip((hz-y)/40+.3,0,1);s=s*(1-.36*k[...,None])+k[...,None]*(np.array([74,40,74])*.42+gl[...,None]*np.array([170,104,60])*.50)
        stars=(rng.random((H,W))<.0021*(u**.7))&(r>mr+26)&(k<.3)
        for yy,xx in zip(*np.nonzero(stars)):
            q=rng.random();s[yy,xx]=[250,238,214] if q<.35 else [164,150,190]
            if q<.07 and 1<yy<H-2 and 1<xx<W-2:
                for a,b in((0,1),(0,-1),(1,0),(-1,0)):s[yy+a,xx+b]=[150,132,170]
        disc=r<mr;mm=.70+.30*np.clip(1-(r/mr)**3,0,1)*1.0;cr=fbm(x/19+3,y/17+9,8);crat=np.clip((cr-.52)*6,0,1)*.20
        s[disc]=(np.array([240,230,204])*(mm*(1-crat))[...,None])[disc]
        band=(np.abs((y-my-30+3*np.sin(x/31))-0)<2.6)|(np.abs((y-my-41+2*np.sin(x/22+2)))<1.6);s[disc&band]=s[disc&band]*.78
    else:
        t=.05+.80*np.exp(-u*hz/70.)*(.55+.45*np.exp(-((x-470)/330)**2))+.26*np.exp(-u*hz/190.);s=ramp(SKYB,t)
        cl=fbm(x/150+4,y/15,13);k=np.clip((cl-.54)*4.5,0,1)*np.clip((y-70)/60,0,1);w=np.exp(-(hz-y)/70)*np.exp(-((x-470)/300)**2);s=s*(1-.40*k[...,None])+k[...,None]*(np.array([48,52,84])*.40*(1-w[...,None])+w[...,None]*np.array([236,140,84])*.52)
        stars=(rng.random((H,W))<.0016*np.clip((u-.35)*1.6,0,1))&(k<.3)
        for yy,xx in zip(*np.nonzero(stars)):s[yy,xx]=[220,226,240] if rng.random()<.35 else [120,132,164]
    return s
def forest(s,hz,far,near,a0,base,seed):
    """a distant line of trees, darker than the sky behind it"""
    x=np.arange(W);rng=np.random.default_rng(seed);top=base-a0*(.55+.6*fbm(x/70.,x*0+seed,seed,3));y=np.arange(H)[:,None]
    X=0
    while X<W:
        w=rng.uniform(near*.6,near);hgt=rng.uniform(.5,1.)*a0
        for i in range(int(X-w),int(X+w)+1):
            if 0<=i<W:
                q=1-abs(i-X)/w;top[i]=min(top[i],base-a0*.5-hgt*q+2.2*np.sin(i*2.1)*(1-q))
        X+=w*rng.uniform(.55,1.25)
    m=(y>=top[None])&(y<hz+6);s[m]=far;return s
def grass(s,B,n,rng,dens=1.,hgt=.17,near=1.0,col=((.62,.70,.60),(1.55,1.50,1.10))):
    tag=np.round(B[...,20]).astype(int);t=np.exp(-B[...,16]/6.);f=float(V[n]['CAM'].split(',')[6]);ok=(tag==300)&(B[...,15]>.5)&(t>near)
    p=np.clip(.0030*t**1.55,0,.30)*dens;cl=np.zeros((H,W));yy,xx=np.mgrid[0:H,0:W];cl=fbm(xx*t/90.,t*3.1,21,3);p=p*np.clip((cl-.30)*3.2,.12,1.7)
    edge=np.zeros((H,W),bool)
    for dx in(-3,-2,-1,1,2,3):edge|=P.shift(tag,dx,0,300)==301
    p=np.where(edge,p*2.1,p);ys,xs=np.nonzero(ok&(rng.random((H,W))<p));o=np.argsort(-t[ys,xs]);src=s.copy()
    for y0,x0 in zip(ys[o],xs[o]):
        d=t[y0,x0];hh=max(2,hgt*f/d*rng.uniform(.55,1.25));lean=rng.normal(0,.30)*hh;w0=max(1.,.012*f/d);c=src[y0,x0];k=rng.uniform(.85,1.2);dry=rng.random()<.20
        for i in range(int(hh)+1):
            q=i/hh;y=int(y0-i);xc=x0+lean*q*q;ww=w0*(1-q*.85)
            if y<0:break
            a=int(np.floor(xc-ww/2+.5));b=max(a+1,int(np.floor(xc+ww/2+.5)))
            mul=np.array(col[0])*(1-q)+np.array(col[1])*q
            if dry:mul=mul*np.array([1.30,1.08,.80])
            for x in range(a,b):
                if 0<=x<W:s[y,x]=np.minimum(c*mul*k+q*3,255)*(1.12 if x==a and b-a>1 else 1)
    return s
def compose(n):
    B,_,_=P.load(f'out/{n}.bin');a=B[...,15]>=.5;t=np.exp(-B[...,16]/6.);s=tone(B,G[n])
    hz=[y for _,y,_ in project(n,[(11.5,-60,0)] if n=='menu' else [(70,11.5,0)])][0];T,fc=FOG[n];mul=contours(B);s=s*mul[...,None]
    fg=np.where(a,1-np.exp(-(np.maximum(t-6,0)/T)**1.3),0)[...,None];s=s*(1-fg)+fc*fg
    S=sky(n,hz)
    if n=='menu':S=forest(S,hz,h_('2c1f49'),13,30,hz+2,3);S=forest(S,hz,h_('1b1432'),17,40,hz+5,9)
    else:S=forest(S,hz,h_('5e5672'),11,20,hz+2,4);S=forest(S,hz,h_('3c4060'),15,29,hz+5,6)
    rng=np.random.default_rng(11);fig=None
    if 'FIG' in V[n] and os.path.exists(f'out/{n}_fig0.bin'):
        fig=[]
        for i in range(WINDS):
            Q,x0,y0=P.load(f'out/{n}_fig{i}.bin');fa=np.zeros((H,W),bool);fs=np.zeros((H,W,3));yy=slice(y0+H//2,min(H,y0+H//2+Q.shape[0]));xx=slice(x0+W//2,x0+W//2+Q.shape[1]);Q=Q[:yy.stop-yy.start]
            fa[yy,xx]=Q[...,15]>=.5;fs[yy,xx]=tone(Q,FIGG)*contours(Q,.30,.36)[...,None];fig.append((fs,fa))
        # where he stands: the dark under his feet, and the long shadow the two fires throw behind him
        ys,xs=np.nonzero(fig[0][1]);fy,fx=ys.max(),xs[ys>ys.max()-14].mean();Y,X=np.mgrid[0:H,0:W].astype(float)
        u=(Y-fy+5)/60.;w=15+16*u;cx=fx-26*u;sh=np.clip(1-np.abs(X-cx)/w,0,1)*np.clip(u*6+.6,0,1)*np.clip(1.25-u,0,1);el=np.clip(1.25-np.hypot((X-fx)/34,(Y-fy+4)/9),0,1)
        s0=s.copy();s=s*(1-.50*np.clip(sh*1.6,0,1)-.35*np.clip(el*1.5,0,1)*(1-np.clip(sh*1.6,0,1)))[...,None]
        s=grass(s,B,n,rng)
        # blades in front of his boots
        r2=np.random.default_rng(77);front=np.zeros((H,W,3));fm=np.zeros((H,W),bool)
        for k in range(76):
            x=fx+r2.normal(0,30);yb=fy+r2.uniform(-5,9);hh=r2.uniform(7,21);ln=r2.normal(0,.30)*hh;yb=min(yb,H+6);c=s0[min(H-1,int(yb)-1),int(np.clip(x,0,W-1))]*(.62 if abs(x-fx)<20 else .85);dry=r2.random()<.22;b=r2.uniform(.8,1.25)
            for i in range(int(hh)+1):
                qh=i/hh;yy_=int(yb-i);xc=x+ln*qh*qh;wd=2 if qh<.45 else 1
                m=np.array([.62,.70,.60])*(1-qh)+np.array([1.55,1.50,1.10])*qh
                if dry:m=m*np.array([1.30,1.08,.80])
                for xi in range(int(xc),int(xc)+wd):
                    if 0<=yy_<H and 0<=xi<W:front[yy_,xi]=np.clip(c*m*b+qh*8,0,235);fm[yy_,xi]=True
        fig=[(np.where(fm[...,None],front,f),g|fm) for f,g in fig]
    else:s=grass(s,B,n,rng)
    return s,a|(B[...,15]>.5),S,fig,B,hz
if __name__=='__main__':
    n,ss=sys.argv[1],int(sys.argv[2])
    if ss:shoot(n,ss)
    s,a,S,fig,B,hz=compose(n);print('horizon',hz);ga=np.any(s!=0,axis=-1)&(a|(np.arange(H)[:,None]>0));full=np.where(a[...,None],s,S)
    if fig:full=np.where(fig[0][1][...,None],fig[0][0],full)
    Image.fromarray(quant(full)).save(f'out/{n}_t.png')
