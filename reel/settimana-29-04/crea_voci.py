"""Copioni dei reel dal 29 dicembre al 4 gennaio -> voci.json e COPIONI.md. Uso: python3 crea_voci.py"""
import json
from pathlib import Path
V={"U":("UGO","g1X9mrbeBlMAWtcs2Dfp"),"C":("CORNELIO","uScy1bXtKz8vPzfdFsFw"),"Z":("ZIA",None)}
vecchie=json.load(open(Path(__file__).parent.parent/"settimana-22-28/voci.json"))
V["Z"]=("ZIA",next(x["voice_id"] for x in vecchie if x["chi"]=="ZIA"))
T={"U":"calm, deadpan","C":"excited","Z":"warm"}
R=[
("29","Mar 29 dicembre · Il cornetto: da dove si comincia?","""
U C'è una domanda che divide l'Italia: il cornetto, da dove si comincia?
C|worried Ugo… perché me lo chiedi con quella faccia?
U È scienza. Prima squadra: dalla punta. La parte più croccante.
C|whining La punta è il mio braccio!
U Seconda squadra: dal centro. Subito il ripieno.
C|whining Il centro è la mia pancia! Sono circondato!
U Terza squadra: inzuppato nel cappuccino.
C Un bagno caldo? Questa mi piace!
U Due secondi, non di più. Poi la sfoglia si scioglie.
C|worried Ugo… mi si sta staccando l'elmo.
U E poi c'è chi lo spezza in due e ne offre metà.
C|curious Metà? E a chi?
U A chi ha dimenticato di fare colazione.
C Per Giove. Questa è la squadra più coraggiosa.
U Da Dantès i cornetti ci sono giorno e notte. Tu da dove cominci?
C|whining Da un altro, per favore!
""","Le tre squadre sono un gioco. Un cornetto inzuppato a lungo perde la croccantezza."),
("30","Mer 30 dicembre · Cacio e pepe senza grumi","""
U Cacio e pepe. Tre ingredienti. E un cornetto è riuscito a sbagliarli tutti.
C Ave Ugo! Cacio e pepe pronta! È venuta… robusta.
U Quello è un sasso.
C È pecorino fortificato!
Z|teasing Cornelio mio, con quello ci ripari le mura di Roma.
U L'errore è uno solo: il fuoco. Il pecorino troppo caldo fa i grumi.
U Uno: il pepe si tosta in padella, da solo.
U Due: pecorino grattugiato fino e acqua di cottura tiepida. Poca alla volta.
Z Deve diventare una crema. Non una zuppa, non il cemento.
U Tre: padella fuori dal fuoco. Pasta, crema, e si gira veloce.
C Girare veloce? È il mio addestramento!
Z|shouting Piano, che decolli!
C|amazed È liscia! Ugo, è liscia come uno scudo!
U Zero panna. Zero burro.
Z|laughs_softly E zero avanzi.
U Il mercoledì è romano, alla tavola calda di Dantès, sulla Nettunense.
""","Sì: con il calore eccessivo le proteine del pecorino si aggregano e fanno i grumi. Acqua di cottura ricca di amido, non bollente, e padella fuori dal fuoco aiutano la crema."),
("31","Gio 31 dicembre · Le lenticchie della fortuna","""
U Ultimo giorno dell'anno. E un cornetto sta contando le lenticchie.
C|whispers Quattrocentododici, quattrocentotredici… zia, non parlarmi!
Z|teasing Cornelio, le lenticchie si mangiano. Non si contano.
C Ma ogni lenticchia è una moneta! Lo dicevano i Romani!
U Si racconta che le regalassero in un sacchetto, come augurio.
U La forma ricorda una monetina. Più ne mangi, più fortuna porta.
C Allora le mangio tutte. Divento imperatore!
Z|sighs È già al terzo piatto.
C|tired Ugo… mi sento ricchissimo. E molto pesante.
U La fortuna, a volte, è alzarsi da tavola in tempo.
Z|excited Zitti tutti! Ci siamo!
C|shouting Tre! Due! Uno!
Z|happy Buon anno, ragazzi miei!
U Buon anno. Il primo caffè lo offro io.
C|amazed Offri tu? Allora le lenticchie funzionano davvero!
U Quando gli altri chiudono, noi accendiamo le luci. Buon duemilaventisette da Dantès.
""","La tradizione delle lenticchie come augurio di soldi c'è; l'origine romana (il sacchetto regalato) è un racconto popolare, per questo Ugo dice «si racconta»."),
("g01","Ven 1 gennaio · I buoni propositi di Cornelio","""
U Primo gennaio. Un cornetto ha scritto i buoni propositi.
C Tutti scolpiti nel marmo! Così non si cancellano!
C Uno: sveglia all'alba, tutti i giorni.
U È mezzogiorno.
C Due: cento flessioni prima di colazione.
U Quante ne hai fatte?
C|embarrassed Ho fatto… colazione.
C Tre: non rubare più la schiuma dei cappuccini!
U Hai i baffi.
C|embarrassed È… neve.
U Un consiglio, Cornelio. I propositi piccoli durano. Quelli di marmo cadono.
C|sad E allora quale tengo?
U Uno solo. Cinque minuti al giorno, per un caffè con qualcuno a cui vuoi bene.
C|softly Anche con te?
U Siediti.
C|moved Ugo… questo è il proposito più bello dell'Impero.
U Il primo caffè dell'anno si prende in compagnia. Buon anno da Dantès.
""","È una scenetta, nessuna informazione da verificare."),
("g02","Sab 2 gennaio · In Italia non esiste «un caffè»","""
U In Italia dici «un caffè». E non hai ancora detto niente.
C Ugo, oggi le ordinazioni le prendo io! Tavoletta pronta!
U Uno ristretto, uno lungo, uno macchiato caldo.
C Ristretto, lungo, macchiato… facile!
U Uno macchiato freddo. Uno al vetro. Uno in tazza grande.
C|confused In tazza grande? Ma il caffè è piccolo!
U Non si chiede.
U Un decaffeinato, un orzo, un ginseng. E uno «come lo fai tu».
C|confused E tu come lo fai?
U Dipende da chi lo chiede.
C|panicking Aiuto! La tavoletta è finita! Era più facile conquistare la Gallia!
U Il trucco del mestiere: guarda la persona, non la tazzina.
U Chi ha fretta, ristretto. Chi vuole parlare, lungo. Chi sbadiglia, doppio.
C|yawns E io?
U Latte caldo. E a nanna.
C|whining Ma sono un legionario!
U Con il cacao sopra.
C|happy Affare fatto.
U E tu, come lo prendi? Da Dantès ce lo ricordiamo.
""","Sono i modi più comuni di ordinare il caffè al bar in Italia. L'abbinamento persona-caffè è una battuta."),
("g03","Dom 3 gennaio · Il maritozzo e l'anello","""
U Domenica. Oggi si parla del dolce più romantico di Roma.
Z|flattered Finalmente qualcuno che se ne intende.
C|curious Zia, ma è vero che il nome viene da «marito»?
Z Si racconta che i fidanzati lo regalassero alle ragazze. Maritozzo: quasi marito.
U E dentro, a volte, ci nascondevano un anello.
C Un anello? Nella panna? All'attacco!
Z|shouting Cornelio! Non in pubblico!
C L'ho trovato! Ah, no. È un'uvetta.
U Ora la parte difficile: mangiarlo senza sporcarsi il naso.
C Un legionario attacca frontalmente!
U Errore numero uno.
Z Si parte dal bordo, a piccoli morsi. E la panna si spinge piano verso il centro.
C|curious Fatto! Ugo, ho ancora la panna sul naso?
U Sul naso, sull'elmo e sul mantello.
Z|laughs_softly Allora è un maritozzo fatto bene.
U Il maritozzo con la panna è da Dantès. Ai tovaglioli pensiamo noi.
""","L'origine del nome da «marito», il dono tra fidanzati e l'anello nascosto sono la tradizione popolare romana: per questo la zia dice «si racconta»."),
("g04","Lun 4 gennaio · La zia è la Befana?","""
U Tra due notti arriva la Befana. E un cornetto sta indagando.
C|whispers Ugo, ho le prove. La zia… è la Befana.
U Sentiamo.
C|whispers Esce di notte. Ha la scopa. E lascia dolci dappertutto!
U È una fornaia, Cornelio.
C È proprio quello che direbbe una Befana!
Z|stern Cornelio! Perché c'è una calza appesa alla macchina del caffè?
C|embarrassed È una trappola! Cioè… una decorazione.
Z|teasing È un calzino. E ha pure un buco.
U Quest'anno sei stato buono?
C Buonissimo! Ho mangiato solo la schiuma, le lenticchie e dodici bomboloni.
Z|teasing Allora, carbone.
C|crying No! Il carbone no! Aspetta… è dolce!
U È zucchero. Quello della Befana si mangia.
C|whispers Zia… sei tu, vero?
Z|softly Dormi, tesoro. La Befana passa solo se dormi.
U La scopa è sparita. Io non ho visto niente.
U Se passa da Dantès, trova la luce accesa. E un caffè caldo.
""","Sì: il carbone dolce della Befana è fatto di zucchero e albume, con colorante nero."),
]
voci=[];md=["# Reel di Ugo e Cornelio · 29 dicembre - 4 gennaio\n","Sette scenette nuove nello stile dei reel 22-28: solo Ugo, Cornelio e zia Maritozza, nessun sottotitolo, pillola «h24 Dantès Cafè» in alto. Voci ElevenLabs (Eleven v4), le stesse dei reel precedenti.\n"]
for rid,tit,txt,vero in R:
    md+=[f"## {tit}\n","```"]
    for n,l in enumerate(txt.strip().split("\n"),1):
        a,s=l.split(" ",1); k=a[0]; tag=T[k]
        if "|" in a:
            tag=a.split("|")[1].replace("_"," ")
        if k=="Z": tag+=", strong Roman accent"
        voci.append((rid,n,k,tag,s)); md.append(f"{V[k][0]}: {s}")
    md+=["```\n",f"**È vero?** {vero}\n"]
json.dump([{"reel":r,"codice":f"R{r}-{n:02d}","chi":V[k][0],"voice_id":V[k][1],"testo":s,"prompt":f"[{t}] {s}"} for r,n,k,t,s in voci],open(Path(__file__).parent/"voci.json","w"),ensure_ascii=False,indent=1)
(Path(__file__).parent/"COPIONI.md").write_text("\n".join(md))
