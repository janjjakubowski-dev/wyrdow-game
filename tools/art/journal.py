"""The journal's drawings. python3 journal.py SS [names]  (SS 0: only draw again from the last renders)"""
import subprocess,os,sys,json
from ink import *
def R(room,cam,sun='-.5,.6,.75',st=0,**k): return dict(room=room,cam=cam,sun=sun,st=st,**k)
SH={
 'vision_1':R(31,'0,3.35,3.5,0,-.18,0,205','-.45,-.5,.7',1),'vision_2':R(32,'-.05,4.15,.50,.08,0,.56,215','.02,-1,.42'),'vision_3':R(33,'.14,2.75,1.10,.06,-1,.92,200','.25,-1,.45'),
 'vision_4':R(34,'12,16.4,.62,12,4,.98,190','-.3,-.8,.55'),'vision_5':R(35,'12,16.9,1.22,12,12,1.13,190','-.4,-.6,.7',7),
 'baba_revelation':R(51,'-.15,3.6,1.55,-.12,0,.86,235'),'ezra_boots':R(52,'0,2.5,1.35,0,0,.30,235'),'domovoi_watching':R(53,'.05,3.3,1.30,.05,-.3,.84,225','.4,.8,.7'),
 'ibbur_rivka':R(54,'.12,2.6,1.40,.10,0,.90,330','.3,.8,.7',ghost=1),'nocnica_cost':R(55,'.05,3.4,1.10,.05,-.6,1.02,230','.3,.5,.8'),
 'observe_board':R(56,'.35,2.9,1.10,.02,0,1.0,265','-.5,.8,.7'),'observe_firefly':R(57,'0,3.1,.95,0,0,.50,300','-.3,.8,.7'),'observe_drawing':R(58,'.15,3.0,1.05,.10,0,1.02,275','.6,.8,.5'),
 'doc_rivka':R(59,'.10,2.3,2.6,.08,.02,0,300','-.6,.3,.8'),'baba_names':R(60,'.02,2.2,2.2,.02,.05,0,250','-.6,.3,.8'),
 'stroke_flame':R(61,'-.38,3.1,.95,-.38,0,.50,270'),'stroke_bread':R(62,'-.42,2.9,1.45,-.42,.05,.12,265'),'fragment_two':R(63,'0,1.35,2.5,0,0,.10,280'),'one_short':R(64,'.02,2.1,2.6,.02,-.02,0,245'),
 'ladder_room':R(65,'.10,3.3,1.10,.05,0,1.02,275','-.4,.9,.5'),'lamp_odd':R(66,'.25,3.0,.35,.20,0,.20,215','-.3,.9,.5'),'sevens':R(67,'.02,1.35,2.9,.02,.03,0,240','-.5,.2,.8'),
 'srulik_referral':R(68,'.50,3.0,1.10,.56,-.1,.86,262','-.5,.8,.6'),'knock_first':R(69,'-.55,3.0,1.35,.15,-.9,.42,220'),'custom_offering':R(70,'.05,2.9,1.10,.05,0,.28,270'),
 'custom_noon':R(71,'0,4.4,1.35,0,0,1.02,215','-.3,.5,.9'),'custom_nocnica':R(72,'0,4.2,1.25,0,-.4,.78,250','.3,-.4,.8',0),'custom_wisps':R(72,'0,3.6,1.05,0,-1.4,.52,235','.3,-.4,.8',1),
 'observe_idol':R(21,'10.6,14.6,2.0,11.5,11.5,2.55,390','-.35,.75,.62',skip='all-12,13,17'),'idle':R(21,'11.5,17.4,1.35,11.5,11.5,1.45,215','-.35,.75,.62',skip='all-12,13,17'),
 'ritual_roads':R(21,'11.5,30,17,11.5,11.7,0,262','-.35,.75,.62'),'custom_perimeter':R(21,'7.6,28.6,1.35,9.6,20,1.15,205','.8,-.3,.35'),
 'sleeper_eye':R(0,'22.0,11.4,3.9,19.25,4.9,4.55,250','-.5,.7,.6',1),'stroke_breath':R(0,'24.5,20.5,3.4,17.4,3,4.1,175','-.5,.7,.6',0)}
# people who come into a drawing: x, y, facing x, y, who, doing, moment (people.cpp); 'noon' is Południca
WHO='hero srulik golda cyla hana mendel vosk pin miner woman miner2 baba zuzka ezra marta sweep sweepb carry carryb skyw jozef brel oldm'.split()
FIG={'srulik_referral':[('srulik',.05,.42,1,-.25,2,.6)],'custom_nocnica':[('baba',0,.35,.12,-1,3,0)],'custom_perimeter':[('hero',9.4,23.4,1,-.08,1,.9)],'custom_noon':[('noon',.05,-.9,2.0)],'vision_4':[('runner',.6)]}
def env(n):
    v=SH[n];c=v['cam'].split(',');c[6]='%.1f'%(float(c[6])*K);e={**os.environ,'CAM':','.join(c),'SUN':v['sun'],'STATE':str(v['st'])}
    if v['room']:e['ROOM']=str(v['room'])
    return e
def shoot(n,ss):
    v=SH[n];s=v.get('skip','all');box=[str(-W//2),str(-H//2),str(W),str(H)]
    def town(st,out):
        e=env(n);e['STATE']=str(st);subprocess.run(['./town',out,*box,str(ss),'9' if not v['room'] else '5',s,s]+([str(st),'0'] if not v['room'] else []),env=e,check=True)
    town(v['st'],f'out/j/{n}.bin')
    if v.get('ghost'):town(1,f'out/j/{n}_g.bin')
    for i,f in enumerate(FIG.get(n,[])):
        e=env(n);o=f'out/j/{n}_f{i}.bin'
        if f[0]=='noon':e['NOONP']='%f,%f,%f'%f[1:];subprocess.run(['./noon',o,*box,str(ss+1)],env=e,check=True)
        elif f[0]=='runner':e['ROOM']='37';e['PHASE']=str(f[1]);subprocess.run(['./town',o,*box,str(ss+1),'5','all','all'],env=e,check=True)
        else:e['VIEWP']='%f,%f,%f,%f,%d,%d,%f'%(f[1],f[2],f[3],f[4],WHO.index(f[0]),f[5],f[6]);subprocess.run(['./people',o,*box,str(ss+1)],env=e,check=True)
def project(n,pts):
    e={**env(n),'PROJ':'1'};t=subprocess.run(['./town','x','0','0','1','1','1','5','all','all'],input='\n'.join('%f %f %f'%tuple(p) for p in pts)+'\n',env=e,capture_output=True,text=True).stdout
    return [(float(a)+W/2,float(b)+H/2,float(c)) for a,b,c in (l.split() for l in t.strip().split('\n'))]
def scene(n):
    B=P.load(f'out/j/{n}.bin')[0];B[...,20]=np.round(B[...,20])
    for i,f in enumerate(FIG.get(n,[])):
        Q=P.load(f'out/j/{n}_f{i}.bin')[0];k=(Q[...,15]>=.5)&((B[...,15]<.5)|(Q[...,16]>B[...,16]));Q[...,20]=np.round(Q[...,20])+800;B[k]=Q[k]
    return B
from jpost import *
J_THREAD,J_AMBER,M_ODD,M_LAMPGL,M_EYE=None,None,None,None,None
_en=open('town.cpp').read().split('enum{M_GROUND')[1].split('}')[0].split(',');_ID={('M_GROUND' if i==0 else k.strip()):i for i,k in enumerate(['M_GROUND']+_en[1:])}
_jn=open('journal.inc').read().split('enum{')[1].split('}')[0].split(',');_ID.update({k.split('=')[0].strip():560+i for i,k in enumerate(_jn)})
KNOTS=[(11.5, 12.5, 0.1), (2, 12, 0.1), (18.6, 9.35, 0.1), (11.5, 21, 0.1), (20, 3, 0.1)]
SIDE=dict(win=(151*K,66*K,84*K,66*K),fade=(2.6,.97,.20))
INKP={ # how each is drawn
 'vision_5':dict(gam=1.1,bg=.24),'domovoi_watching':dict(gam=1.15),'ezra_boots':dict(gam=1.1,ez=.45,halo=0),'observe_firefly':dict(halo=.5),'baba_names':dict(accm={'J_THREAD':'blue'},gam=.9),
 'fragment_two':dict(ez=.62,gam=.9,halo=0),'lamp_odd':dict(acc='green',ez=.62,halo=.5),'stroke_flame':dict(ez=.72,halo=.45,**SIDE),'stroke_bread':dict(ez=.8,halo=.1,**SIDE),'stroke_breath':dict(**SIDE),
 'one_short':dict(ez=.7,halo=.05),'ladder_room':dict(ez=.62),'custom_offering':dict(ez=.75,halo=.1),'custom_noon':dict(gam=.8,halo=0),'custom_wisps':dict(halo=.6,bg=.42),'custom_nocnica':dict(halo=.12,bg=.62),
 'ritual_roads':dict(tags={301:(.75,.42),300:(.62,.02)}),'vision_4':dict(acc='cold',halo=0,bg=.22,gam=1.1),'vision_2':dict(acc='cold',halo=.45),'doc_rivka':dict(gam=.9),'nocnica_cost':dict(halo=.25),'observe_idol':dict(gam=1.1)}
def post(n,im,B):
    if n=='baba_revelation':
        a=project(n,[(.40,0,1.34)])[0];smoke(im,a[0],a[1])
    if n.startswith('stroke_'):aleph(im,('flame','breath','bread').index(n[7:]))
    if n=='ladder_room':
        (x,y,_),(x2,y2,_)=project(n,[(0,.04,1.16),(0,.04,.93)]);text(im,x-22,y-10,'VACANT',INK,2,1.5);text(im,x-27,y+4,'ADMINISTRATIVE',PEN)
        c=ACCW[3];x0,y0=x2-7,y2-1;line(im,[(x0,y0+6),(x0,y0),(x0+2,y0-1),(x0+4,y0+1),(x0+4,y0+6),(x0+6,y0+5)],c);line(im,[(x0+9,y0+1),(x0+8,y0+4),(x0+10,y0+6),(x0+12,y0+4),(x0+12,y0+2),(x0+10,y0),(x0+9,y0+1)],c);line(im,[(x0-2,y0+10),(x0+14,y0+9)],c)
    if n=='sevens':
        A=project(n,[(-.70,-.50,.05),(.78,-.50,.05)])
        for (x,y,_),d in zip(A,'68'):
            for yy in range(-8,12):
                for xx in range(-8,9):put(im,x+xx,y+yy,TONES[0])
            text(im,x-4,y-1,d,INK,2)
        Q=project(n,[(-.27,-.55,.03),(.33,-.55,.03),(.36,.56,.03),(-.31,.56,.03)]);q=[(a,b) for a,b,_ in Q];line(im,q+[q[0]],ACCW[2],(4,3));cx=sum(a for a,_ in q)/4;text(im,cx-4,Q[0][1]+3,'7',ACCW[2],2)
    if n=='doc_rivka':
        x,y=project(n,[(-.62,-.46,.07)])[0][:2];text(im,x+10,y-3,'PROJECT RIVKA',INK);sx,sy=project(n,[(.50,.42,.10)])[0][:2]
        for yy in range(H):
            for xx in range(W):
                r=np.hypot(xx-sx,(yy-sy)*1.12);t=np.arctan2(yy-sy,xx-sx)
                if (abs(r-22)<.9 or abs(r-15)<.6 or (16.6<r<20.4 and np.sin(t*15)>.35)) and V.noise(np.array(xx/3.),np.array(yy/3.),4)>.18:put(im,xx,yy,ACCC[1])
        text(im,sx-6,sy-10,'R',ACCC[1],4)
    if n=='custom_noon':wheat(im,B,lambda p:project(n,p),vig(sorted(SH).index(n)+1,(3.0,.96,.20))[1])
    if n=='observe_idol':
        for fx,fy in ((110,53.6),(132,54.8)):eye(im,fx*K,fy*K,5.6*K,4.0*K)
    if n=='idle':pass
    if n=='vision_4':
        for x,y,_ in project(n,[(9.9,4.5,1.62),(12.05,2.5,2.35),(14.1,4.5,1.62)]):glow(im,B,x,y,17*K,'cold',3.2)
    if n=='vision_5':
        glow(im,B,200,124,7.5,'gold',1);flame(im,200,128,1.4)
    if n=='custom_perimeter':
        for i in range(26):
            t=i/25.;p=project(n,[(3.4+5.7*t,22.6+.8*t+.10*(-1)**i,.02)])[0]
            for a in range(2):put(im,p[0]+a,p[1],ACCW[1]);put(im,p[0]+a,p[1]+1,ACCW[2])
    if n=='ritual_roads':
        for x,y,_ in project(n,KNOTS):
            x=np.clip(x,9*K,W-9*K);y=np.clip(y,12*K,H-12*K)
            for t in np.linspace(0,2*np.pi,40):put(im,x+4*np.cos(t),y+3*np.sin(t),INK);put(im,x+3*np.cos(t),y+2*np.sin(t),ACCB[2]);put(im,x+1.6*np.cos(t),y+1*np.sin(t),ACCB[3])
            for i in range(4):put(im,x+4+i,y+2+i*.7,ACCB[1]);put(im,x-4-i,y+2+i*.5,ACCB[1])
    if n=='knock_first':
        x,y=project(n,[(-.42,.56,.26)])[0][:2]
        for i,q in enumerate((13,20,28,37)):
            for t in np.linspace(0,2*np.pi,int(q*8)):
                if (np.cos(t-np.pi)>.45 or (np.cos(t-.9)>.75)) and int(t*q)%9<8-2*i:put(im,x-3+q*np.cos(t),y+3+q*.62*np.sin(t),ACCW[3-(i>0)-(i>2)])
    if n=='baba_names':
        x,y=project(n,[(.52,.02,.05)])[0][:2]
        for t in np.linspace(0,2*np.pi,60):
            if int(t*4)%2:put(im,x+10*np.cos(t),y+8*np.sin(t),ACCW[1]);put(im,x+10*np.cos(t),y+1+8*np.sin(t),ACCW[2])
    return im
def draw(n):
    B=scene(n);k=dict(INKP.get(n,{}));k['accm']={_ID[a]:b for a,b in k.get('accm',{}).items()};k.setdefault('acc','warm')
    im=ink(B,seed=sorted(SH).index(n)+1,**k)
    if SH[n].get('ghost'):
        Q=P.load(f'out/j/{n}_g.bin')[0];g=ink(Q,acc=None,seed=3,halo=0);ga=Q[...,15]>=.5;ed=np.zeros((H,W),bool);dk=(g[...,:3].sum(-1)<330)&ga&(g[...,3]>0);front=(B[...,15]>=.5)&(B[...,16]>Q[...,16])
        # the one behind her: only outline and light
        lt=ga&~front;T5=np.array(TONES);k5=np.abs(im[...,None,:3].astype(float)-T5[None,None]).sum(-1).argmin(-1);im[lt,:3]=T5[np.maximum(k5-2,0)][lt];im[lt&dk,:3]=ACCW[2];im[lt&dk,3]=255
        rim=ga&~front&~(P.shift(ga,1,0,False)&P.shift(ga,-1,0,False)&P.shift(ga,0,1,False)&P.shift(ga,0,-1,False));im[rim,:3]=ACCW[2];im[rim,3]=255
    return post(n,im,B)
def sheet(names,path,k=2,cols=4):
    r=-(-len(names)//cols);o=np.zeros((r*(H+8),cols*(W+8),3),np.uint8)+225
    for i,n in enumerate(names):o[i//cols*(H+8):i//cols*(H+8)+H,i%cols*(W+8):i%cols*(W+8)+W]=page(draw(n))
    Image.fromarray(o).resize((o.shape[1]*k,o.shape[0]*k),0).save(path)
if __name__=='__main__':
    ss=int(sys.argv[1]);N=sys.argv[2].split(',') if len(sys.argv)>2 else list(SH)
    if ss:
        for n in N:shoot(n,ss)
    sheet(N,'out/j/t.png',2 if len(N)<=16 else 1,4 if len(N)<=16 else 6)
    if len(N)==len(SH):
        import layers_util as U;os.makedirs('pack/journal',exist_ok=True);C=6;o=np.zeros((-(-len(SH)//C)*H,C*W,4),np.uint8)
        for i,n in enumerate(SH):o[i//C*H:i//C*H+H,i%C*W:i%C*W+W]=draw(n)
        o[o[...,3]==0]=0;print(o.shape,U.pack(o,'pack/journal/journal.png'),'bytes');print(' '.join(SH))
