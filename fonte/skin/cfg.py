# cria skin/<nome>.json a partir do molde do Dragao Rubro. uso: cfg.py <homem|mulher> <nome> '<json com trocas>'
# trocas: cabeca=[zmin,cm] (coroa, tiara, capuz: engrossa o topo da cabeca), tubos=[...] (chifres), saiote=false ou {zbarra,min}, ombro=cm
import json,sys
g,nome,tr=sys.argv[1],sys.argv[2],json.loads(sys.argv[3] if len(sys.argv)>3 else '{}')
c=json.load(open('skin/dragao_h.json' if g=='homem' else 'skin/dragao_m.json')); c['tubos']=tr.get('tubos',[])
if 'ombro' in tr: c['regioes'][1][6]=tr['ombro']
if 'cabeca' in tr: c['regioes'].append([0,30,-46,46,tr['cabeca'][0],214,tr['cabeca'][1]])
if tr.get('saiote') is False: c.pop('saiote')
elif isinstance(tr.get('saiote'),dict): c['saiote'].update(tr['saiote'])
json.dump(c,open(f'skin/{nome}.json','w'))
