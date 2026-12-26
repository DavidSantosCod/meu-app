import * as T from 'three'; import { carregar, Heroi, Monstro, lootMesh, peca } from './mundo3d.js'
const R=new T.WebGLRenderer({canvas:document.querySelector('#c'),antialias:true,preserveDrawingBuffer:true}); R.toneMapping=T.NoToneMapping
await carregar(()=>{}); const W=1800,H=1200
window.heroi=(g,ang)=>{ // linhas = classes, colunas = poses
  R.setSize(W,H); R.setScissorTest(true); const poses=[['parado',.3],['correr',.15],['correr',.6],['ataque',.25],['ataque',.5],['ataque',.8]]
  for(let c=0;c<3;c++)poses.forEach(([a,k],i)=>{const s=new T.Scene();s.background=new T.Color('#9ccf7a');s.add(new T.HemisphereLight('#fff','#8a8',2),Object.assign(new T.DirectionalLight('#fff',2)).translateX(3).translateY(5).translateZ(4));const h=new Heroi(g,c);s.add(h.raiz)
   const n=a==='ataque'?['espada','arco','magia'][c]:a;for(const q in h.ac)h.ac[q].stop();const ac=h.ac[n];if(h.arcoMao){h.arcoMao.visible=a==='ataque';h.arcoCostas.visible=a!=='ataque'}ac.reset().play();ac.time=ac.getClip().duration*k;h.mix.update(0)
   const cam=new T.OrthographicCamera(-1.45,1.45,1.93,-1.93,.1,50);cam.position.set(Math.sin(ang)*10,4.5,Math.cos(ang)*10);cam.lookAt(0,1.15,0);const w=W/6,hh=H/3;R.setViewport(i*w,H-(c+1)*hh,w,hh);R.setScissor(i*w,H-(c+1)*hh,w,hh);R.render(s,cam)})}
window.bichos=()=>{R.setSize(W,H);R.setScissorTest(true);const s0=['gosma','cogumelo','fantasma','golem','rei'];const itens=[{ouro:9},{pocao:1},...[0,1,2].map(c=>({item:{q:c,tipo:'arma',classe:c}})),{item:{q:1,tipo:'armadura',classe:0}},{item:{q:3,tipo:'anel',classe:-1}}]
 const f=[];for(const t of s0)f.push(t);for(const l of itens)f.push(l);f.forEach((t,i)=>{const s=new T.Scene();s.background=new T.Color('#9ccf7a');s.add(new T.HemisphereLight('#fff','#8a8',2),new T.DirectionalLight('#fff',2).translateX(3).translateY(5).translateZ(4));let z=1.5;if(typeof t==='string'){const m=new Monstro(1,t,1,0);m.estado(0,0,.5,1,1,0);m.r=.5;m.passo(.01);s.add(m.raiz);z=t==='rei'?2.6:1.3}else{s.add(lootMesh({x:0,z:0,...t}));z=.9}
 const cam=new T.OrthographicCamera(-z,z,z,-z,.1,50);cam.position.set(4,5,9);cam.lookAt(0,z*.75,0);const w=W/4,h=H/3,x=i%4,y=Math.floor(i/4);R.setViewport(x*w,H-(y+1)*h,w,h);R.setScissor(x*w,H-(y+1)*h,w,h);R.render(s,cam)})}
window.pronto=1
