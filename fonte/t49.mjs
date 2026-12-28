// controle de videogame (simulado), vozes e estilo sempre normal ao abrir
import { novo, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:1280,height:720}},''), ev=(f,a)=>p.evaluate(f,a)
await ev(()=>{localStorage.setItem('rpgcoop.cfg',JSON.stringify({estilo:2}))}); await p.reload(); await p.waitForFunction(()=>window.__jogo&&!document.querySelector('#carga'),null,{timeout:90000}); ok('abre sem filtro',await ev(()=>__jogo.cfg.estilo===0))
await p.fill('.pm input','ApoLo');
await ev(()=>{const g=window.__g={connected:true,id:'Xbox (045e)',axes:[0,0,0,0],buttons:[...Array(17)].map(()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[g]
 const S=AudioContext.prototype.createBufferSource;window.__v=[];AudioContext.prototype.createBufferSource=function(){const s=S.call(this),o=s.start.bind(s);s.start=(...a)=>{if(a.length>2)__v.push(a[1].toFixed(2));return o(...a)};return s}})
const bt=async(i,ms=140)=>{await ev(i=>{__g.buttons[i]={pressed:true,value:1}},i);await W(ms);await ev(i=>{__g.buttons[i]={pressed:false,value:0}},i);await W(180)}, eixo=async(x,y,ms)=>{await ev(([x,y])=>{__g.axes[0]=x;__g.axes[1]=y},[x,y]);await W(ms);await ev(()=>{__g.axes[0]=__g.axes[1]=0});await W(120)}
await bt(13); ok('menu com foco',await ev(()=>!!document.querySelector('.padfoco'))); await p.screenshot({path:'/tmp/g1.jpg',type:'jpeg',quality:85}); await p.mouse.click(5,5); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(1500); await ev(()=>{if(!document.querySelector('#janela').hidden)document.querySelector('#janela .fechar')?.click();__jogo.J.protegido=1e9})
const P=()=>ev(()=>[__jogo.J.x,__jogo.J.z]); let a=await P(); await eixo(.9,0,2500); let c=await P(); ok('analogico anda',Math.hypot(c[0]-a[0],c[1]-a[1])>1.5,JSON.stringify([a,c])); ok('teclas viram botoes',await ev(()=>document.querySelector('#a-pulo kbd').textContent==='A'&&document.querySelector('#a-h0 kbd').textContent==='LB'))
await p.screenshot({path:'/tmp/g2.jpg',type:'jpeg',quality:85})
await ev(()=>{__g.buttons[0]={pressed:true,value:1}}); let pu=0; for(let i=0;i<12&&!pu;i++){await W(40);pu=await ev(()=>!!__jogo.J.pulo)} await ev(()=>{__g.buttons[0]={pressed:false,value:0}}); ok('A pula',pu); await W(2500)
const e0=await ev(()=>__jogo.J.espE||0); await bt(1,150); ok('B esquiva',await ev(e=>(__jogo.J.espE||0)>e,e0)); await W(800)
await ev(()=>{__g.buttons[1]={pressed:true,value:1};__g.axes[0]=-.95}); await W(900); ok('B segurado corre',await ev(()=>!!__jogo.J.corre)); await ev(()=>{__g.buttons[1]={pressed:false,value:0};__g.axes[0]=0}); await W(300)
await bt(2,1600); ok('voz ao atacar',await ev(()=>__v.length>0),await ev(()=>__v.length)); 
await bt(15,150); await W(500); ok('cruz abre a mochila',await ev(()=>/Invent/.test(document.querySelector('#janela .tit')?.textContent||''))); await bt(15); await bt(15); await bt(13); const f=await ev(()=>{const f=document.querySelector('.padfoco');return f?.textContent.slice(0,20)||f?.className}); ok('foco anda',!!f,f); await p.screenshot({path:'/tmp/g3.jpg',type:'jpeg',quality:85})
const ct=await ev(()=>[...document.querySelector('.cats').children].findIndex(b=>b.classList.contains('on'))); await bt(5); ok('RB troca de aba',await ev(c=>[...document.querySelector('.cats').children].findIndex(b=>b.classList.contains('on'))===c+1,ct)); await bt(1); ok('B fecha',await ev(()=>document.querySelector('#janela').hidden))
await bt(9); ok('Start abre ajustes',await ev(()=>/Ajustes/.test(document.querySelector('#janela .tit')?.textContent||''))); await bt(1)
const v0=await ev(()=>__v.length); await ev(()=>__jogo.conversar('mercador')); await W(300); ok('morador cumprimenta',await ev(v=>__v.length>v,v0)); await bt(1); await p.keyboard.press('KeyM'); await W(300); ok('teclado devolve as teclas',await ev(()=>document.querySelector('#a-pulo kbd').textContent==='Espaço'))
await b.close();process.exit()
