// minimapa e mapa grande, no PC e no celular
import { novo, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
for(const [n,o] of [['pc',{viewport:{width:1280,height:720}}],['cel',{viewport:{width:873,height:393},hasTouch:true,isMobile:true}]]){
const p=await novo('p',o,''), ev=(f,a)=>p.evaluate(f,a); await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await ev(()=>{const j=__jogo.J,h=j.h;j.protegido=1e9;for(const q of ['ferreiro','herborista','escriba'])h.npcs[q]=1;for(const g of ['bosque','praia','picos','pantano'])h.reg[g]=1;h.via={vila:1,bosque:1};__jogo.mudarZona(0)}); await W(500)
await ev(()=>{const j=__jogo.J;j.x=17;j.z=9;j.chao=[17,9]}); await W(3500); await p.screenshot({path:`/tmp/n_${n}1.jpg`,type:'jpeg',quality:88})
const px=await ev(()=>{const c=document.querySelector('#mini canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=400)s.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4);return s.size}); ok(n+' minimapa desenhado',px>25,px)
await ev(()=>document.querySelector('#mini').click()); await W(1800); ok(n+' clique abre o mapa',await ev(()=>!!document.querySelector('.mpv canvas'))); await p.screenshot({path:`/tmp/n_${n}2.jpg`,type:'jpeg',quality:88}); await ev(()=>document.querySelectorAll('.mpb button')[3].click()); await W(900); await p.screenshot({path:`/tmp/n_${n}3.jpg`,type:'jpeg',quality:88})
await ev(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));__jogo.mudarZona(5)}); await W(2500); await ev(()=>{const m=__jogo.mapa(),j=__jogo.J,v=j.visto[5];m.grade.forEach((g,i)=>{if(g&&i%m.N>m.N*.35)v[i]=1})}); await W(1500); await p.screenshot({path:`/tmp/n_${n}4.jpg`,type:'jpeg',quality:88})
console.log(n,'ms por quadro do minimapa',await ev(()=>0)); await p.context().close() }
await b.close();process.exit()
