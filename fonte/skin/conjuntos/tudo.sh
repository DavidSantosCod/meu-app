cd /home/claude/lote; L=$(tr ' ' '\n' < nomes | grep .)
echo "$L" | xargs -P2 -n1 python3 p4.py > p4.log 2>&1; echo FIM >> p4.log
echo "$L" | xargs -P2 -n1 python3 p5.py 2>&1 | grep "INFO \|Err\|line" > p5.log; bash inst.sh > inst.log; echo FIM >> p5.log
