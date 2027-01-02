# monta site/amostra/index.html a partir de amostra.html + site/amostra/pecas.json + ajustes por carrinho
import json,re
D=json.load(open('site/amostra/pecas.json'))
src=open('src/dados.js').read(); fam=dict(re.findall(r"(\w+): '([^']+)'",re.search(r"entraFamilia\(\{([^}]*)\}\)",src).group(1))); fam.update({'quati':'Quati','coruja':'Coruja','boi':'Boi'})
chap=[re.search(r"pecas: \['([^']+)'",l).group(1) for l in src.split('\n') if "pecas: ['" in l]
# por carrinho: s = lugar do assento (fracao da largura/altura do desenho), w = encaixe da arma, e = tamanho, ea = tamanho da arma, frente = piloto na frente do carrinho
AJ=json.load(open('amostra_ajustes.json')); VEIC=AJ['veic']; PIL=AJ['pil']
h=open('amostra.html').read().replace('/*PECAS*/',json.dumps(D,separators=(',',':'))).replace('/*NOMES*/',json.dumps(fam,ensure_ascii=False)).replace('/*CHAPEUS*/',json.dumps(chap,ensure_ascii=False)).replace('/*VEIC*/',json.dumps(VEIC)).replace('/*PIL*/',json.dumps(PIL))
open('site/amostra/index.html','w').write(h); print(len(D),'bonecos',len(chap),'chapeus')
