// mede o som da carga de alma (volume e duracao) ao lado de outros efeitos
import { b, novo } from './base.mjs'; import fs from 'fs'; import { execSync } from 'child_process'
execSync('npx esbuild src/som.js --bundle --format=iife --global-name=S --outfile=/tmp/som.js 2>/dev/null')
const p=await novo('SOM',{}); await p.addScriptTag({content:fs.readFileSync('/tmp/som.js','utf8')})
const r=await p.evaluate(async()=>{const o={};for(const n of ['carga','magia','golpe','explosao','critico']){const c=new OfflineAudioContext(1,44100*1.2,44100);Object.defineProperty(c,'state',{get:()=>'running'});S.liga(c);S.tocar(n,-9);const d=(await c.startRendering()).getChannelData(0);let pk=0,ul=0,e=0;d.forEach((v,i)=>{pk=Math.max(pk,Math.abs(v));e+=v*v;if(Math.abs(v)>.004)ul=i});o[n]=[pk.toFixed(3),(Math.sqrt(e/d.length)).toFixed(4),(ul/44100).toFixed(2)+'s'];if(n==='carga')o.d=Array.from(d,x=>Math.round(x*32767))}return o})
fs.writeFileSync('/tmp/carga.json',JSON.stringify(r.d)); delete r.d; console.log(r); await b.close(); process.exit()
