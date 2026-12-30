"""Packs Wyrdów's people and animals, and copies everything into the game."""
from pixel import *; from layers_util import pack
import json, numpy as np, shutil, os
D=dict(sky=(.47,.45,.52),gnd=(.24,.20,.17),moon=(1.28,1.00,.72),lamp=.6,em=.9,exp=1.06)
N=dict(sky=(.27,.30,.42),gnd=(.09,.09,.11),moon=(.70,.76,.98),lamp=1.2,em=1.0,exp=1.12)
who=[(0,'hero')]+list(zip(range(11,23),"baba zuzka ezra marta sweeper sweeperB carrier carrierB skywatcher jozef brel oldman".split()))
fr=[]
def add(path,name,W,H,foot,per,inner):
    B,_,_=load(path); a=pixelate(B,D,edge=.30,inner=inner,pal=WPAL); b=pixelate(B,N,edge=.30,inner=inner,pal=WPAL)
    for d in range(8):
        for f in range(B.shape[1]//W):
            s=(slice(d*H,(d+1)*H),slice(f*W,(f+1)*W)); A=a[s]; ys,xs=np.nonzero(A[...,3])
            if len(ys)==0: continue
            t,bt,l,r=ys.min(),ys.max()+1,xs.min(),xs.max()+1; fr.append((name,d*per+f,A[t:bt,l:r],b[s][t:bt,l:r],l-W//2,t-(H-foot)))
for k,n in who: add(f'out/p_{k}.bin',n,48,60,12,22,.30)
for k,n in enumerate(['hen0','hen1','hen2','cat','crow']): add(f'out/a_{k}.bin',n,32,32,8,8,.25)
order=sorted(range(len(fr)),key=lambda i:-fr[i][2].shape[0]); AW=1536; x=y=1; rh=0; pos={}; seen={}
for i in order:
    A=fr[i][2]; key=(A.tobytes(),A.shape,fr[i][3].tobytes())
    if key in seen: pos[i]=pos[seen[key]]; continue
    seen[key]=i; h,w=A.shape[:2]
    if x+w+1>AW: x=1; y+=rh+1; rh=0
    pos[i]=(x,y); x+=w+1; rh=max(rh,h)
AH=y+rh+1; ims=[np.zeros((AH,AW,4),np.uint8) for _ in 'ab']; P={n:[None]*176 for _,n in who}; A5={n:[None]*64 for n in('hen0','hen1','hen2','cat','crow')}
for i,(n,j,A,Bn,ox,oy) in enumerate(fr):
    px,py=pos[i]; h,w=A.shape[:2]; ims[0][py:py+h,px:px+w]=A; ims[1][py:py+h,px:px+w]=Bn; (P if n in P else A5)[n][j]=[int(v) for v in(px,py,w,h,ox,oy)]
G='../../assets/act1/'; os.makedirs(G,exist_ok=True)
for n,im in zip(('day','night'),ims): print(n,im.shape,pack(im,f'pack/folk_{n}.png'))
m=json.load(open('pack/wmeta.json')); m['people']=P; m['animals']=A5; json.dump(m,open(G+'act1.json','w'),separators=(',',':'))
for f in 'faces room_baba room_baba_items wyrdow_day wyrdow_night wyrdow_objects_day wyrdow_objects_night folk_day folk_night'.split(): shutil.copy(f'pack/{f}.png',G)
print(sum(os.path.getsize(G+f) for f in os.listdir(G))//1024,'KB')
