from pixel import *; from layers_util import pack
import numpy as np
from scipy import ndimage as nd
hexc=lambda h:np.array([(h>>16)&255,(h>>8)&255,h&255],float)
PAPER,PAPER2,PLIGHT,INK=hexc(0xd8c8a0),hexc(0xc4b288),hexc(0xeadfbd),hexc(0x241408)
# cloth, hat, accent, hair, beard/linen tint : two tones each, light and shade
COL=[dict(cloth=(0x4a4058,0x30283c),hat=(0x3c3448,0x282030),acc=(0x5a4a6a,0x3a3048),hair=(0x9a9488,0x6e685c),beard=(0xefe8d6,0xcfc6ae)),
 dict(cloth=(0x7c6046,0x563f2c),hat=(0xc8922e,0x96661c),acc=(0xd8ac50,0xa87c2c),hair=(0x7c5838,0x543820),beard=(0,0)),
 dict(cloth=(0x7c5236,0x543420),hat=(0xa03440,0x6c1e2a),acc=(0xc05a54,0x8a3238),hair=(0x5a3422,0x3a2014),beard=(0,0)),
 dict(cloth=(0xb06a34,0x7e4620),hat=(0xe6dcc0,0xbfb28e),acc=(0x9a5a30,0x6a3a1e),hair=(0xa0622e,0x6e3e1a),beard=(0,0)),
 dict(cloth=(0x56708a,0x384c62),hat=(0,0),acc=(0xa83c34,0x742420),hair=(0x5a3a1e,0x382210),beard=(0,0)),
 dict(cloth=(0x8792a0,0x5e6876),hat=(0x8792a0,0x5e6876),acc=(0x6e4488,0x4a2c60),hair=(0x5a5058,0x3a3238),beard=(0,0)),
 dict(cloth=(0x98a2b0,0x6c7684),hat=(0,0),acc=(0x6e4488,0x4a2c60),hair=(0x8a6844,0x5e4428),beard=(0,0)),
 dict(cloth=(0x96303e,0x661e2c),hat=(0x57447a,0x392c54),acc=(0xb8a274,0x86744c),hair=(0xc8c0b0,0x968e80),beard=(0,0)),
 dict(cloth=(0x5e74a2,0x3e5078),hat=(0,0),acc=(0x8a9cc4,0x5e7098),hair=(0x4a2e18,0x2e1a0c),beard=(0,0)),
 dict(cloth=(0x8a6034,0x5e3f20),hat=(0x6e563c,0x4a3826),acc=(0,0),hair=(0xd0ccb8,0xa09c88),beard=(0xefe9da,0xd0c9b4)),
 dict(cloth=(0x74382a,0x4e2218),hat=(0xd8702c,0xa04a1a),acc=(0xc8502a,0x8e3018),hair=(0xa89884,0x786a58),beard=(0,0)),
 dict(cloth=(0x3a3248,0x241e30),hat=(0x9a90b8,0x6a6088),acc=(0x8a86a4,0x5e5a78),hair=(0xb8b0c8,0x8a82a0),beard=(0,0)),
 dict(cloth=(0x6a624e,0x48422f),hat=(0x48463a,0x2e2c24),acc=(0x3a5074,0x26364e),hair=(0xe8e2d0,0xb8b09a),beard=(0xf0eadb,0xcfc8b2)),
 dict(cloth=(0x6e7276,0x4a4e52),hat=(0x62666a,0x424548),acc=(0x868a8e,0x5c6064),hair=(0x5a5458,0x3a3638),beard=(0,0))]
K="SKIN HAIR CLOTH HAT LINEN EYE DARK METAL BEARD ACC LIP".split()
def engrave(B,C,soft=1.0):
    h,w=B.shape[:2]; a=B[...,15]>.5; m=B[...,20]; d=B[...,16]; n=B[...,17:20]
    L=B[...,6]*.92+B[...,0]*.30; L=np.where(a,np.clip(L,0,1.2)**.75,1); alb=np.where(m==K.index('EYE'),1,1)
    y,x=np.mgrid[0:h,0:w].astype(float); out=np.zeros((h,w,3)); 
    # paper with a rain stain
    st=np.exp(-(((x-74)/20)**2+((y-20)/14)**2))+.7*np.exp(-(((x-18)/13)**2+((y-84)/18)**2)); out[:]=PAPER; bay=np.tile(BAYER,(h//4+1,w//4+1))[:h,:w]; out[(st+bay*.5)>.62]=PAPER2
    ex=n[...,0]*.7071-n[...,1]*.7071; ph=y+x*.5+ex*5.0; per=3.0; line=np.floor(ph)%per; ph2=y-x*.75-ex*4; line2=np.floor(ph2)%3
    dark=np.where(np.isin(m,[0,4,10]),(1-np.clip(L,0,1))*soft,1-np.clip(L,0,1))
    for i,k in enumerate(K):
        s=a&(m==i)
        if not s.any(): continue
        if k in('SKIN','EYE','LINEN','METAL','LIP'):
            base=np.where((L>.80)[...,None],PLIGHT,PAPER); 
            if k=='LINEN': base=np.where((L>.62)[...,None],hexc(0xf3ead0),hexc(0xd6caa6))
            if k=='METAL': base=np.where((L>.6)[...,None],hexc(0xd9a648),hexc(0x9a6a2c))
            if k=='LIP': base=np.where((L>.55)[...,None],hexc(0xdcb494),hexc(0xc2906e))
            if k=='SKIN': ck=(L>.35)&(L<.80); base=np.where((ck&((x+y)%2==0)&(L<.62))[...,None],hexc(0xcfa582),base)
            out[s]=base[s]
        elif k=='DARK': out[s]=hexc(0x30261f); 
        else:
            c=C[k.lower()]; hi,lo=hexc(c[0]),hexc(c[1]); out[s]=np.where((L+bay*.22>.60)[...,None],hi,lo)[s]
        t1,t2,t3=(.99,.99,.99) if k=='LIP' else (.50,.68,.88) if k in('SKIN','LINEN') else (.60,.78,.92)
        if k in('EYE','METAL'): t1=t2=.95;t3=.99
        ink=(dark>t1)&(line==0)|(dark>t2)&(line2==0)|(dark>t3)
        if k in('HAIR','BEARD'): ink=(dark>.42)&(line==0)|(dark>.70)&(line!=2)
        out[s&ink]=INK
        hl=(L>1.0)&(line==0)&(k in('CLOTH','HAT','HAIR','ACC')); out[s&hl]=np.clip(out[s&hl]*1.25,0,255)
    e=np.zeros((h,w),bool)
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        na=shift(a,dx,dy,False); nd_=shift(d,dx,dy,-1e9); nm=shift(m,dx,dy,-1.); nn=shift(n,dx,dy,0.)
        e|=(a&~na)|(a&na&(nd_-d>.055))|(a&na&(nm!=m)&(d<=nd_)&~((np.isin(m,[0,10]))&(np.isin(nm,[0,10]))))|(a&na&((n*nn).sum(-1)<.42)&(d<nd_))
    out[e]=INK
    sil=nd.binary_dilation(a,iterations=1)&~a; out[sil]=INK
    ey=a&(m==K.index('EYE')); av=B[...,0]; 
    out[ey&(B[...,0]/np.maximum(B[...,0].max(),1e-6)<.17)]=INK
    return out
def frame(art):
    H,W=art.shape[:2]; F=np.zeros((H+16,W+16,4)); F[...,:3]=hexc(0x1a0e08); F[...,3]=255; h,w=F.shape[:2]
    y,x=np.mgrid[0:h,0:w]; g=np.minimum(np.minimum(x,y),np.minimum(w-1-x,h-1-y)); wood=[0x120904,0x4a2e1a,0x5e3c22,0x3a2212,0x26150b,0x6a4a24,0x8a6a3a,0x140a05]
    for i,c in enumerate(wood): F[g==i,:3]=hexc(c)
    gr=(np.sin(x*.9+np.sin(y*.13)*2)+np.sin(y*.8+np.sin(x*.11)*2)); F[((g==1)|(g==2))&(gr>.9),:3]=hexc(0x3a2414)
    F[8:-8,8:-8,:3]=art
    for cx,cy in((4,4),(w-5,4),(4,h-5),(w-5,h-5)):
        q=np.abs(x-cx)+np.abs(y-cy); F[q<=5,:3]=hexc(0x120904); F[q<=4,:3]=hexc(0xc8922a); F[q<=2,:3]=hexc(0xf0c866); F[q==0,:3]=hexc(0x7a4a1a)
    for t in range(16,w-16,12):
        for yy in(3,h-4): 
            q=np.abs(x-t)+np.abs(y-yy); F[q<=1,:3]=hexc(0x9a7238)
            q=np.abs(y-t)+np.abs(x-yy); F[(q<=1)&(y<h-8),:3]=hexc(0x9a7238)
    return F.astype(np.uint8)
import sys
def sheet(ids,soft,path):
    P=[]
    for k,sf in zip(ids,soft):
        B,_,_=load(f'out/f_{k}.bin'); A=engrave(B,COL[k],sf)
        if k==11:   # the Ibbur looks out through half-closed eyes, lit from inside
            ey=(B[...,15]>.5)&(B[...,20]==K.index('EYE')); A[ey]=hexc(0xffc860); A[ey&(B[...,0]/max(B[...,0].max(),1e-6)<.3)]=hexc(0xfff0c0)
        P.append(frame(A))
    at=np.concatenate(P,1); print(at.shape,pack(at,path)); return P
A=sheet(range(7),[1,.80,.86,.80,.74,.9,.84],'pack/portraits.png'); C=sheet(range(7,14),[.95,.72,.95,.84,.70,1,.88],'pack/faces.png')
Image.fromarray(np.concatenate([np.concatenate(A,1),np.concatenate(C,1)],0)).resize((116*7*2,120*2*2),0).save('out/portraits.png')
