# Tira o contorno escuro de fora do desenho (o que encosta no fundo), trocando pela cor de dentro mais proxima.
# Sem isso, o traco do desenho 2D vira faixa preta nas laterais do modelo. uso: semcontorno.py <entrada.png> <saida.png>
import sys,numpy as np,cv2
from scipy import ndimage as nd
a=cv2.imread(sys.argv[1]); bg=np.median(a[:30,:60].reshape(-1,3),0); fora=(np.abs(a.astype(int)-bg).sum(2)<42)
n,lab=cv2.connectedComponents(fora.astype(np.uint8)); cant=set(lab[[0,-1],:].ravel())|set(lab[:,[0,-1]].ravel()); fora=np.isin(lab,list(cant))&fora
esc=(a.max(2)<95); perto=nd.distance_transform_edt(~fora)<11; tira=esc&perto&~fora
# cresce a partir do fundo: so o escuro ligado ao fundo conta como contorno de fora
sem=nd.binary_propagation(nd.binary_dilation(fora,iterations=2)&tira,mask=tira)
boa=~fora&~sem&~esc; i=nd.distance_transform_edt(~boa,return_distances=False,return_indices=True); o=a.copy(); o[sem]=a[i[0][sem],i[1][sem]]
cv2.imwrite(sys.argv[2],o); print('contorno tirado:',int(sem.sum()),'px')
