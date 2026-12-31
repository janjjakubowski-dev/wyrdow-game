"""The visions, ready for the game: assets/visions/.  python3 visions.py SS [names]   (SS 0 = only compose)"""
import sys,os,json,subprocess,numpy as np
from PIL import Image
import pixel as P, view as W, vis as S
OUT='pack/visions/';os.makedirs(OUT,exist_ok=True);H,WW=W.H,W.W;h=W.h_
EXTRA=['120a08','1e120c','2e1c12','45291a','613a22','84532e','aa7440','cf9c5c','e9c88a','f8ebc4','0a0f14','121b22','1c2a32','2a3f48','3e5c64','5c8086','86aaac','b6d2d0','e2f2ee','f8fdfb','24283c','363c56','4e5674','6e789a','8a2a26','b8443a','2c4c84','4470ac','15161b','202127','2d2e34','3c3d42','4e4f52','636463','7b7b77','969590','2a2723','3b3630','4f483f','665d51','80766a','1a2026','28323a']
PALX=np.vstack([W.PALV,[h(c) for c in EXTRA]])
def pal8(im,name):
    I=Image.fromarray(im);u=np.unique(im.reshape(-1,4),axis=0)
    if len(u)<=256:
        k={tuple(c):i for i,c in enumerate(u.tolist())};v=np.array([k[tuple(c)] for c in im.reshape(-1,4).tolist()],np.uint8).reshape(im.shape[:2]);J=Image.fromarray(v,'P');J.putpalette(u[:,:3].astype(np.uint8).tobytes());J.save(OUT+name+'.png',optimize=True,transparency=bytes(u[:,3].tolist()))
    else:I.save(OUT+name+'.png',optimize=True)
Y,X=np.mgrid[0:H,0:WW].astype(float)
def dark_edges(s,cx,cy,rx,ry,col,p=1.6,lo=.0):
    r=np.hypot((X-cx)/rx,(Y-cy)/ry)+.10*(W.fbm(X/46,Y/46,7,3)-.5);k=np.clip((r-.55)/.75,0,1)**p;k=np.maximum(k*(1-lo),0)[...,None];return s*(1-k)+np.array(col,float)*k
def glow(s,x,y,r,col,k):return np.clip(s+np.array(col,float)*(k*np.exp(-((X-x)**2+(Y-y)**2)/(2*r*r)))[...,None],0,255)
def base(n,g,fog=None):
    B,_,_=P.load(f'out/v_{n}.bin');a=B[...,15]>=.5;t=np.exp(-B[...,16]/6.);s=W.tone(B,g)*W.contours(B)[...,None]
    if fog:T0,T,c=fog;f=np.where(a,1-np.exp(-(np.maximum(t-T0,0)/T)**1.2),0)[...,None];s=s*(1-f)+h(c)*f
    return s,a,B,t
def stars(s,m,n,seed,hz):
    r=np.random.default_rng(seed);k=m&(r.random((H,WW))<n*np.clip((hz-Y)/hz,0,1)**.6)
    for y,x in zip(*np.nonzero(k)):s[y,x]=[230,232,240] if r.random()<.35 else [128,134,168]
    return s
def project(n,pts):
    r,c,su,st=S.SH[n];o=subprocess.run(['./town','x','0','0','1','1','1','5','all','all'],input='\n'.join('%f %f %f'%tuple(p) for p in pts)+'\n',env={**os.environ,'ROOM':r,'CAM':c,'SUN':su,'STATE':st,'PROJ':'1'},capture_output=True,text=True).stdout
    return [[round(float(a)+WW/2,1),round(float(b)+H/2,1),round(float(c),2)] for a,b,c in (l.split() for l in o.strip().split('\n'))]
META={}
def hands():
    g=dict(sky=(.13,.12,.17),gnd=(.05,.04,.04),moon=(.34,.33,.46),lamp=1.30,em=1.0,exp=1.12);f=project('hands_a',[(-2.05,-.92,1.30)])[0]
    for n in 'ab':
        s,a,B,t=base('hands_'+n,g);s=glow(s,f[0],f[1],150,(120,66,22),.55);s=dark_edges(s,430,205,560,300,(14,8,8));pal8(W.quant(s,PALX),'hands_'+n)
    META['hands']=dict(flame=f)
def door():
    ga=dict(sky=(.20,.22,.30),gnd=(.07,.07,.08),moon=(.0,.0,.0),lamp=1.6,em=.95,exp=1.18);gb=dict(ga,moon=(.95,1.22,1.32),sky=(.17,.19,.25),lamp=1.25)
    d=project('door_a',[(.70,.0,.02),(.70,-.1,.56)])
    s,a,B,t=base('door_a',ga);s=glow(s,d[0][0],d[0][1],70,(120,170,180),.35);pal8(W.quant(dark_edges(s,430,230,520,300,(6,7,12)),PALX),'door_a')
    s,a,B,t=base('door_b',gb);s=glow(s,d[1][0],d[1][1],120,(110,150,160),.55);pal8(W.quant(dark_edges(s,480,230,560,320,(6,7,12)),PALX),'door_b')
    s,a,B,t=base('door_c',dict(ga,sky=(.15,.17,.25),lamp=1.3));pal8(W.quant(dark_edges(s,360,250,440,280,(5,6,11)),PALX),'door_c')
    s,a,B,t=base('shoes',dict(sky=(.20,.22,.28),gnd=(.06,.06,.07),moon=(.80,1.02,1.10),lamp=1.25,em=.95,exp=1.15));s=glow(s,470,90,170,(110,150,160),.42);pal8(W.quant(dark_edges(s,470,210,600,340,(6,7,12)),PALX),'shoes')
    META['door']=dict(gap=d[0],mid=d[1])
def lab():
    g=dict(sky=(.24,.25,.29),gnd=(.08,.07,.07),moon=(.50,.66,.74),lamp=1.15,em=1.0,exp=1.12);fl=project('lab_a',[(.30,-.50,.79),(-1.55,-.66,.75)]);hd=project('lab_a',[(-.02,.06,.92)])[0]
    for n in 'abc':
        s,a,B,t=base('lab_'+n,g);m=~a;hz=212;u=np.clip((hz-Y)/150,0,1);sk=W.ramp(['cfe0de','a9c4c8','7f9fae','5b7a92','425c78','33475f'],u);sky=np.where(m[...,None],sk,s)
        for k,(yy,am,c) in enumerate(((196,30,'7d97a4'),(208,20,'5c7484'))):
            top=yy-am*W.fbm(X[0]/70.,X[0]*0+k,k+3,4);z=m&(Y>=top[None]);sky[z]=h(c)
        s=sky;s=glow(s,450,150,120,(120,150,150),.30)
        for f in fl:s=glow(s,f[0],f[1],46,(150,86,30),.45)
        if n=='b':s=glow(s,hd[0]-14,hd[1]-4,22,(150,170,165),.55)
        if n=='c':s=glow(s,hd[0]-6,hd[1]+2,27,(255,255,250),1.7);s=glow(s,hd[0]-6,hd[1],120,(150,170,165),.6)
        pal8(W.quant(dark_edges(s,450,215,620,330,(16,14,16)),PALX),'lab_'+n)
    META['lab']=dict(flames=fl,head=hd)
def road():
    g=dict(sky=(.15,.18,.29),gnd=(.05,.05,.07),moon=(.36,.44,.66),lamp=1.25,em=1.0,exp=1.12);W.V['road']=dict(CAM=S.SH['road'][1]);L=project('road',[(12.05-1.15,5.2,1.0),(12.05,5.2,1.02),(12.05+1.15,5.2,1.0)])
    s,a,B,t=base('road',g,(5.5,15.,'2b3a50'));hz=205;u=np.clip((hz-Y)/hz,0,1);sk=W.ramp(['3a4e66','2a3a54','1c2740','121a2e','0a0f1e','070a14'],u**.8);s=np.where(a[...,None],s,sk);s=stars(s,~a,.0016,9,hz);s=W.grass(s,B,'road',np.random.default_rng(3),1.,.15)
    for x,y,d in L:s=glow(s,x,y+10,60,(70,110,120),.34)
    pal8(W.quant(dark_edges(s,450,230,560,310,(5,7,13)),PALX),'road');META['road']=dict(lights=L,runner=None)
    fr=[];bx=[999,999,0,0];gr=dict(sky=(.17,.20,.30),gnd=(.06,.06,.08),moon=(.30,.38,.56),lamp=1.35,em=1.0,exp=1.2)
    for i in range(8):
        B,x0,y0=P.load(f'out/run{i}.bin');q=W.quant(W.tone(B,gr)*W.contours(B,.35)[...,None],PALX,a=B[...,15]>=.5);ys,xs=np.nonzero(q[...,3]);bx=[min(bx[0],xs.min()),min(bx[1],ys.min()),max(bx[2],xs.max()+1),max(bx[3],ys.max()+1)];fr.append(q)
    bx=[int(v) for v in bx];pal8(np.concatenate([q[bx[1]:bx[3],bx[0]:bx[2]] for q in fr],1),'runner');META['road']['runner']=[bx[2]-bx[0],bx[3]-bx[1]]
    s,a,B,t=base('page',dict(sky=(.20,.23,.33),gnd=(.07,.07,.09),moon=(.48,.56,.78),lamp=1.25,em=1.0,exp=1.12));q=P.load('out/v_road.bin')[0];r=W.tone(q,g);k=9;bl=np.stack([np.array(Image.fromarray(np.clip(r[...,c],0,255).astype(np.uint8)).resize((WW//k,H//k),Image.BOX).resize((WW,H),Image.BILINEAR),float) for c in range(3)],-1)
    s=np.where(a[...,None],s,bl*.40+h('0a0f1c')*.6);rn=project('page',[(.02,-.32,.12)])[0];s=glow(s,rn[0],rn[1],70,(110,56,16),.22);pal8(W.quant(dark_edges(s,450,220,520,320,(5,7,13)),PALX),'page');META['road']['rune']=rn
def song():
    g=dict(sky=(.13,.15,.24),gnd=(.05,.05,.06),moon=(.30,.36,.56),lamp=1.35,em=1.0,exp=1.14);cam=S.SH['song_0'][1];c12=(12,12)
    A=[306,52,232,128,274,82,206,152];HH=[1.02,.93,1.0,.95,.92,1.03,.94,.84];pts=[]
    for i in range(8):
        a=np.radians(A[i]+90);R=1.95+.12*np.sin(i*2.3);at=np.array([R*np.cos(a),R*np.sin(a)*.86]);f=np.arctan2(at[0],-at[1])
        if i==7:at=np.array([.62,1.18]);f=.12
        pts.append((12+at[0]-.155*np.sin(f)*HH[i],12+at[1]+.155*np.cos(f)*HH[i],.02+.765*HH[i]))
    META['song']=dict(flames=project('song_0',pts))
    for n in (0,3,5,7,8):
        k='song_%d'%n;W.V[k]=dict(CAM=cam);s,a,B,t=base(k,g,(5.,16.,'25304a'));hz=205;u=np.clip((hz-Y)/hz,0,1);sk=W.ramp(['34405c','25304a','19213a','10162a','090d1c','060814'],u**.8)
        mw=np.clip(1-np.abs((Y-60)+(X-450)*.22+24*np.sin(X/130))/70,0,1)*W.fbm(X/40,Y/40,4,4);sk=sk+(mw*46)[...,None]*np.array([.7,.8,1.1]);s=np.where(a[...,None],s,sk);s=stars(s,~a,.0042,21,hz+60);s=W.grass(s,B,k,np.random.default_rng(5),1.,.15)
        for i,(x,y,d) in enumerate(META['song']['flames']):
            if i>=n:s=glow(s,x,y,40*4/d,(130,74,26),.34)
        pal8(W.quant(dark_edges(s,450,225,560,320,(5,6,12)),PALX),k)
if __name__=='__main__':
    ss=int(sys.argv[1]);only=sys.argv[2].split(',') if len(sys.argv)>2 else ['hands','door','lab','road','song']
    if ss:
        for n in S.SH:
            if {'shoes':'door','page':'road'}.get(n,n.split('_')[0]) in only:S.shoot(n,ss)
        if 'road' in only:
            for i in range(8):subprocess.run(['./town',f'out/run{i}.bin','-130','-150','260','330',str(ss+1),'5','all','all'],env={**os.environ,'ROOM':'37','CAM':'12,16.4,.62,12,4,.98,760','SUN':'-.3,-.8,.55','PHASE':'%.4f'%(i*6.28318/8)},check=True)
    if os.path.exists(OUT+'visions.json'):META.update(json.load(open(OUT+'visions.json')))
    for f in only:globals()[f]()
    json.dump(META,open(OUT+'visions.json','w'),separators=(',',':'));print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB')
