# Encaixa cada vista do conceito na folha do heroi (o GPT desloca e estreita um pouco o desenho).
# uso: registrar.py base.png conceito.png saida.png
import cv2,numpy as np,sys,itertools
B=cv2.imread(sys.argv[1]); C=cv2.imread(sys.argv[2]); bgc=C[5,5].copy()
mask=lambda I:(np.abs(I.astype(int)-I[5,5].astype(int)).sum(2)>40).astype(np.uint8)
mb,mc=mask(B),mask(C); out=np.empty_like(C); out[:]=bgc; PE=950
for x0,x1 in ((0,512),(512,1024),(1024,1536)):
    b=cv2.resize(mb[:,x0:x1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(np.float32); c=mc[:,x0:x1].astype(np.float32); cx=(x1-x0)/2; best=None
    def M(sx,sy,tx): return np.float32([[sx,0,cx-sx*cx+tx],[0,sy,PE-sy*PE]])  # escala em torno do centro da vista e da linha do chao
    for sx,sy,tx in itertools.product(np.arange(.96,1.1,.01),np.arange(.97,1.05,.01),range(-16,17,2)):
        m=M(sx,sy,tx); m2=m.copy(); m2[:,2]*=.5; w=cv2.warpAffine(cv2.resize(c,None,fx=.5,fy=.5),m2,(b.shape[1],b.shape[0])); custo=(b*(1-w)).sum()*4+(w*(1-b)).sum()
        if best is None or custo<best[0]: best=(custo,sx,sy,tx)
    print(x0,best); m=M(*best[1:]); out[:,x0:x1]=cv2.warpAffine(C[:,x0:x1],m,(x1-x0,C.shape[0]),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_CONSTANT,borderValue=bgc.tolist())
cv2.imwrite(sys.argv[3],out)
