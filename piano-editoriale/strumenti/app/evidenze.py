"""Storie in evidenza dell'app (ig/evidenze.json + copertine). Uso (dalla radice): python3 piano-editoriale/strumenti/app/evidenze.py
Scrive in .plancia-tmp/ev/."""
import json,sys,os,shutil
from PIL import Image
D='piano-editoriale/storie-in-evidenza/'; A='.plancia-tmp/ev/'; os.makedirs(A+'ig/evidenza',exist_ok=True)
P='piano-editoriale/'
def st(d,w,f=None):
    x={"d":d,"w":w}
    if f:
        assert os.path.exists(f if f.startswith("reel/") else P+f),f
        x["t"]="ig/"+d+"/t-"+os.path.basename(f)  # miniatura già caricata da file.py: non si toglie mai
    return x
ev=[
("famiglia-dantes","Famiglia Dantès","2026-12-24","Lo staff e i clienti che si fanno fotografare.",[st("2026-12-21","La squadra è in turno","giorno-01/storia-4-dietro-al-bancone.jpg"),st("2026-12-24","Benvenuti nella Famiglia Dantès","giorno-04/storia-famiglia-dantes.jpg"),st("2026-12-27","Entra anche tu in famiglia","giorno-07/storia-entra-in-famiglia.jpg"),st("2026-12-27","Video del ballo dello staff"),st("2026-12-29","Le quattro amiche","giorno-09/storia-quattro-amiche.jpg"),st("2027-01-02","Il post della squadra condiviso in storia","giorno-13/post-1.jpg")],"Aggiungi qui ogni cliente o collega che dice sì alla foto. Mettila sempre per ultima: così resta il primo cerchio."),
("dove-siamo","Dove siamo","2026-12-25","Indirizzi, H24, parcheggio, telefono.",[st("2026-12-25","Via Appia Nuova","giorno-05/storia-via-appia.jpg"),st("2026-12-25","Via Nettunense","giorno-05/storia-via-nettunense.jpg"),st("2026-12-27","Il dehor","giorno-07/storia-dehor.jpg"),],"Questa settimana non cambia nulla: è già completa."),
("colazione","Colazione","","Cornetti, caffè, cioccolata.",[st("2026-12-21","Il cappuccino con l'albero","giorno-01/storia-2-cappuccino-albero.jpg"),st("2026-12-22","Video della vetrina"),st("2026-12-23","Appena sfornate","giorno-03/storia-sfoglie.jpg"),st("2026-12-28","La tazza di cioccolata","giorno-08/storia-tazza-cioccolata.jpg"),st("2026-12-29","Video della vetrina dei cornetti"),st("2026-12-30","L'espresso del mercoledì","giorno-10/storia-espresso.jpg"),st("2027-01-01","Il post del primo caffè condiviso in storia","giorno-12/post-1.jpg"),st("2027-01-03","Cioccolata con panna","giorno-14/storia-cioccolata.jpg")],""),
("tavola-calda","Tavola calda","","I piatti del pranzo e il mercoledì romano.",[st("2026-12-21","A pranzo si mangia così","giorno-01/storia-3-tavola-calda.jpg"),st("2026-12-22","Video del banco"),st("2026-12-23","Mercoledì cucina romana","giorno-03/storia-mercoledi-romano.jpg"),st("2026-12-23","Video lungo della tavola calda"),st("2026-12-24","Video della Vigilia"),st("2026-12-24","Couscous o risotto?","giorno-04/storia-couscous-o-risotto.jpg"),st("2026-12-26","Video dei contorni"),st("2026-12-27","I panini","giorno-07/storia-panini.jpg"),st("2026-12-28","I tramezzini","giorno-08/storia-tramezzini.jpg"),st("2026-12-30","Il post del pranzo condiviso in storia","giorno-10/post-1.jpg"),st("2027-01-04","Il post della pizza condiviso in storia","giorno-15/post-1.jpg")],"Se diventa lunga, togli le storie più vecchie: ne bastano 10-12."),
("natale","Natale","2026-12-24","Alberi, auguri, aperture delle feste.",[st("2026-12-22","Buongiorno con l'albero","giorno-02/storia-buongiorno.jpg"),st("2026-12-24","Aperti alla Vigilia","giorno-04/storia-aperti-vigilia.jpg"),st("2026-12-25","Aperti a Natale","giorno-05/storia-aperti-natale.jpg"),st("2026-12-25","Video della sala con l'albero"),st("2026-12-26","Aperti a Santo Stefano","giorno-06/storia-aperti-santo-stefano.jpg"),st("2026-12-31","Grazie per tutti i caffè","giorno-11/storia-grazie-2026.jpg"),st("2026-12-31","Aperti a San Silvestro (solo se la pubblichi)","giorno-11/storia-aperti-san-silvestro.jpg"),st("2027-01-01","Buon 2027","giorno-12/storia-buon-2027.jpg"),st("2027-01-01","Aperti a Capodanno (solo se la pubblichi)","giorno-12/storia-aperti-capodanno.jpg")],"Toglila dopo il 6 gennaio."),
("aperitivo","Aperitivo","2026-12-26","Buffet, cocktail, serate.",[st("2026-12-23","Video del buffet"),st("2026-12-26","L'aperitivo di Santo Stefano","giorno-06/storia-aperitivo.jpg"),st("2026-12-28","Video della bottigliera"),st("2026-12-29","Cin cin, ragazze!","giorno-09/storia-cin-cin.jpg"),st("2027-01-02","Video del bancone la sera (IMG_4154)")],"Se si vede l'alcol, scrivi «Bevi responsabilmente · Se guidi, non bere»."),
("ugo-e-cornelio","Ugo e Cornelio","2026-12-29","Le puntate migliori della serie.",[st("2026-12-29","Il cornetto: da dove inizi?","reel/settimana-29-04/copertine/reel-29-cornetto-copertina.jpg"),st("2026-12-30","Cacio e pepe senza grumi","reel/settimana-29-04/copertine/reel-30-cacio-e-pepe-copertina.jpg"),st("2026-12-31","Le lenticchie della fortuna","reel/settimana-29-04/copertine/reel-31-lenticchie-copertina.jpg"),st("2027-01-01","I buoni propositi","reel/settimana-29-04/copertine/reel-01-gen-propositi-copertina.jpg"),st("2027-01-02","«Un caffè» non esiste","reel/settimana-29-04/copertine/reel-02-gen-un-caffe-copertina.jpg"),st("2027-01-03","Il maritozzo e l'anello","reel/settimana-29-04/copertine/reel-03-gen-maritozzo-copertina.jpg"),st("2027-01-04","La zia è la Befana?","reel/settimana-29-04/copertine/reel-04-gen-befana-copertina.jpg")],"Creala il 29 dicembre. Ogni giorno, dopo il reel, toccalo e scegli «Aggiungi alla storia»: poi aggiungi quella storia qui."),
]
out=[]; pub=[]
for k,n,q,a,s,nota in ev:
    src=D+f'copertine/{k}.jpg'; shutil.copy(src,A+f'ig/evidenza/{k}.jpg')
    Image.open(src).convert('RGB').crop((90,510,990,1410)).resize((200,200),Image.LANCZOS).save(A+f'ig/evidenza/t-{k}.jpg',quality=85)
    for i,x in enumerate(s): x["k"]=f"ev-{k}-{x['d'][5:]}-{sum(y['d']==x['d'] for y in s[:i])}"
    out.append({"k":"ev-"+k,"n":n,"q":q,"a":a,"p":f"ig/evidenza/{k}.jpg","t":f"ig/evidenza/t-{k}.jpg","s":s,"nota":nota})
md=open(D+'PIANO.md').read()
cons=[l[2:] for l in md.split('**Testo da far firmare**')[1].split('\n') if l.startswith('> ')]
frase=md.split('**Come chiederlo al bancone:** «')[1].split('»')[0]
regole=[l[2:].replace("le due righe qui sotto","il testo qui sopra") for l in md.split('**Regole:**')[1].split('**Testo')[0].split('\n') if l.startswith('- ')]
os.makedirs(A+'ig',exist_ok=True)
json.dump({"ev":out,"frase":frase,"consenso":"\n".join(cons),"regole":regole},open(A+'ig/evidenze.json','w'),ensure_ascii=False,indent=1)
