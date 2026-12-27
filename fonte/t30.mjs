import { novo, b } from './base.mjs'
const p=await novo('p',{viewport:{width:600,height:400}},'')
await p.fill('.pm input','Mago'); await p.click('.pm .classes button:nth-child(3)'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
console.log(await p.evaluate(()=>{const out={};__jogo.J.hv.raiz.traverse(o=>{if(o.isMesh&&o.geometry.attributes.color&&o.geometry.attributes.position.count<3000&&!o.isSkinnedMesh){const a=o.geometry.attributes.color.array,s={};for(let i=0;i<a.length;i+=3){const k=[a[i],a[i+1],a[i+2]].map(v=>v.toFixed(2)).join(',');s[k]=(s[k]||0)+1}out[o.parent?.name+'/'+o.geometry.attributes.position.count+'/'+o.material?.name+'/'+o.material?.type]=s}});return JSON.stringify(out)}))
await b.close(); process.exit()
