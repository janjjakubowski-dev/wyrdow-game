"""Renders every layer of Act 2 and packs them for the game."""
import subprocess, os, sys, json, numpy as np
from pixel import *
SS=int(sys.argv[1]) if len(sys.argv)>1 else 1
only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None
OUT='pack'; os.makedirs(OUT,exist_ok=True)
G={n:i for i,n in enumerate("GROUND SLEEP GALLERY HEADF GATE RAIL CART LAMPH LADDER STUDY KILN OFFICE CRUC BOOTH BAR C1 C2 C3 C4 C5 WOOD TREES HEROREF TREE1 TREE2 TREE3 SLAG SIGN POSTS PUMP SHED".split())}
BASE="GROUND SLEEP GALLERY HEADF GATE RAIL TREES".split()
g=lambda *n:','.join(str(G[k]) for k in n)
VIEW=np.array([1,1,.8165]); VIEW=VIEW/np.linalg.norm(VIEW)
def run(name,x,y,w,h,vis,occ='all',ss=SS,zmax=9.2,args=(),spr=False,room=0):
    env=dict(os.environ); 
    if spr: env['SPR']='1'
    if room: env['ROOM']=str(room)
    f=f'out/L_{name}.bin'
    if os.environ.get('REPACK') and name in ('base','eye0'): return load(f)       # same render, new colours
    subprocess.run(['./town',f,*map(str,(x,y,w,h,ss,zmax)),vis,occ,*map(str,args)],check=True,env=env); return load(f)
def world(B,x0,y0):
    h,w=B.shape[:2]; X=x0+np.arange(w)[None]+.5; Y=y0+np.arange(h)[:,None]+.5
    bx=(X/32+Y/16)/2; by=(Y/16-X/32)/2; t=B[...,16]-(bx*VIEW[0]+by*VIEW[1]); return bx+t*VIEW[0],by+t*VIEW[1],t*VIEW[2]
FOG={'day':(38,52,56),'night':(10,17,25)}
def fogk(B,x0,y0):
    x,y,z=world(B,x0,y0); d=np.maximum(np.maximum(-x,-y),np.maximum(x-24,y-24)); sl=np.isin(B[...,20],[1,2]); lo=np.where(sl,2.6,.9); hi=np.where(sl,8.5,4.4)
    lo=np.where(B[...,20]>=20,1.5,lo); hi=np.where(B[...,20]>=20,5.6,hi)
    t=np.clip((d-lo)/(hi-lo),0,1); return 1-t*t*(3-2*t)
def pack(im,path):
    """palette png: smaller and exact"""
    v=(im[...,0].astype(int)<<16)|(im[...,1].astype(int)<<8)|im[...,2]; a=im[...,3]>0; u=np.unique(v[a]); assert len(u)<256
    idx=np.zeros(v.shape,np.uint8); idx[a]=np.searchsorted(u,v[a])+1
    I=Image.fromarray(idx,'P'); I.putpalette([0,0,0]+[c for q in u for c in((q>>16)&255,(q>>8)&255,q&255)]); I.save(path,transparency=0,optimize=True); return os.path.getsize(path)
def want(k): return only is None or k in only
meta=json.load(open(f'{OUT}/meta.json')) if os.path.exists(f'{OUT}/meta.json') else {}
GR={'day':DAY,'night':NIGHT}
X0,Y0,W,H=-928,-200,1856,1080
if want('base'):
    B,x0,y0=run('base',X0,Y0,W,H,g(*BASE)); k=fogk(B,x0,y0)
    ex=np.minimum(np.arange(W),W-1-np.arange(W))[None]; ey=np.minimum(np.arange(H),H-1-np.arange(H))[:,None]
    k=k*np.clip(np.minimum(ex,ey)/70,0,1)                      # the picture never ends in a straight line
    bay=np.tile(BAYER,(H//4+1,W//4+1))[:H,:W]
    for n in GR:
        im=pixelate(B,GR[n],fade=(k,FOG[n])); im=despeckle(im); im[...,3]=np.where((B[...,15]>.5)&(k+bay*.16>.07),255,0); np.save(f'out/base_{n}.npy',im); print('base',n,pack(im,f'{OUT}/miedzno_{n}.png'))
    meta['base']=dict(x=X0,y=Y0,w=W,h=H)
OBJ=dict(LAMPH=(6,9),LADDER=(9.5,9),STUDY=(19,15),KILN=(10,16),OFFICE=(4.5,21),CRUC=(7.1,22.1),BOOTH=(3.05,10.5),BAR=(3.95,10.95),C1=(11,23),C2=(19,18),C3=(2,15),C4=(2,19),C5=(17,21),WOOD=(12.1,8.9),SLAG=(6.6,5.4),SIGN=(1.0,10.55),PUMP=(12.25,13.85),SHED=(5.25,15.65),CART=(20.6,10.25))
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
            im=despeckle(pixelate(B,gr)); h,w=im.shape[:2]; at[py:py+h,px:px+w]=im; out[name]=dict(ax=px,ay=py,w=w,h=h,x=x0,y=y0,s=round((cx+cy)*16,1))
        print(key,n,at.shape,pack(at,f'{OUT}/{key}_{n}.png'))
    return out
if want('objects'):
    it=[]
    for k,(cx,cy) in OBJ.items():
        sx,sy=(cx-cy)*32,(cx+cy)*16; it.append((k,(cx,cy),int(sx-210),int(sy-240),420,340,g(k,'GROUND')))
    for i,(px,py) in enumerate([(7.35,10.75),(11.6,13.2),(16.2,13.9),(15.2,18.3),(7.1,14.4)]):
        sx,sy=(px-py)*32,(px+py)*16; it.append((f'POST{i}',(px,py),int(sx-14),int(sy-75),36,82,g('POSTS','GROUND')))
    for i,hh in enumerate((3.1,2.5,3.7)): it.append((f'TREE{i+1}',(0,0),-60,-170,120,200,g(f'TREE{i+1}','GROUND')))
    def rn(name,x,y,w,h,ss,vis):
        occ=vis if name.startswith('TREE') else 'all'; return run('o',x,y,w,h,vis,occ,ss=ss,zmax=5.4,spr=True)
    meta['objects']=sprites(it,rn,'miedzno_objects',GR)
if want('eye'):
    ex,ey,ew,eh=272,12,400,470; base=np.load('out/base_night.npy')[ey-Y0:ey-Y0+eh,ex-X0:ex-X0+ew]; fr=[]
    steps=[(0,.45),(0,1),(.16,1),(.34,1),(.55,1),(.78,1),(1,1)]
    def ey_im(o,a,t,n):
        B,x0,y0=run('eye',ex,ey,ew,eh,g(*BASE),args=(o,a,t)); return despeckle(pixelate(B,GR[n],fade=(fogk(B,x0,y0),FOG[n])))
    F=[ey_im(o,a,1,'night') for o,a in steps]+[ey_im(0,.30,0,'night')]; D=ey_im(0,.30,0,'day'); bd=np.load('out/base_day.npy')[ey-Y0:ey-Y0+eh,ex-X0:ex-X0+ew]
    def diff(a,b): r=a.copy(); r[...,3]=np.where((a[...,:3]!=b[...,:3]).any(-1),255,0); return r
    F=[diff(f,base) for f in F]+[diff(D,bd)]
    for f in F: f[:4]=0; f[-4:]=0; f[:,:4]=0; f[:,-4:]=0   # the crop's own rim is not a contour
    un=np.any([f[...,3]>0 for f in F],0); ys,xs=np.nonzero(un); t,b,l,r=ys.min(),ys.max()+1,xs.min(),xs.max()+1; w,h=r-l,b-t; cols=5; rows=2; at=np.zeros((rows*(h+1),cols*(w+1),4),np.uint8)
    for i,f in enumerate(F): cx,cy=(i%cols)*(w+1),(i//cols)*(h+1); at[cy:cy+h,cx:cx+w]=f[t:b,l:r]
    print('eye',at.shape,pack(at,f'{OUT}/miedzno_eye.png')); meta['eye']=dict(x=int(ex+l),y=int(ey+t),w=int(w),h=int(h),cols=cols,step_x=int(w+1),step_y=int(h+1),n=len(F))
R1=dict(sky=(.050,.052,.060),gnd=(.02,.018,.016),moon=(.02,.022,.03),lamp=1.15,em=1.0,exp=1.15); R3=dict(sky=(.09,.105,.125),gnd=(.03,.035,.04),moon=(.05,.06,.07),lamp=1.05,em=1.0,exp=1.1)
if want('rooms'):
    for i,(nm,wn,zm,gr,fur) in {1:('lamphouse',(-216,-108,432,366),3.3,R1,{'TABLE':(1,4.7,4.3),'LECTERN':(2,6.35,2.15)}),2:('ladder',(-280,-136,560,470),4.0,R1,{'BAR':(1,4.35,3.1),'TABLE':(2,5.2,5.3),'BELL':(3,6.6,8.25)}),3:('office',(-250,-118,500,410),3.5,R3,{'COUNTER':(1,5.4,3.6),'ROPES':(2,4.9,5.2)})}.items():
        oc=','.join(['0']+[str(v[0]) for v in fur.values()]); B,x0,y0=run(f'room{i}',*wn,'0',oc,zmax=zm,room=i); im=despeckle(pixelate(B,gr)); print(nm,pack(im,f'{OUT}/room_{nm}.png'))
        it=[(k,(v[1],v[2]),wn[0],wn[1],wn[2],wn[3],str(v[0])) for k,v in fur.items()]
        sp=sprites(it,lambda name,x,y,w,h,ss,vis:run('f',x,y,w,h,vis,oc,ss=ss,zmax=zm,room=i),f'room_{nm}_items',{'x':gr}); os.replace(f'{OUT}/room_{nm}_items_x.png',f'{OUT}/room_{nm}_items.png'); meta['room_'+nm]=dict(x=wn[0],y=wn[1],w=wn[2],h=wn[3],items=sp)
json.dump(meta,open(f'{OUT}/meta.json','w'),indent=0)
