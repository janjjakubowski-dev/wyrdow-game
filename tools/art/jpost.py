"""Things put on the drawings by hand: writing, letters, smoke, wheat."""
from ink import *
ACCW=[h(c) for c in ACC['warm']];ACCB=[h(c) for c in ACC['blue']];ACCC=[h(c) for c in ACC['cold']]
F35={'A':'25755','B':'65656','C':'34443','D':'65556','E':'74647','F':'74644','G':'34553','H':'55755','I':'72227','J':'11152','K':'55655','L':'44447','M':'57755','N':'65555','O':'25552','P':'65644','Q':'25563','R':'65655','S':'34216','T':'72222','U':'55557','V':'55552','W':'55775','X':'55255','Y':'55222','Z':'71247',' ':'00000','-':'00700','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71122','8':'75757','9':'75716','0':'75557','.':'00002'}
def put(im,x,y,c,al=255):
    x,y=int(round(x)),int(round(y))
    if 0<=x<W and 0<=y<H:im[y,x,:3]=c;im[y,x,3]=al
def text(im,x,y,s,c,k=1,gap=1):
    for ch in s:
        for j,row in enumerate(F35[ch]):
            for i in range(3):
                if (int(row)>>(2-i))&1:
                    for a in range(k):
                        for b in range(k):put(im,x+i*k+a,y+j*k+b,c)
        x+=3*k+gap
def brush(im,pts,w,col,seed=0,dry=.0):
    """a stroke of the pen: pts control points, w widths along it"""
    pts=np.array(pts,float);n=240;t=np.linspace(0,1,n);k=len(pts)-1
    from math import comb
    P_=sum(comb(k,i)*(t**i*(1-t)**(k-i))[:,None]*pts[i] for i in range(k+1));wd=np.interp(t,np.linspace(0,1,len(w)),w)
    y,x=np.mgrid[0:H,0:W].astype(float);nz=V.fbm(x/5+seed,y/5,seed,2)-.5;m=np.zeros((H,W),bool);dk=np.zeros((H,W))
    for (px,py),ww in zip(P_,wd):
        q=np.hypot(x-px,y-py)-ww*.5+nz*1.6*K;m|=q<0;dk=np.maximum(dk,np.clip(-q/3,0,1))
    if dry:m&=~((V.noise(x/2.2,y/9,seed+9)>1-dry)&(dk<.8))
    im[m,:3]=np.where((dk[m]>.34)[:,None],col[0],col[1]);im[m,3]=255
def aleph(im,cur,cx=48*K,cy=66*K,s=62*K):
    q=lambda a:[(cx+u*s,cy+v*s) for u,v in a]
    S=[(q([(.47,-.52),(.44,-.30),(.30,-.16),(.10,-.02)]),[13*K,11*K,7*K,2*K]),(q([(-.50,-.50),(-.30,-.36),(.24,.26),(.50,.52)]),[7*K,13*K,12*K,8*K]),(q([(-.47,.54),(-.46,.32),(-.30,.16),(-.10,.02)]),[13*K,11*K,7*K,2*K])]
    for i,(p,w) in enumerate(S):
        if i<cur:brush(im,p,w,(INK,h('573d2b')),i+3,.10)
        elif i>cur:
            t=np.linspace(0,1,40);k=len(p)-1
            for j,tt in enumerate(t):
                b=np.array(p[0])*(1-tt)**3+3*np.array(p[1])*tt*(1-tt)**2+3*np.array(p[2])*tt*tt*(1-tt)+np.array(p[3])*tt**3
                if j%4<2:put(im,b[0],b[1],h('b09568'))
    p,w=S[cur];brush(im,p,w,(ACCW[1],ACCW[2]),cur+3,.14)
def line(im,pts,c,dash=None):
    n=0
    for (a,b),(e,f) in zip(pts[:-1],pts[1:]):
        k=int(max(abs(e-a),abs(f-b)))+1
        for i in range(k):
            n+=1
            if dash and n%(dash[0]+dash[1])>=dash[0]:continue
            put(im,a+(e-a)*i/k,b+(f-b)*i/k,c)
def smoke(im,x,y,seed=2):
    """five threads of smoke, five roads"""
    for r in range(5):
        px,tx=x,((r-2)*15.+(6 if r%2 else -3))*K;c=INK if r in(1,3) else h('573d2b')
        for i in range(int(y)):
            u=i/max(y,1);sx=x+tx*u**1.5+5.5*u*np.sin(i/9.+r*1.7)+2*u*np.sin(i/3.7+r)
            if i>4 and not ((i*7+r*5)%13<int(u*5)):
                put(im,sx,y-i,c)
                if u<.45:put(im,sx+1,y-i,h('83674a'))
def wheat(im,B,proj,R,seed=3):
    """ears on both sides of the field road, the near ones over everything"""
    rng=np.random.default_rng(seed);d=np.exp(-B[...,16]/6.);fig=B[...,20]>=800;P_=[]
    for k in range(1700):
        y0=rng.uniform(-9,2.9);side=rng.choice([-1,1]);x0=.18*y0*.4+.05*np.sin(y0)+side*(rng.uniform(.70,.70+max(.6,(4.4-y0)*.62)));P_.append((x0,y0,.08,rng.uniform(.62,.92),rng.normal(0,.10)))
    P_.sort(key=lambda q:q[1]);a=proj([(q[0],q[1],q[2]) for q in P_]);b=proj([(q[0]+q[4],q[1],q[2]+q[3]) for q in P_])
    G=[h(c) for c in('7a5218','b07c28','d8a840','f0cc74')]
    for q,(ax,ay,az),(bx,by,_) in zip(P_,a,b):
        far=np.clip((az-1.6)/9,0,1);gold=rng.random()<.30;lim=rng.uniform(.80,.98);n=int(max(abs(ay-by),2));w=max(1,int(round(5.2*K/az)));stem=T_(far,('573d2b','83674a','b09568','cdb489'));
        for i in range(n+1):
            u=i/n;xx=ax+(bx-ax)*u*u;yy=ay+(by-ay)*u
            if not(0<=int(yy)<H and 0<=int(xx)<W):continue
            if R[int(yy),int(xx)]>lim:continue
            if fig[int(yy),int(xx)] and d[int(yy),int(xx)]<az-.1:continue
            if u>.72:
                ww=w*(1.6-1.2*abs((u-.84)/.14));e=int(max(1,ww));col=(G[min(3,int(rng.integers(0,3)+(1-far)*1.2))] if gold else h(('b09568','d2bd93','e8dabb')[int(rng.integers(0,3))])) if far<.75 else h('d2bd93')
                for j in range(-(e//2),e-e//2):put(im,xx+j,yy,col if (i+j)%3 else h('573d2b' if far<.5 else 'b09568'))
            else:put(im,xx,yy,stem)
def T_(f,cs): return h(cs[min(len(cs)-1,int(f*len(cs)))])
def glow(im,B,x,y,r,name,core=2):
    """a light, and what it does to the wash round it; never over a person"""
    A=[h(c) for c in ACC[name]];yy,xx=np.mgrid[0:H,0:W];q=np.hypot(xx-x,yy-y);b=bay();free=~((B[...,20]>=800)&(B[...,15]>=.5));t=np.clip(1-(q-core)/(r-core),0,1)**1.4+b*.30
    for lo,c in((.10,A[1]),(.30,A[2]),(.55,A[3])):
        m=free&(q<r)&(t>lo);im[m,:3]=c;im[m,3]=255
    m=free&(q<core);im[m,:3]=A[4];im[m,3]=255
def flame(im,x,y,k=1):
    for dy in range(int(6*k)):
        w=max(0,int(round((1.6*k)*np.sin(np.pi*min(1,(dy+1)/(6*k)))**.8)))
        for dx in range(-w,w+1):put(im,x+dx,y-dy,ACCW[4] if abs(dx)<w or w==0 else ACCW[2])
def eye(im,x,y,rx,ry):
    for yy in range(int(y-ry-2),int(y+ry+3)):
        for xx in range(int(x-rx-2),int(x+rx+3)):
            q=np.hypot((xx-x)/rx,(yy-y)/ry);p=np.hypot((xx-x),(yy-y)*.8)
            if q<1:put(im,xx,yy,INK if p<ry*.34 else ACCW[4] if p<ry*.62 else ACCW[3] if p<ry*.9 else ACCW[2])
            elif q<1.28:put(im,xx,yy,INK)
