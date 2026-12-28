// vista de cima da vila com nomes. uso: node vista.mjs saida.jpg [meia largura]
import { b, novo } from './base.mjs'; import fs from 'fs'; import { execSync } from 'child_process'
const p = await novo('p', { viewport: { width: 700, height: 400 } }), H = +(process.argv[3] || 30)
await p.fill('.pm input', 'Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(() => __jogo.J?.hv)
await p.evaluate(() => { const h = __jogo.J.h; for (const n of ['ferreiro', 'herborista', 'escriba', 'alquimista', 'mineradora', 'encantadora']) h.npcs[n] = 1; __jogo.mudarZona(0) }); await p.waitForTimeout(1500)
const d = await p.evaluate(() => __jogo.foto3d(6000, 5196, .75)); fs.writeFileSync('/tmp/v.png', Buffer.from(d.split(',')[1], 'base64'))
const l = await p.evaluate(() => [...__jogo.gente.map(g => [g.n.nome, g.x, g.z]), ...__jogo.mapa().segredos.filter(s => Math.hypot(s.x, s.z) < 33).map(s => ['*' + s.id, s.x, s.z]), ...__jogo.mapa().acoes.map(s => ['>' + s.t, s.x, s.z])])
fs.writeFileSync('/tmp/v.json', JSON.stringify({ l, H })); await b.close()
fs.writeFileSync('/tmp/v.py', `
import json;from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
j=json.load(open('/tmp/v.json'));im=Image.open('/tmp/v.png').convert('RGB');s=6000/(2*128*2**.5);H=j['H'];q=2**-.5
im=im.crop((int(3000-H*s*1.3),int(2598-H*s),int(3000+H*s*1.3),int(2598+H*s)));k=1700/im.width;im=im.resize((1700,int(im.height*k)));d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
for n,x,z in j['l']:
  u=im.width/2+(x-z)*q*s*k;v=im.height/2+(x+z)*q*.75*s*k;d.ellipse((u-4,v-4,u+4,v+4),fill='red');d.text((u+6,v-9),n,fill='#ff0' if n[0]=='*' else 'white',font=f,stroke_width=3,stroke_fill='black')
im.save('${process.argv[2]}',quality=85)`); execSync('python3 /tmp/v.py'); process.exit()
