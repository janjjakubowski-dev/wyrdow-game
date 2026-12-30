import subprocess,sys; from pixel import *
SS=sys.argv[1]; ids=[int(a) for a in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(11,23))
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(2) as ex: list(ex.map(lambda k: subprocess.run(['./people','out/p',SS,str(k)],check=True,env={'OMP_NUM_THREADS':'1'}),ids))
D=dict(sky=(.50,.48,.55),gnd=(.24,.20,.17),moon=(1.28,1.00,.72),lamp=.6,em=.9,exp=1.08)
W,H=48,60; rows=[]
for k in range(11,23):
    try: B,_,_=load(f'out/p_{k}.bin')
    except Exception: continue
    a=pixelate(B,D,edge=.30,inner=.30,pal=WPAL); c=[]
    for d,f in [(1,0),(1,4),(3,4),(5,4),(7,4),(1,10),(1,11),(3,10),(1,14),(1,15),(3,14),(1,18),(1,19),(3,0),(5,0)]: c.append(a[d*H:(d+1)*H,f*W:(f+1)*W])
    rows.append(np.concatenate(c,1))
im=np.concatenate(rows,0); I=Image.fromarray(im,'RGBA'); J=Image.new('RGBA',I.size,(92,84,64,255)); J.alpha_composite(I); J.resize((I.width*2,I.height*2),0).save('out/wpeople.png'); print(I.size)
