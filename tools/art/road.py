import sys,subprocess,os; from pixel import *; from layers_util import pack
SS=sys.argv[1]; subprocess.run(['./town','out/road.bin','-680','20','1360','460',SS,'4.6','0','0'],check=True,env=dict(os.environ,ROOM='9'))
B,x0,y0=load('out/road.bin'); h,w=B.shape[:2]
VIEW=np.array([1,1,.8165]); VIEW=VIEW/np.linalg.norm(VIEW); X=x0+np.arange(w)[None]+.5; Y=y0+np.arange(h)[:,None]+.5
bx=(X/32+Y/16)/2; by=(Y/16-X/32)/2; t=B[...,16]-(bx*VIEW[0]+by*VIEW[1]); wx,wy=bx+t*VIEW[0],by+t*VIEW[1]; s=((wx-12)+(wy-12))*.70711
f=np.clip((-s-3.0)/8.5,0,1); k=1-f**.8*.93; near=np.clip((s-1.6)/2.4,0,1); fire=np.clip(B[...,9:12].sum(-1)*1.2+B[...,12:15].sum(-1),0,1); k=np.maximum(k,np.minimum(fire,.95)); k*=1-.75*near
D=dict(DAY); D['exp']=.95; N=dict(NIGHT)
for n,G,F in(('day',D,(44,58,62)),('night',N,(10,17,25))):
    F2=np.array(F,float); im=pixelate(B,G,fade=(k,F2)); im=despeckle(im); im[B[...,15]<.5]=[*F,255]; im[...,3]=255; print(n,pack(im,f'pack/road_{n}.png'))
    Image.fromarray(im).save(f'out/road_{n}.png')
