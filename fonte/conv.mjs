// Converte os herois (FBX) para GLB, dentro do Chromium
import exe from './chrome.mjs'
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'
const mime={'.js':'text/javascript','.html':'text/html','.png':'image/png'}
const s=http.createServer((q,r)=>{const p='.'+decodeURI(q.url.split('?')[0]); if(q.method==='POST'){const o=fs.createWriteStream('raw/herois'+path.sep+path.basename(p));q.pipe(o).on('finish',()=>r.end('ok'));return}
 if(p==='./'){r.setHeader('content-type','text/html');return r.end('<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>')}
 try{const d=fs.readFileSync(p);r.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');r.end(d)}catch{r.statusCode=404;r.end()}}).listen(8099)
const b=await chromium.launch({executablePath:exe,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}); const pg=await b.newPage(); pg.on('console',m=>console.log(m.text())); pg.on('pageerror',e=>console.log('ERR',e.message))
await pg.goto('http://localhost:8099/')
for(const n of ['Homem','Mulher']){
 console.log(await pg.evaluate(async n=>{
  const T=await import('three'); const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js'); const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
  const g=await new FBXLoader().loadAsync('/raw/herois/'+n+'.fbx'); const tex=await new T.TextureLoader().loadAsync('/raw/herois/'+n+'_cor.png'); tex.colorSpace=T.SRGBColorSpace
  // FBX usa a mesma orientacao de textura do TextureLoader (flipY)
  let info=[]; g.traverse(o=>{if(o.isMesh){o.material=new T.MeshStandardMaterial({map:tex,roughness:.9,metalness:0});info.push(o.name,o.isSkinnedMesh,o.geometry.attributes.position.count);['color','uv1'].forEach(a=>o.geometry.deleteAttribute(a))}})
  const map={idle:'parado',running:'correr',walking:'andar',sword:'espada',archery:'arco',mage:'magia'}
  const clips=g.animations.filter(c=>c.duration>0.05); clips.forEach(c=>{for(const k in map)if(c.name.toLowerCase().includes(k))c.name=map[k];c.tracks=c.tracks.filter(t=>!t.name.endsWith('.scale')&&(!t.name.endsWith('.position')||/Hips/.test(t.name)))})
  const buf=await new GLTFExporter().parseAsync(g,{binary:true,animations:clips,maxTextureSize:1024})
  await fetch('/'+n.toLowerCase()+'.glb',{method:'POST',body:buf}); const bb=new T.Box3().setFromObject(g)
  return JSON.stringify({info,clips:clips.map(c=>[c.name,c.duration.toFixed(2),c.tracks.length]),size:bb.getSize(new T.Vector3()).toArray(),scale:g.scale.x})},n))}
await b.close(); s.close()
