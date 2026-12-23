"""Scrive evidenza.html (copertine e storie); poi: node render.cjs"""
st='fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"'
IC={
"famiglia-dantes":("#FF4DB8",'<path d="M200 335 C90 255 55 200 55 145 C55 95 95 62 135 62 C165 62 188 80 200 105 C212 80 235 62 265 62 C305 62 345 95 345 145 C345 200 310 255 200 335Z"/><g fill="currentColor" stroke="none"><circle cx="158" cy="138" r="25"/><circle cx="242" cy="138" r="25"/><path d="M113 222 C113 160 194 160 196 222 Z M204 222 C206 160 287 160 287 222 Z"/></g>'),
"dove-siamo":("#45E6FF",'<path d="M200 350 C120 250 85 205 85 155 C85 90 136 45 200 45 C264 45 315 90 315 155 C315 205 280 250 200 350Z"/><circle cx="200" cy="155" r="42"/>'),
"colazione":("#FFB547",'<path d="M70 165 H285 V225 C285 290 245 325 178 325 C110 325 70 290 70 225Z M285 190 H305 C355 190 355 270 300 270 H277"/><path d="M130 125 C110 100 150 85 130 55 M180 125 C160 100 200 85 180 55 M230 125 C210 100 250 85 230 55"/><path d="M60 360 H300"/>'),
"tavola-calda":("#FFB547",'<circle cx="200" cy="200" r="88"/><circle cx="200" cy="200" r="48"/><path d="M62 70 V135 C62 165 30 165 30 135 V70 M46 70 V335 M352 335 V70 C322 85 316 150 322 205 H352"/>'),
"ugo-e-cornelio":("#A77BFF",'<path d="M85 235 C85 150 135 110 200 110 C265 110 315 150 315 235 L300 325 L245 335 V255 H155 V335 L100 325Z"/><path d="M200 255 V290"/><path d="M115 85 C130 25 270 25 285 85 M200 110 V45 M150 105 L138 52 M250 105 L262 52"/>'),
"aperitivo":("#45E6FF",'<path d="M65 80 H335 L200 225Z M200 225 V335 M130 335 H270 M108 126 H292"/><path d="M245 80 L290 25"/><circle cx="215" cy="152" r="14"/>'),
"natale":("#FF4DB8",'<path d="M200 70 L275 165 H240 L305 245 H262 L325 320 H75 L138 245 H95 L160 165 H125Z M200 320 V362"/><path d="M200 25 V58 M184 41 H216"/><circle cx="195" cy="205" r="9"/><circle cx="160" cy="280" r="9"/><circle cx="240" cy="280" r="9"/>'),
}
h=['<!doctype html><html lang="it"><meta charset="utf-8"><link rel="stylesheet" href="../../sorgente-settimana/stile.css"><style>.ic{position:absolute;left:50%;top:50%;z-index:2;transform:translate(-50%,-50%);width:500px}.an{position:absolute;left:50%;top:50%;width:900px;height:900px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--k) 34%,transparent),transparent 68%)}</style><body>']
for k,(c,p) in IC.items():
    h.append(f'<section class="f story" id="cop-{k}" data-out="copertine/{k}" style="--k:{c}"><div class="an"></div><svg class="ic" viewBox="0 0 400 400" style="color:#FFF6EC;filter:drop-shadow(0 0 10px {c}) drop-shadow(0 0 28px {c})" {st}>{p}</svg></section>')
def story(i,neon,tit,txt,extra='',out='',px=150):
    h.append(f'<section class="f story" id="{i}" data-out="{out}"><div class="stelline"></div><div class="c" style="justify-content:center;padding:270px 80px 340px;gap:42px"><div class="neon" style="font-size:54px">{neon}</div><div class="tit" style="font-size:{px}px">{tit}</div><div class="txt" style="font-size:46px">{txt}</div>{extra}</div></section>')
logo='<img class="logo" src="../../sorgente-settimana/logo.png" style="width:270px">'
story("famiglia-1-chi-siamo","Benvenuti nella","FAMIGLIA<br><span class='cy'>DANTÈS</span>","Chi sta dietro al bancone.<br>E chi ci viene a trovare, di giorno e di notte.<br><b>Qui dentro ci siamo tutti.</b>",logo,out='../giorno-04/storia-famiglia-dantes')
story("famiglia-2-invito","Manchi solo tu","ENTRA ANCHE TU<br><span class='cy'>IN FAMIGLIA</span>","Sei da noi con un cornetto o un caffè in mano?<br><b>Chiedi una foto al bancone:</b><br>se ti va, finisci qui.",'<div class="pill">Solo se lo vuoi tu ❤️</div>',out='../giorno-07/storia-entra-in-famiglia',px=126)
story("dove-1-via-appia","Dantès Cafè · aperti H24","VIA APPIA<br><span class='cy'>NUOVA</span>","<b>Km 19,700 · Marino</b><br>Colazioni, pranzi, aperitivi e il giardino.<br>Parcheggio davanti e sul retro.",'<div class="pill">06 9354 8194</div>',out='../giorno-05/storia-via-appia')
story("dove-2-via-nettunense","Dantès Cafè · aperti H24","VIA<br><span class='pk'>NETTUNENSE</span>","<b>Km 1 · Marino</b><br>Cornetti e caffè, tavola calda a pranzo.<br>Ampio parcheggio.",'<div class="pill cy">Mercoledì cucina romana</div>',out='../giorno-05/storia-via-nettunense')
open("evidenza.html","w").write("\n".join(h))
