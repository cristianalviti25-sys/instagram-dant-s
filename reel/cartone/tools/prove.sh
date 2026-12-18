#!/usr/bin/env bash
# Fotogrammi di prova di un reel (due per battuta) e foglio. Uso (da reel/): cartone/tools/prove.sh <reel>
set -e
r=$1; S=/tmp/claude-0/s/225651919875/scratchpad/s$r
F=$(python3 -c "
import json;b=json.load(open('cartone/work/$r/timeline.json'))['battute']
fr=[]
for L in b: fr+=[int((L['t0']+0.45)*30), int((L['t0']*0.3+L['t1']*0.7)*30)]
print(','.join(map(str,sorted(set(fr)))))")
rm -rf $S; node cartone/tools/render.cjs $r stills $S "$F" && python3 cartone/tools/foglio.py $S $S.jpg 6 300
