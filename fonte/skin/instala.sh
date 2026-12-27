# copia as skins prontas (skin/out_<set>_<h|m>.glb) para o jogo, compactadas. uso: instala.sh
cd "$(dirname "$0")/.."; for f in skin/out_*_[hm].glb; do n=$(basename $f .glb); n=${n#out_}; s=${n%_*}; g=0; [ "${n##*_}" = m ] && g=1; d=site/m/skin_${s}_$g.glb; [ $d -nt $f ] || npx --no-install gltf-transform quantize $f $d >/dev/null 2>&1; done; ls site/m/skin_* | wc -l; du -sh site/m | cut -f1
