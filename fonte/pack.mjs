import { chromium } from 'playwright'; import exe from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'
const vila='building_tavern_red building_home_A_red building_home_B_red building_blacksmith_blue building_market_red building_church_blue building_home_A_blue building_home_B_blue building_well_red building_windmill_red building_grain barrel crate_A_big sack wheelbarrow weaponrack target bucket_water tree_single_A tree_single_B trees_A_medium trees_B_medium rock_single_A rock_single_C rock_single_E fence_wood_straight tent hill_single_A cloud_big'.split(' ')
const list=[...vila.map(n=>['vila',n]),...fs.readdirSync('raw/dungeon').filter(f=>/\.(glb|gltf)$/.test(f)).map(f=>['dungeon',f.replace(/(\.gltf)?\.glb$|\.gltf$/,''),f]),...['sword_1handed','staff','quiver','shield_round_color'].map(n=>['armas',n])].map(([p,n,f])=>[p,n,'/raw/'+p+'/'+(f||fs.readdirSync('raw/'+p).find(x=>x===n+'.gltf'||x===n+'.gltf.glb'||x===n+'.glb'))])
const s=http.createServer((q,r)=>{const p='.'+decodeURI(q.url); if(q.method==='POST'){q.pipe(fs.createWriteStream('raw/pack.glb')).on('finish',()=>r.end('ok'));return}
 if(p==='./'){r.setHeader('content-type','text/html');return r.end('<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>')}
 try{const d=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.png')?'image/png':'application/octet-stream');r.end(d)}catch{console.log('404',p);r.statusCode=404;r.end()}}).listen(8099)
const b=await chromium.launch({executablePath:exe}); const pg=await b.newPage(); pg.on('pageerror',e=>console.log('ERR',e.message))
await pg.goto('http://localhost:8099/')
console.log(await pg.evaluate(async list=>{
 const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js'),{mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js')
 const L=new GLTFLoader(),root=new T.Scene(),mats={},out=[]
 const fila=[...list];while(fila.length){const [p,n0,u,so]=fila.shift();const n=so?n0+'_tampa':n0;const g=(await L.loadAsync(u)).scene;g.updateMatrixWorld(true);let piv=null;g.traverse(o=>{if(/lid/i.test(o.name)&&!piv)piv=o});if(piv&&!so)fila.push([p,n0,u,1]);const geos=[];let mat
  g.traverse(o=>{let pai=o,ehT=false;while(pai){if(pai===piv)ehT=true;pai=pai.parent}if(o.isMesh&&(!piv||ehT===!!so)){mat=o.material;let k=o.geometry.clone();for(const a of Object.keys(k.attributes))if(!['position','normal','uv'].includes(a))k.deleteAttribute(a);k.applyMatrix4(o.matrixWorld);geos.push(k.index?k.toNonIndexed():k)}})
  const key=p==='armas'?mat.name||n:p; if(!mats[key]){mats[key]=new T.MeshStandardMaterial({map:mat.map,name:key})}
  const m=new T.Mesh(mergeGeometries(geos),mats[key]);m.name=p+'/'+n;if(so){const w=piv.getWorldPosition(new T.Vector3());m.geometry.translate(-w.x,-w.y,-w.z);out.push('PIVO '+n+' '+w.toArray())}root.add(m);m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox;out.push(n+' '+bb.getSize(new T.Vector3()).toArray().map(v=>v.toFixed(2)).join('x'))}
 await fetch('/x',{method:'POST',body:await new GLTFExporter().parseAsync(root,{binary:true})});return Object.keys(mats).join()+'\n'+out.join(' | ')},list))
await b.close();s.close()
