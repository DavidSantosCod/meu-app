# Remonta folhas 1536x1024 a partir das capturas de tela (2 por folha, com marca no canto: altura = numero, branco = cima, vermelho = baixo).
# uso: junta.py <nome0> <nome1> ...   (na ordem dos numeros das marcas)
import sys,glob,os,numpy as np
from PIL import Image
nomes=sys.argv[1:]; f=sorted(glob.glob('/tmp/claude-tool-results/*/mcp-claude-in-chrome-blob-*.jpg'),key=os.path.getmtime); f=f[:len(f)-int(os.environ.get('PULA',0))][-2*len(nomes):]; T={}
for x in f:
    A=np.array(Image.open(x).convert('RGB')); assert A.shape==(599,1360,3),A.shape; c=A[:,1348:1353].mean(1).astype(int); br=(c[:,0]>150); k=int(round(br.sum()/20))-1; baixo=c[br][:,1].mean()<110; T[(k,baixo)]=A
for k,n in enumerate(nomes):
    A,B=T[(k,False)],T[(k,True)]; e=np.abs(A[325:599,:1340].astype(int)-B[0:274,:1340]).mean(); assert e<6,(n,e)
    bg=np.median(A[:40,:200].reshape(-1,3),0).astype(np.uint8); O=np.empty((1024,1536,3),np.uint8); O[:]=bg; x=0
    for a,w in ((36,530),(630,280),(971,530)):
        O[100:699,a:a+w]=A[:,x:x+w]; O[600:1024,a:a+w]=B[175:,x:x+w]; x+=w
    Image.fromarray(O).save(f'skin/{n}_gpt.png'); print(n,round(e,1))
