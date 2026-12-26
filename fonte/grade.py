from PIL import Image; import glob
def grade(ns,out,w=900):
    ims=[Image.open(glob.glob(f'fotos_final/{n}_*.jpg')[0]) for n in ns if glob.glob(f'fotos_final/{n}_*.jpg')]
    ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
    if not ims: return
    H=[max(x.height for x in ims[k:k+2]) for k in range(0,len(ims),2)]; o=Image.new('RGB',(w*2,sum(H))); y=0
    for k in range(0,len(ims),2):
        for j,x in enumerate(ims[k:k+2]): o.paste(x,(j*w,y))
        y+=H[k//2]
    o.save(out)
grade([1,2,3,4],'f1.png'); grade([5,6,7,8],'f2.png'); grade([9,10,11,12],'f3.png'); grade([13,14,15],'f4.png'); grade([16,17],'f5.png',500)

grade([20,21,22,23],'f6.png'); grade([24,2],'f7.png')
