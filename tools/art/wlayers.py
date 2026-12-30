"""Renders every layer of Act 2 and packs them for the game."""
import subprocess, os, sys, json, numpy as np
from pixel import *
SS=int(sys.argv[1]) if len(sys.argv)>1 else 1
only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None
OUT='pack'; os.makedirs(OUT,exist_ok=True)
G={n:i for i,n in enumerate("GROUND TREES HERB WEAV HEAL SMITH INN BABA IDOL BRA BRB SHRINE WELL SIGN SHED TABLE WORK STOOL SEAT HAY CART FENX FENY DEAD1 DEAD2 BIRCH1 BIRCH2 BIRCH3 PINE1 PINE2 KNOT0 KNOT1 BENCH STAR HIVE LINE ANVIL BOWL".split())}
BASE="GROUND TREES".split()
g=lambda *n:','.join(str(G[k]) for k in n)
VIEW=np.array([1,1,.8165]); VIEW=VIEW/np.linalg.norm(VIEW)
def run(name,x,y,w,h,vis,occ='all',ss=SS,zmax=9.2,args=(),spr=False,room=20):
    env=dict(os.environ); 
    if spr: env['SPR']='1'
    if room: env['ROOM']=str(room)
    f=f'out/W_{name}.bin'
    if os.environ.get('REPACK') and name in ('base','eye0'): return load(f)       # same render, new colours
    subprocess.run(['./town',f,*map(str,(x,y,w,h,ss,zmax)),vis,occ,*map(str,args)],check=True,env=env); return load(f)
def world(B,x0,y0):
    h,w=B.shape[:2]; X=x0+np.arange(w)[None]+.5; Y=y0+np.arange(h)[:,None]+.5
    bx=(X/32+Y/16)/2; by=(Y/16-X/32)/2; t=B[...,16]-(bx*VIEW[0]+by*VIEW[1]); return bx+t*VIEW[0],by+t*VIEW[1],t*VIEW[2]
FOG={'day':(58,42,46),'night':(15,16,29)}
def fogk(B,x0,y0):
    x,y,z=world(B,x0,y0); d=np.maximum(np.maximum(-x,-y),np.maximum(x-24,y-24)); sl=np.isin(B[...,20],[35,41,203,204,205]); lo=np.where(sl,1.3,.9); hi=np.where(sl,5.2,4.4)
    t=np.clip((d-lo)/(hi-lo),0,1); return 1-t*t*(3-2*t)
def pack(im,path):
    """palette png: smaller and exact"""
    v=(im[...,0].astype(int)<<16)|(im[...,1].astype(int)<<8)|im[...,2]; a=im[...,3]>0; u=np.unique(v[a]); assert len(u)<256
    idx=np.zeros(v.shape,np.uint8); idx[a]=np.searchsorted(u,v[a])+1
    I=Image.fromarray(idx,'P'); I.putpalette([0,0,0]+[c for q in u for c in((q>>16)&255,(q>>8)&255,q&255)]); I.save(path,transparency=0,optimize=True); return os.path.getsize(path)
def want(k): return only is None or k in only
meta=json.load(open(f'{OUT}/wmeta.json')) if os.path.exists(f'{OUT}/wmeta.json') else {}
GR={'day':WDAY,'night':WNIGHT}
def sprites(items,runner,key,grades):
    S=[]
    for name,(cx,cy),x,y,w,h,args in items:
        B,x0,y0=runner(name,x,y,w,h,1,args); ys,xs=np.nonzero(B[...,15]>0); l,r,t,b=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+3
        if SS>1: B,x0,y0=runner(name,x+int(l),y+int(t),int(r-l),int(b-t),SS,args)
        else: B=B[max(t,0):b,max(l,0):r]; x0,y0=x+max(int(l),0),y+max(int(t),0)
        S.append((name,B,x0,y0,cx,cy))
    S.sort(key=lambda s:-s[1].shape[0]); AW=1024; x=y=1; rowh=0; pos=[]
    for s in S:
        h,w=s[1].shape[:2]
        if x+w+1>AW: x=1;y+=rowh+1;rowh=0
        pos.append((x,y)); x+=w+1; rowh=max(rowh,h)
    AH=y+rowh+1; out={}
    for n,gr in grades.items():
        at=np.zeros((AH,AW,4),np.uint8)
        for (name,B,x0,y0,cx,cy),(px,py) in zip(S,pos):
            im=despeckle(pixelate(B,gr,pal=WPAL)); h,w=im.shape[:2]; at[py:py+h,px:px+w]=im; out[name]=dict(ax=px,ay=py,w=w,h=h,x=x0,y=y0,s=round((cx+cy)*16,1))
        print(key,n,at.shape,pack(at,f'{OUT}/{key}_{n}.png'))
    return out

X0,Y0,W,H=-928,-200,1856,1080
if want('base'):
    B,x0,y0=run('base',X0,Y0,W,H,g(*BASE),'all-'+g('SHRINE','SIGN','HAY','FENX','FENY'),zmax=5.4); k=fogk(B,x0,y0)
    ex=np.minimum(np.arange(W),W-1-np.arange(W))[None]; ey=np.minimum(np.arange(H),H-1-np.arange(H))[:,None]
    k=k*np.clip(np.minimum(ex,ey)/70,0,1)
    bay=np.tile(BAYER,(H//4+1,W//4+1))[:H,:W]
    for n in GR:
        im=pixelate(B,GR[n],fade=(k,FOG[n]),pal=WPAL); im=despeckle(im); im[...,3]=np.where((B[...,15]>.5)&(k+bay*.16>.07),255,0); print('base',n,pack(im,f'{OUT}/wyrdow_{n}.png'))
    meta['base']=dict(x=X0,y=Y0,w=W,h=H)
FIX=dict(HERB=(6.5,6,12.3),WEAV=(17,6.5,23.3),HEAL=(5,16,21.1),SMITH=(17.5,16,33.3),INN=(7,10,17.1),BABA=(17,10,27.1),IDOL=(11.5,11.5,23),BRA=(12.55,10.45,23),BRB=(10.45,12.55,23),WELL=(13.45,16.45,29.9),SHED=(6.1,12.75,18.6),TABLE=(6.95,13.62,20.6),WORK=(8.22,7.36,15.55),STOOL=(7.3,7.5,14.75),SEAT=(12.75,11.65,24.36),CART=(14.2,7.5,21.7),BENCH=(18.3,10.35,28.6),STAR=(14.2,18.3,32.45),HIVE=(1.5,17.55,19.05),LINE=(7.7,18.7,26.4),ANVIL=(18.85,17.5,36.3),BOWL=(7,11.32,18.3))
REL=dict(SHRINE=(2,12),SIGN=(1,11.5),HAY=(8.6,20.3),FENX=(4,7),FENY=(4,7),DEAD1=(0,0),DEAD2=(0,0),BIRCH1=(0,0),BIRCH2=(0,0),BIRCH3=(0,0),PINE1=(0,0),PINE2=(0,0),KNOT0=(0,0),KNOT1=(0,0))
if want('objects'):
    it=[]
    for k,(cx,cy,s) in FIX.items():
        sx,sy=(cx-cy)*32,(cx+cy)*16; big=k in('HERB','WEAV','HEAL','SMITH','INN','BABA','IDOL'); it.append((k,(s,0),int(sx-(200 if big else 80)),int(sy-(230 if big else 120)),400 if big else 160,320 if big else 170,g(k,'GROUND')))
    for k,(cx,cy) in REL.items():
        sx,sy=(cx-cy)*32,(cx+cy)*16; it.append((k,(cx,cy),int(sx-80),int(sy-190),160,230,g(k,'GROUND')))
    def rn(name,x,y,w,h,ss,vis):
        occ='all' if name in FIX else vis; return run('o',x,y,w,h,vis,occ,ss=ss,zmax=5.4,spr=True)
    O=sprites(it,rn,'wyrdow_objects',GR)
    for k,(cx,cy) in REL.items():      # drawn in many places: measured from where they stand
        O[k]['x']-=round((cx-cy)*32); O[k]['y']-=round((cx+cy)*16); O[k]['s']=0
    meta['objects']=O
if want('room'):
    R=dict(sky=(.060,.056,.060),gnd=(.024,.020,.017),moon=(.024,.024,.030),lamp=1.15,em=1.0,exp=1.15); wn=(-280,-112,560,446); fur={'TABLE':(1,5,4.5),'BED':(2,7.75,6.95),'WHEEL':(3,2.7,6.6)}; oc='0,1,2,3'
    B,x0,y0=run('room4',*wn,'0',oc,zmax=3.6,room=4); im=despeckle(pixelate(B,R,pal=WPAL)); print('baba',pack(im,f'{OUT}/room_baba.png'))
    it=[(k,(v[1],v[2]),*wn,str(v[0])) for k,v in fur.items()]
    sp=sprites(it,lambda name,x,y,w,h,ss,vis:run('f4',x,y,w,h,vis,oc,ss=ss,zmax=3.6,room=4),'room_baba_items',{'x':R}); os.replace(f'{OUT}/room_baba_items_x.png',f'{OUT}/room_baba_items.png'); meta['room_baba']=dict(x=wn[0],y=wn[1],w=wn[2],h=wn[3],items=sp)
json.dump(meta,open(f'{OUT}/wmeta.json','w'),indent=0)
