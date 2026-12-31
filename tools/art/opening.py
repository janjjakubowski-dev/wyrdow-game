"""The title picture and the opening scene, ready for the game: assets/opening/.
   python3 opening.py SS   (SS 0 = only compose again)"""
import sys,subprocess,json,os,numpy as np
from PIL import Image,ImageDraw
import pixel as P, view as W
OUT=sys.argv[2] if len(sys.argv)>2 else 'pack/opening/';os.makedirs(OUT,exist_ok=True)
SS=int(sys.argv[1]);WW,HH=W.W,W.H;run=lambda *a:subprocess.run([str(x) for x in a],check=True)
WAKE=(0,-1.15,.66,0,3,.33,560);HZ0=214
if SS:
    W.shoot('menu',SS);W.shoot('field',SS)
    run('./wake','out/wake.bin',1,-450,-HZ0,900,HH,min(SS,2),*WAKE)
    run('./wake','out/hands.bin',3,-370,-215,740,420,SS,0,5.2,.12,0,0,.12,1160)
    for i in range(4): run('./wake',f'out/beet{i}.bin',2,-64,-42,128,66,SS,-.10,-2.6,.62,.03,0,.06,560,i*1.5708)
def png(im,name): Image.fromarray(im).save(OUT+name,optimize=True)
def pal8(im,name):
    """fewer than 256 colours: a much smaller file, not one pixel different"""
    I=Image.fromarray(im);u=np.unique(im.reshape(-1,4),axis=0)
    if len(u)<=256:
        k={tuple(c):i for i,c in enumerate(u.tolist())};v=np.array([k[tuple(c)] for c in im.reshape(-1,4).tolist()],np.uint8).reshape(im.shape[:2]);J=Image.fromarray(v,'P');J.putpalette(u[:,:3].astype(np.uint8).tobytes());J.save(OUT+name,optimize=True,transparency=bytes(u[:,3].tolist()))
    else:I.save(OUT+name,optimize=True)
h=W.h_
# ── title ────────────────────────────────────────────────────────────
s,a,S,fig,B,hz=W.compose('menu');full=np.where(a[...,None],s,S);sk=W.quant(S,dither=.040);im=W.quant(full);im[~a]=sk[~a]
fm=np.any([g for _,g in fig],0);ys,xs=np.nonzero(fm);bx=[int(xs.min())-1,int(ys.min())-1,int(xs.max())+2,min(HH,int(ys.max())+2)];sheet=[]
for q,g in fig:                                    # the same piece of the picture, with the wind in his hair and coat
    z=im.copy();qq=W.quant(q);z[g]=qq[g];sheet.append(z[bx[1]:bx[3],bx[0]:bx[2]])
im[bx[1]:bx[3],bx[0]:bx[2]]=sheet[0];pal8(np.concatenate(sheet,1),'traveller.png');pal8(im,'title.png');Image.fromarray(im).save('out/menu_t.png')
# ── first sight: land without its sky ────────────────────────────────
s,a,S,_,B,hzf=W.compose('field');g=np.broadcast_to(np.arange(HH)[:,None]>=hzf-1,a.shape)
fo=W.forest(np.full((HH,WW,3),-1.),hzf,h('5e5672'),11,20,hzf+2,4);fo=W.forest(fo,hzf,h('3c4060'),15,29,hzf+5,6);fm=fo[...,0]>=0
land=np.where(a[...,None],s,np.where(fm[...,None],fo,S));al=a|fm|g;pal8(W.quant(land,a=al),'land.png');S=W.sky('field',hzf);yy=np.arange(HH)[:,None];q=np.clip((yy-hzf)/70.,0,1)[...,None]
k=np.clip((yy-hzf+1)/16.,0,1)[...,None];S=np.where((yy>=hzf-1)[...,None],S[int(hzf)-2][None]*(1-k)**1.5+(h('5e5672')*(1-q)+h('343a52')*q)*(1-(1-k)**1.5),S)   # below the horizon only haze: seen for a moment while standing up
dawn=W.quant(S,dither=.040);pal8(dawn,'dawn.png')
v=dawn.copy();L=W.quant(land);v[al]=L[al];Image.fromarray(v).save('out/field_t.png')
# ── lying on the ground ──────────────────────────────────────────────
GW=dict(sky=(.27,.30,.47),gnd=(.12,.10,.13),moon=(1.55,.86,.46),lamp=1.,em=1.,exp=1.12)
B,_,_=P.load('out/wake.bin');a=B[...,15]>=.5;t=np.exp(-B[...,16]/6.);s=W.tone(B,GW)*W.contours(B,.5,.34)[...,None];fg=np.where(a,1-np.exp(-np.maximum(t-4.2,0)/9.),0)[...,None];s=s*(1-fg)+h('2e3440')*fg
class Layer:
    def __init__(s):s.im=Image.new('RGBA',(WW,HH));s.d=ImageDraw.Draw(s.im)
    def blade(s,x,y,H,lean,w,lo,hi,rim,seed=False,bend=2.1,sway=0):
        n=max(7,int(H/9));p=[]
        for i in range(n+1):
            q=i/n;p.append((x+lean*q**bend+sway*q*q,y-H*(q-.13*abs(lean)/H*q**3),w*(1-q)**.62*(.72+.55*min(q*3,1)*(1-q))))
        for i in range(n):
            (x0,y0,w0),(x1,y1,w1)=p[i],p[i+1];q=i/n;c=lo*(1-q)+hi*q;k=lambda c:tuple(int(max(0,min(255,v))) for v in c)+(255,)
            if w0<1.5:s.d.line([(x0,y0),(x1,y1)],fill=k(c*.55+rim*.45*q+c*.45*(1-q)));continue
            s.d.polygon([(x0-w0/2,y0),(x0,y0),(x1,y1),(x1-w1/2,y1)],fill=k(c*.74));s.d.polygon([(x0,y0),(x0+w0/2,y0),(x1+w1/2,y1),(x1,y1)],fill=k(c*1.12));s.d.line([(x0+w0/2,y0),(x1+w1/2,y1)],fill=k(c*(1-q*.8)+rim*q*.8))
        if seed:
            for i in range(9):
                q=1-i*.034;xx=x+lean*q**bend+sway*q*q;yy=y-H*(q-.13*abs(lean)/H*q**3);r=1.1+1.3*np.sin(min(1,(i+1)/5)*2.2)
                for z in(-1,1):s.d.ellipse([xx+z*r*.9-r*.7,yy-r,xx+z*r*.9+r*.7,yy+r*.9],fill=tuple(int(v) for v in (hi*.7+rim*.3*(1 if z>0 else .3)))+(255,))
        return p[-1][:2]
rng=np.random.default_rng(23);DX=470
warm=lambda x:np.exp(-((x-DX)/250)**2)
tips=[]
def field_of(L,n,y0,y1,H0,H1,w0,w1,lo,hi,rim,gap=0,seedp=.12,store=False,sway=0,rs=1):
    r=np.random.default_rng(rs);xs=np.sort(r.uniform(-20,WW+20,n)) if False else r.uniform(-20,WW+20,n);ys=np.sort(r.uniform(y0,y1,n))
    for x,y in zip(xs,ys):
        H=r.uniform(H0,H1)*(.75+.5*W.noise(np.array(x/90.),np.array(rs*1.),rs));q=(y-y0)/max(1,y1-y0);sd=r.random()<seedp;ln=r.normal(0,.22)*H;wd=r.uniform(w0,w1);k=r.uniform(.85,1.18);ph=np.sin(x/60.+sway*2.1)*H*.030 if sway else 0
        if gap and abs(x-WW/2)<gap*r.uniform(.6,1.15):continue
        b=warm(x);e=L.blade(x,y,H*(1.12 if sd else 1),ln,wd*(.45 if sd else 1),lo*k,hi*k*(1+.25*b),rim*(.45+.65*b),sd,sway=ph)
        if store and r.random()<.10:tips.append(e)
# far blades and the lights of the village, out of focus
back=Layer();ref=np.random.default_rng(4)
for x,y,R,c in ((300,176,7,'e8a552'),(352,184,5,'cf7f4e'),(438,171,9,'f4cb7a'),(470,186,6,'e8a552'),(561,180,7,'e6a552'),(604,187,5,'cf7f4e'),(238,188,4,'b05f5a')):
    back.d.ellipse([x-R,y-R,x+R,y+R],fill=tuple(int(v) for v in h(c)*.62+h('686577')*.38)+(255,));back.d.ellipse([x-R*.55,y-R*.6,x+R*.45,y+R*.4],fill=tuple(int(v) for v in h(c)*.9+20)+(255,))
bokeh=back.im.copy();back=Layer()
field_of(back,330,HZ0-1,HZ0+12,30,84,2,4,h('26303c'),h('4c5a58'),h('d8a45c'),rs=3);field_of(back,190,HZ0+8,HZ0+34,44,116,3,5.5,h('1f2a2a'),h('56683e'),h('f0c06a'),rs=5)
mid=Layer();field_of(mid,70,HZ0+30,HZ0+52,60,135,4,7,h('1a2420'),h('5f7038'),h('f3cf8c'),gap=70,rs=8)
def rgba(L):return np.array(L.im).astype(float)
G=np.zeros((HH,WW,4));G[...,:3]=s;G[...,3]=a*255.
def over(D,L):m=L[...,3:]>127;return np.where(m,L,D)
base=G.copy();base=over(base,rgba(back));base=over(base,rgba(mid))
pal8(W.quant(base[...,:3],a=base[...,3]>127),'earth.png');bk=np.array(bokeh).astype(float);pal8(W.quant(bk[...,:3],a=bk[...,3]>127),'lights.png')
fr=[]
for i,sw in enumerate((-1,.15,1.2)):
    n=Layer();tips_=tips;field_of(n,46,HH-4,HH+40,120,300,7,13,h('0b1014'),h('26332a'),h('8a7a4a'),gap=250,seedp=.10,rs=31,sway=sw,store=i==1);field_of(n,26,HH+2,HH+30,30,86,5,9,h('0b1014'),h('26332a'),h('6a6a44'),rs=37,sway=sw)
    q=rgba(n);pal8(W.quant(q[...,:3],a=q[...,3]>127),f'blades{i}.png');fr.append(q)
v=dawn.copy();
for q in(bk,base,fr[1]):m=q[...,3]>127;z=W.quant(q[...,:3]);v[m]=z[m]
Image.fromarray(v).save('out/wake_t.png')
# ── the beetle, four steps ───────────────────────────────────────────
bs=[];
for i in range(4):
    B,_,_=P.load(f'out/beet{i}.bin');q=W.quant(W.tone(B,dict(GW,exp=1.5))*W.contours(B,.35)[...,None],a=B[...,15]>=.45,pal=P.WPAL);bs.append(q)
ys,xs=np.nonzero(sum(b[...,3].astype(int) for b in bs));t0,b0,l0,r0=ys.min(),ys.max()+1,xs.min(),xs.max()+1;bs=[b[t0:b0,l0:r0] for b in bs];pal8(np.concatenate(bs,1),'beetle.png');bw,bh=r0-l0,b0-t0
# ── two hands, the rune from asleep to bright ────────────────────────
B,_,_=P.load('out/hands.bin');a=B[...,15]>=.5;fr=[];c=W.contours(B,.30)[...,None]
for k in (.10,.45,.75,1.0,1.25):
    q=W.tone(B,dict(sky=(.33,.34,.46),gnd=(.13,.11,.12),moon=(.62,.55,.60),lamp=1.15*k,em=.30+.80*k,exp=1.12))*c;fr.append(W.quant(q,a=a))
for i in (0,4):pal8(fr[i],f'hands{i}.png')      # the game fades between asleep and bright
Image.fromarray(fr[3]).save('out/hands_t.png')
# ── where the living things go ───────────────────────────────────────
pr=lambda n,p:[[round(x,1),round(y,1),round(d,2)] for x,y,d in W.project(n,p)]
def hand():
    fx,fy,a,b=[float(q) for q in W.V['menu']['FIG'].split(',')];l=(a*a+b*b)**.5;a/=l;b/=l;h_=(.124,.066,.458)
    return (fx+(h_[1]*a-h_[0]*b)*1.07,fy+(h_[0]*a+h_[1]*b)*1.07,h_[2]*1.07)
CH=[(5.73,5.7,3.24),(16.70,5.8,3.34),(16.38,9.66,3.22),(18.13,15.62,3.64)]
bw,bh=int(bw),int(bh);meta=dict(w=WW,h=HH,title=dict(eyes=pr('menu',[(11.405,11.6,2.63),(11.595,11.6,2.63)]),flames=pr('menu',[(10.45,12.55,.80),(12.55,10.45,.80)]),smoke=pr('menu',CH[:3]),windows=pr('menu',[(7.25,7,.9),(16.55,10.95,.76),(17.4,7.95,.8)]),idol=pr('menu',[(11.5,11.5,1.6)])[0],traveller=bx,rune=pr('menu',[hand()])[0]),
 land=dict(smoke=pr('field',CH),windows=pr('field',[(5.0,6,.86),(4,16,.8),(16,10.15,.84)]),flames=pr('field',[(10.45,12.55,.80),(12.55,10.45,.80)]),idol=pr('field',[(11.5,11.5,1.6)])[0]),
 earth=dict(beetle=[bw,bh],tips=[[round(float(x)),round(float(y))] for x,y in tips if 30<y<HH-20][:14]),hands=dict(w=740,h=420,rune=None))
json.dump(meta,open(OUT+'opening.json','w'),separators=(',',':'));print(json.dumps(meta)[:900]);print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB')
