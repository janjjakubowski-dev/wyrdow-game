from pixel import *; from layers_util import pack
import json, numpy as np
D=dict(sky=(.60,.70,.76),gnd=(.25,.25,.22),moon=(1.10,1.02,.88),lamp=.5,em=.8,exp=1.10)
N=dict(sky=(.27,.37,.45),gnd=(.09,.11,.12),moon=(.72,.96,1.04),lamp=1.2,em=1.0,exp=1.12)
W,H=48,60; names="hero srulik golda cyla hana mendel vosk pin miner woman miner2".split(); fr=[]
for k,nm in enumerate(names):
    B,_,_=load(f'out/p_{k}.bin'); a=pixelate(B,D,edge=.30,inner=.30); b=pixelate(B,N,edge=.30,inner=.30)
    for d in range(8):
        for f in range(B.shape[1]//W):
            s=(slice(d*H,(d+1)*H),slice(f*W,(f+1)*W)); A=a[s]; ys,xs=np.nonzero(A[...,3]); t,bt,l,r=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            fr.append((k,d,f,A[t:bt,l:r],b[s][t:bt,l:r],l-W//2,t-(H-12)))
order=sorted(range(len(fr)),key=lambda i:-fr[i][3].shape[0]); AW=1536; x=y=1; rh=0; pos={}; seen={}
for i in order:
    A=fr[i][3]; key=(fr[i][3].tobytes(),A.shape,fr[i][4].tobytes())
    if key in seen: pos[i]=pos[seen[key]]; continue
    seen[key]=i; h,w=A.shape[:2]
    if x+w+1>AW: x=1; y+=rh+1; rh=0
    pos[i]=(x,y); x+=w+1; rh=max(rh,h)
AH=y+rh+1; ims=[np.zeros((AH,AW,4),np.uint8) for _ in 'ab']; meta={n:[None]*(8*22) for n in names}
for i,(k,d,f,A,Bn,ox,oy) in enumerate(fr):
    px,py=pos[i]; h,w=A.shape[:2]; ims[0][py:py+h,px:px+w]=A; ims[1][py:py+h,px:px+w]=Bn; meta[names[k]][d*22+f]=[int(v) for v in (px,py,w,h,ox,oy)]
for n,im in zip(('day','night'),ims): print(n,im.shape,pack(im,f'pack/people_{n}.png'))
json.dump(meta,open('pack/people.json','w'),separators=(',',':'))
