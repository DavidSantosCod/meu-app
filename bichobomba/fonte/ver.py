import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
for n in sys.argv[1:]:
    m=np.unpackbits(np.fromfile(f'site/a/{n}.bin',dtype=np.uint8)).reshape(640,960).astype(bool); t=Image.open(f'site/a/t_{n}.webp').convert('RGBA').resize((960,640)); al=np.asarray(t)[...,3]>120; b=Image.new('RGBA',(960,640),'#456'); b.alpha_composite(t); a=np.asarray(b).copy().astype(float); fora=al&~m; a[fora]=a[fora]*.35+np.array([255,0,255,255])*.65; e=m&~nd.binary_erosion(m); a[e]=[255,255,255,255]; Image.fromarray(a.astype(np.uint8)).convert('RGB').save(f'/tmp/v_{n}.jpg',quality=88)
