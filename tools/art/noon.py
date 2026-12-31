import sys; from pixel import *; from pixel import _h
NOON=dict(sky=(.60,.57,.56),gnd=(.42,.35,.22),moon=(1.42,1.30,1.02),lamp=0,em=1,exp=1.42)
_x=lambda s:[_h(c) for c in s.split()]
NPAL=np.array(_x('fffdf2 f8f0da eadfc0 d6c79e b9a67c 958260 6e5d44 4a3c2c')+_x('fff0b4 f6d88a e8bc5c d09a3c a87428 7c5220 543616')+_x('f0583c d03a2c a42826 741c20 4a1218')+_x('fbeedc f0dcc0 dcc09c bc9a76 94724e')+_x('9cb4ec 6484c8 40589c')+_x('f4f8f8 c4ccd0 8c969e 586068')+_x('8c6238 5a3a20 33211a 1c1014'),float)
COLD=set(map(tuple,_x('9cb4ec 6484c8 40589c f4f8f8 c4ccd0 8c969e 586068')))
WARM=np.array([c for c in NPAL.tolist() if tuple(int(v) for v in c) not in {tuple(k) for k in COLD}],float)
def paint(B):      # iron and cornflower colours only where there is iron or a cornflower
    a=pixelate(B,NOON,edge=.52,inner=.30,pal=WARM,dither=.02); c=pixelate(B,NOON,edge=.52,inner=.30,pal=NPAL,dither=.02)
    m=np.isin(B[...,20].astype(int),(9,10)); a[m]=c[m]; w=np.isin(B[...,20].astype(int),(5,6)); d=pixelate(B,NOON,edge=.72,inner=.30,pal=WARM,dither=.02); a[w]=d[w]; return a
if __name__=='__main__':
    B,_,_=load('out/noon.bin'); a=paint(B); print(a.shape)
    if a.shape[1]==112*8:                     # the sheet: 5 steps of the nod by 8 moments of the heat
        W,H=112,120; rng=np.random.default_rng(4); fray=rng.random((H,W)); o=np.zeros_like(a)
        for n in range(5):
            for i in range(8):
                f=a[n*H:(n+1)*H,i*W:(i+1)*W].copy(); S=i*2*np.pi/8
                for y in range(H):
                    k=np.clip((y-52)/50,0,1); dx=int(round(1.0*k*np.sin(y*.38-S)))       # air shaking over hot ground
                    f[y]=np.roll(f[y],dx,0)
                    c=np.clip((y-93)/14,0,1)                                                # the hem goes to light
                    if c>0:
                        f[y,fray[y]<c**.8*.97,3]=0; dk=f[y,:,:3].astype(int).sum(-1)<330; f[y,dk,:3]=(214,199,158)
                o[n*H:(n+1)*H,i*W:(i+1)*W]=f
        a=o; ys,xs=np.nonzero(a[...,3]); I=Image.fromarray(a,'RGBA'); from layers_util import pack; import os; os.makedirs('pack/noon',exist_ok=True); print(pack(a,'pack/noon/poludnica.png'))
    I=Image.fromarray(a,'RGBA'); J=Image.new('RGBA',I.size,(176,150,84,255)); J.alpha_composite(I); k=int(sys.argv[1]) if len(sys.argv)>1 else 1; J.resize((I.width*k,I.height*k),0).save('out/noon.png')
