# acabamento da foto do mundo: losango com borda suave sobre pergaminho
import cv2,numpy as np
im=cv2.imread('/tmp/mundo3d.png').astype(np.float32); H,W=im.shape[:2]; r=np.random.default_rng(4)
y,x=np.mgrid[0:H,0:W].astype(np.float32); u=(x-W/2)/(W/2); v=(y-H/2)/(H/2); d=np.abs(u)+np.abs(v)
n=cv2.resize(r.random((24,28)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)+.4*cv2.resize(r.random((90,104)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
pap=np.dstack([np.full((H,W),c,np.float32) for c in(142,190,222)])*(.82+.2*n)[...,None]
b=d+(n-.7)*.03; m=np.clip((.985-b)/.02,0,1)[...,None]; esc=np.exp(-np.clip(b-.975,0,1)*38)[...,None]*.55
im=np.clip((im-128)*1.08+128,0,255); g=cv2.GaussianBlur(im,(0,0),2.2); im=np.clip(im+(im-g)*.55,0,255)
o=pap*(1-esc*(1-m))*(1-m)+im*m; o=cv2.resize(np.clip(o,0,255).astype(np.uint8),(2000,1732),interpolation=cv2.INTER_AREA); cv2.imwrite('/home/claude/web/site/ui/mundo.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80]); cv2.imwrite('/tmp/mundo_p.jpg',cv2.resize(o,(1400,1212)))
import os; print(os.path.getsize('/home/claude/web/site/ui/mundo.webp'))
