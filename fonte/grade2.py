import sys,glob; from PIL import Image
f=sorted(glob.glob('/home/claude/web/fotos_v2/'+sys.argv[1])); c=int(sys.argv[3]); W=int(sys.argv[4]); ims=[Image.open(x) for x in f]; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]; H=max(i.height for i in ims)
o=Image.new('RGB',(W*c,H*((len(f)+c-1)//c)))
for i,x in enumerate(ims): o.paste(x,(i%c*W,i//c*H))
o.save(sys.argv[2],quality=86)
