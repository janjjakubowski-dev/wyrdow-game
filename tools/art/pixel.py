"""Turns a render into pixel art: tone, contour lines, one fixed palette, light dithering."""
import numpy as np, json, sys
from PIL import Image
RAMPS = {
 'night': ['05060c','0a0d16','101622','18202e','22303c'],
 'slate': ['16232a','20333a','2c464a','3a5a5b','4c716e','628a83','7fa69a','a3c3b1','cddfc8','eef4de'],
 'moss':  ['121c17','1a2a20','243a2a','324d34','466440','627d4e','869a62'],
 'earth': ['1a1412','2a1f1a','3c2d23','52402f','6b563f','887153','a8906c'],
 'wood':  ['1c120e','2e1d15','44291b','5e3a24','7b5031','9a6a42','bb8a5a'],
 'copper':['3a1d14','5e2e1b','8a4726','b56a37','d9945a','f2c48c'],
 'gold':  ['7a3a12','b45f1c','e08a2c','f7b64e','ffdb8a','fff3cc'],
 'verd':  ['0f3a38','176054','268873','45b092','7fd6b4','c2f2da'],
 'zinc':  ['232833','343b49','4b5463','677283','8a95a4','b2bac4','dbe0e4'],
 'plum':  ['1d1428','33203f','4e2f5c','6f4680','9569a6'],
 'linen': ['4a4238','6e6250','978869','bfae88','dfd2ac','f5ecd0'],
 'madder':['2c0f16','4c1822','742531','9d3a3c','c55f50'],
 'skin':  ['5a3a2c','80543e','a87556','cb9a76','e6bf9c'],
}
PAL = np.array([[int(c[i:i+2],16) for i in (0,2,4)] for r in RAMPS.values() for c in r], float)
WRAMPS={'thatch':['3a2c18','5c4724','806637','a5874c','c6aa6a','e2cd92'],'leaf':['4a2412','7a3c16','a85a1e','cf8230','e8ab4e'],
 'olive':['1c2212','2c3318','414a22','59642e','77813e','979c55'],'violet':['231d2c','3a3246','5a5068','80748e','a9a0b4'],'blue':['3a5288','6382bc','98b4e4'],'umber':['24190f','3a2918','553d25','735536','93714a','b59062']}
_h=lambda c:[int(c[i:i+2],16) for i in (0,2,4)]
WPAL=np.array([_h(c) for k,r in {**RAMPS,**WRAMPS}.items() if k not in ('moss','earth','plum') for c in (r[2:] if k=='verd' else r)],float)
def lab(rgb):
    c = np.where(rgb/255<=.04045, rgb/255/12.92, ((rgb/255+.055)/1.055)**2.4)
    M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
    M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
    return np.cbrt(np.maximum(c@M1.T,0))@M2.T
PL = lab(PAL)
BAYER=(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])+.5)/16-.5
def load(p):
    b=open(p,'rb').read(); w,h,x0,y0=np.frombuffer(b[:16],np.int32); return np.frombuffer(b[16:],np.float32).reshape(h,w,21).copy(),int(x0),int(y0)
def shift(a,dx,dy,fill):
    r=np.full_like(a,fill); h,w=a.shape[:2]
    r[max(dy,0):h+min(dy,0),max(dx,0):w+min(dx,0)]=a[max(-dy,0):h+min(-dy,0),max(-dx,0):w+min(-dx,0)]; return r
DAY=dict(sky=(.50,.62,.68),gnd=(.18,.18,.16),moon=(1.10,1.02,.86),lamp=.40,em=.45,exp=1.0)
WDAY=dict(sky=(.37,.35,.45),gnd=(.17,.13,.11),moon=(1.20,.82,.48),lamp=.78,em=.70,exp=.98)
WNIGHT=dict(sky=(.180,.200,.290),gnd=(.06,.055,.065),moon=(.50,.55,.72),lamp=1.25,em=1.0,exp=1.12)
NIGHT=dict(sky=(.155,.235,.300),gnd=(.05,.07,.075),moon=(.50,.72,.80),lamp=1.25,em=1.0,exp=1.12)
def light(B,G):
    c=B[...,0:3]*np.array(G['sky'])+B[...,3:6]*np.array(G['gnd'])+B[...,6:9]*np.array(G['moon'])+B[...,9:12]*G['lamp']+B[...,12:15]*G['em']
    return c*G['exp']
def pixelate(B,G=NIGHT,dither=.017,outline=True,inner=.42,alpha_cut=.5,sat=1.12,edge=.34,fade=None,pal=None):
    c=np.maximum(light(B,G),0); c=c/(1+c*.30); s=np.clip(c,0,1)**(1/2.2)*255
    g=s.mean(-1,keepdims=True); s=np.clip(g+(s-g)*sat,0,255)
    a=B[...,15]>=alpha_cut; d=B[...,16]; n=B[...,17:20]
    mul=np.ones(a.shape)
    if outline:
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            na=shift(a,dx,dy,False); mul=np.where(a&~na,np.minimum(mul,edge),mul)
            nd=shift(d,dx,dy,-1e9); jump=nd-d
            mul=np.where(a&na&(jump>.34),np.minimum(mul,1-inner),mul)
        up=shift(d,0,1,-1e9); un=shift(n,0,1,0.); crest=a&(((n*un).sum(-1)<.80)&(un[...,2]>n[...,2]+.2)&(abs(up-d)<.25)); mul=np.where(crest&(mul>=1),1.14,mul)
    s=np.clip(s*mul[...,None],0,255)
    if fade is not None: s=s*fade[0][...,None]+np.array(fade[1])*(1-fade[0][...,None])
    P,PLb=(PAL,PL) if pal is None else (pal,lab(pal))
    L=lab(s); h,w=a.shape; L[...,0]+=np.tile(BAYER,(h//4+1,w//4+1))[:h,:w]*dither
    out=np.zeros((h,w,4),np.uint8); idx=np.zeros((h,w),int); f=L.reshape(-1,3); W=np.array([1.0,1.3,1.3])
    for i in range(0,len(f),60000):
        q=f[i:i+60000,None,:]-PLb[None]; idx.reshape(-1)[i:i+60000]=((q*W)**2).sum(-1).argmin(1)
    out[...,:3]=P[idx]; out[...,3]=a*255
    return out
def crop(im,x0,y0,pad=0):
    ys,xs=np.nonzero(im[...,3]); t,b,l,r=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return im[t:b,l:r],x0+l,y0+t
def save(im,path):
    I=Image.fromarray(im,'RGBA'); I.save(path,optimize=True)
def despeckle(im):
    """single stray pixels that match no neighbour take the most common neighbour colour"""
    v=(im[...,0].astype(int)<<16)|(im[...,1].astype(int)<<8)|im[...,2]; N=[shift(v,dx,dy,-1) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
    lone=np.all([x!=v for x in N],0)&(im[...,3]>0); same=(N[0]==N[1])|(N[0]==N[2]); alt=np.where((N[2]==N[3]),N[2],N[0]); t=lone&((N[2]==N[3])|(N[0]==N[1]))&(alt>=0)
    alt=np.where(N[0]==N[1],N[0],N[2]); o=im.copy(); 
    for k,sft in enumerate((16,8,0)): o[...,k]=np.where(t,(alt>>sft)&255,im[...,k])
    return o
