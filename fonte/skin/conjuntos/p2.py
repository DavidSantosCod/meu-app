# passo 2: monta o rosto dela na vista de frente de cada alvo, alinhado pelas pupilas. uso: p2.py nome...
import cv2,sys,numpy as np
from scipy import ndimage as nd
N=1600
OL=dict(abismo=(158,228,290,225),arcano=(152,215,284,213),astral=(163,228,290,226),bosque=(164,222,293,220),corsario=(157,240,282,240),dragao=(170,227,295,227),engrenagem=(155,245,285,244),espectro=(163,227,275,227),farao=(171,214,297,214),fenix=(151,225,285,224),fera=(170,225,291,222),geada=(158,222,290,222),gosma=(136,220,262,218),magma=(160,218,278,216),solar=(152,227,277,226),sombra=(150,220,276,218),trovao=(147,225,270,225),xogum=(158,228,279,227))
POL=dict(abismo=[(530,700),(560,675),(620,658),(680,662),(740,690),(790,735),(852,792),(915,735),(965,690),(1030,660),(1090,660),(1150,675),(1175,700),(1190,780),(1190,850),(1160,1000),(1145,1080),(1130,1140),(1080,1190),(1020,1235),(980,1262),(725,1262),(680,1235),(620,1190),(575,1140),(560,1080),(545,1000),(515,850),(515,770)],
 fera=[(545,775),(600,745),(620,708),(680,686),(750,682),(873,768),(990,682),(1050,684),(1130,704),(1170,744),(1210,780),(1200,900),(1190,1030),(1170,1110),(1155,1170),(1080,1230),(1000,1280),(740,1280),(660,1225),(600,1185),(585,1140),(565,1000),(550,880)])
MAIS=dict(corsario=[[(100,164),(125,157),(182,168),(194,202),(108,206),(101,183)],[(341,164),(316,157),(257,168),(245,202),(333,206),(339,183)]]) # sobrancelhas encostadas no cabelo
AJ={}  # ajustes por set: dx,dy,escala
def ler(n):
    im=cv2.imread(f'vista/{n}_cor.png',-1)[...,:3]; return im,cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int),cv2.resize(np.load(f'vista/{n}_prof.npy'),(N,N),interpolation=cv2.INTER_NEAREST)
def pele(n,mx,ey,sp,hull):
    im,lab,D=ler(n); q=[]; 
    for sg in(-1,1):
        x,y=int(mx+sg*.3*sp),int(ey+.5*sp); q.append((slice(y-12,y+12),slice(x-12,x+12)))
    c=np.median(np.concatenate([lab[k].reshape(-1,3) for k in q]),0); p=np.median(np.concatenate([im[k].reshape(-1,3) for k in q]),0); d0=np.nanmin(D[int(ey):int(ey+sp),int(mx-60):int(mx+60)])
    m=(np.abs(lab[...,1]-c[1])<13)&(np.abs(lab[...,2]-c[2])<15)&(np.abs(lab[...,0]-c[0])<50)&(D<d0+.17); m=nd.binary_opening(m,iterations=2); l,_=nd.label(m); m=l==np.bincount(np.concatenate([l[k].ravel() for k in q])[np.concatenate([l[k].ravel() for k in q])>0]).argmax()
    if hull:
        h=np.zeros((N,N),'u1'); y,x=np.nonzero(m&(np.arange(N)[:,None]<ey+.7*sp))
        for s in(x<=mx,x>=mx): cv2.fillConvexPoly(h,cv2.convexHull(np.stack([x[s],y[s]],1).astype('i4')),1)
        g=lambda a:cv2.GaussianBlur(a.astype('f4'),(0,0),30); me=m&np.isfinite(D); Ds=g(np.where(me,np.nan_to_num(D),0))/np.maximum(g(me),1e-4); ex=(h>0)&(np.abs(D-Ds)<.012)&(np.abs(np.arange(N)[None]-mx)>.12*sp)
        esc=lab[...,0]<110; satu=(lab[...,1]>150)|(lab[...,2]>170)|(lab[...,2]<115); ex&=~satu; mm=nd.binary_closing(m|ex,iterations=6); mm=nd.binary_fill_holes(mm); mm=nd.binary_opening(mm,iterations=4)
        return im,mm|nd.binary_fill_holes(nd.binary_closing(m,iterations=6)),D,p,m
    return im,nd.binary_fill_holes(nd.binary_closing(m,iterations=6)),D,p,m
F,mF,DF,pF,_=pele('F',795,902,340,0)
olhos=np.zeros((N,N),'u1')
for P in ([(52,180),(110,172),(165,172),(222,210),(228,270),(190,304),(130,300),(92,252)],[(512,180),(450,172),(400,172),(340,210),(334,270),(380,304),(430,300),(474,252)]): cv2.fillPoly(olhos,[np.int32([[x/.625+350,y/.625+500] for x,y in P])],1)
skF=mF.copy(); mF|=olhos>0
folha=[]
for n in sys.argv[1:]:
    a=np.array(OL[n],float)*2.5+[300,350,300,350]
    g0=ler(n)[0]; L=cv2.cvtColor(g0,cv2.COLOR_BGR2GRAY).astype(int)
    for k in(0,2): # centro da pupila
        x,y=int(a[k]),int(a[k+1]); w=28; j=L[y-w:y+w,x-w:x+w]<45; 
        if j.sum()>200: cy,cx=nd.center_of_mass(j); a[k:k+2]=x-w+cx,y-w+cy
    mx,ey,sp=(a[0]+a[2])/2,(a[1]+a[3])/2,a[2]-a[0]; aj=AJ.get(n,(0,0,1)); s=.865*sp/322*aj[2]
    be=np.array([mx+6+aj[0],ey+20+aj[1]]); fe=np.array([801,884.])
    B,mB,DB,pB,_=pele(n,mx,ey,sp,1); corte=int(ey+1.13*sp)
    if n in POL: q=np.zeros((N,N),'u1'); cv2.fillPoly(q,[np.int32(POL[n])],1); mB=q>0
    for P in MAIS.get(n,[]): q=np.zeros((N,N),'u1'); cv2.fillPoly(q,[np.int32([(x*2.5+300,y*2.5+350) for x,y in P])],1); mB|=q>0
    
    A=np.float32([[s,0,be[0]-s*fe[0]],[0,s,be[1]-s*fe[1]]]); F2=np.clip(F*(pB/pF),0,255).astype('u1'); w=lambda q,i=cv2.INTER_LINEAR:cv2.warpAffine(q,A,(N,N),flags=i)
    Fw=w(F2); mw=w((nd.binary_erosion(mF,iterations=5)|(olhos>0)).astype('f4'))
    lab=cv2.cvtColor(Fw,cv2.COLOR_BGR2LAB).astype(int); cl=np.median(lab[mw>.98],0); sk=(np.abs(lab-cl)<[40,9,9]).all(-1)&nd.binary_erosion(w(skF.astype('f4'))>.98,iterations=6)
    g=lambda x:cv2.GaussianBlur(x.astype('f4'),(0,0),25); pl=np.clip(np.stack([g(Fw[...,k]*sk)for k in range(3)],-1)/np.maximum(g(sk),1e-4)[...,None],0,255); pl[g(sk)<.02]=pB
    al=cv2.GaussianBlur(np.clip(mw*2-1,0,1),(0,0),2)[...,None]; R=Fw*al+pl*(1-al)
    if n=='fera': # pintura de guerra dele continua
        lb=cv2.cvtColor(B,cv2.COLOR_BGR2LAB).astype(int); t=(lb[...,1]<122)&(np.arange(N)[:,None]>ey+79)&(np.arange(N)[:,None]<ey+.95*sp)&mB; t=nd.binary_dilation(nd.binary_opening(t,iterations=2),iterations=3); t=cv2.GaussianBlur(t.astype('f4'),(0,0),1.5)[...,None]; R=B*t+R*(1-t)
    f=np.clip((corte-np.arange(N))/70.,0,1)[:,None,None]; R=(R*f+B*(1-f)).astype('u1'); m=mB.copy(); m[corte:]=0
    out=B.copy(); out[m]=R[m]
    DFw=cv2.warpAffine(np.nan_to_num(DF,nan=9).astype('f4'),A,(N,N),flags=cv2.INTER_NEAREST,borderValue=9)*s
    ok=(mw>.98)&m&np.isfinite(DB); df=DB-DFw; off=np.median(df[ok]); ok&=np.abs(df-off)<.05; dy=np.where(ok,DFw+off-np.nan_to_num(DB),0); di=nd.distance_transform_edt(ok); dy=cv2.GaussianBlur((dy*np.clip((di-15)/60,0,1)).astype('f4'),(0,0),5)
    np.savez(f'vista/{n}_rosto.npz',R=R,m=m.astype('u1'),dy=dy,DB=DB); print(n,'mx %.0f ey %.0f sp %.0f s %.3f erro %.4f'%(mx,ey,sp,s,np.abs(df-off)[ok].mean()))
    v=out.copy(); c=cv2.findContours(m.astype('u1'),0,2)[0]; cv2.drawContours(v,c,-1,(255,0,255),1); x0=int(mx-480); q=np.hstack([out[420:1320,x0:x0+960],v[420:1320,x0:x0+960]]); q=cv2.resize(q,(660,310),interpolation=cv2.INTER_AREA); cv2.putText(q,n,(6,20),0,.6,(255,255,255),2); folha.append(q)
while len(folha)%3: folha.append(folha[0]*0)
r=[np.hstack(folha[k:k+3]) for k in range(0,len(folha),3)]; cv2.imwrite('/tmp/f1.jpg',np.vstack(r[:3])); cv2.imwrite('/tmp/f2.jpg',np.vstack(r[3:] or r[:1]))
