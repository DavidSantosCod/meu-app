# Espalha as cores do personagem para fora da silhueta (so para a pintura): a projecao perto da borda deixa de pegar o cinza do fundo. uso: enche.py <folha.png>
import sys,numpy as np,cv2
from scipy import ndimage as nd
a=cv2.imread(sys.argv[1],cv2.IMREAD_UNCHANGED); rgb=a[:,:,:3]; bg=np.median(rgb[:30,:60].reshape(-1,3),0); fora=(np.abs(rgb.astype(int)-bg).sum(2)<60)
if a.shape[2]==4: fora|=a[:,:,3]<128
fora=nd.binary_dilation(fora,iterations=3); d,i=nd.distance_transform_edt(fora,return_indices=True); m=fora&(d<26); o=a.copy(); o[m]=a[i[0][m],i[1][m]]; cv2.imwrite(sys.argv[1],o); print('enchido',int(m.sum()))
