# Come si prepara la giornata

Quando il titolare chiede «piano di oggi» (o «prepara la giornata»), Claude segue queste regole.

## Prepara la settimana (regola permanente del titolare, 27 dicembre 2026)

Quando il titolare dice «prepara la settimana», Claude fa **tutto questo da solo, senza chiedere conferme**:

1. **Foto e video:** sceglie fra il materiale nuovo e quello tenuto da parte (`FOTO-USATE.md`), prepara le grafiche e scrive un `giorno-NN/PIANO.md` al giorno con orari e didascalie, più `SETTIMANA-GG-GG.md`. Non serve usare tutto: **quello che avanza passa alla settimana dopo**.
2. **Reel di Ugo e Cornelio, uno al giorno:** scenette nuove, mai già registrate (guardare i `COPIONI.md` in `reel/settimana-*`), voci con ElevenLabs via MCP (consenso ai crediti già dato; mai rilanciare una voce già generata), animazione con `reel/cartone/`, montaggio, **copertina** e didascalia. Tutto in `reel/settimana-GG-GG/`.
3. **Storie in evidenza:** aggiorna `storie-in-evidenza/PIANO.md` e scrive cosa mettere in ogni cerchio.
4. **App (artifact «Plancia personale»):** pubblica lì tutta la settimana, ordinata per giorno: foto e video da scaricare, didascalie da copiare, reel con la copertina accanto, evidenze. Strumenti in `strumenti/app/` (`calendario.py`, `file.py`, `evidenze.py`). Le spunte già messe non si toccano.
   - **Settimana nuova, app pulita:** si tolgono dall'app tutte le foto e tutti i video della settimana precedente (restano nel repository), poi si caricano i nuovi.
   - **Sempre massima qualità:** foto e video originali, mai copie leggere. Solo se un reel supera i 32 MB per file si ricodifica senza perdita visibile (lo fa `file.py`).
5. **Consegna:** commit e push, poi un messaggio breve con cosa è pronto, cosa avanza e le poche cose da confermare.

**Tabacchi nelle foto:** se la foto è bella si mette nel piano e nell'app lo stesso, segnalandolo: ci pensa il titolare a non farli vedere quando pubblica.

**Stesse persone, stesso giorno:** foto della stessa serata o delle stesse persone non si mettono in giorni diversi.

I limiti di legge e di buon senso restano: alcol sempre con l'avviso, clienti solo con il consenso oppure con il volto oscurato (`strumenti/oscura_volti.py`).

## Limiti

- **Post:** al massimo 1 al giorno (va bene anche un carosello).
- **Storie:** da 3 a 6 al giorno.
- **Reel:** 1 al giorno della serie di Ugo e Cornelio, lo prepara Claude (video, copertina e didascalia) e lo carica il titolare. È nel piano e nell'app.

## Materiale

- **Foto:** quelle caricate in `foto-dal-telefono/`. **Ogni foto e ogni video si usa una volta sola**, in un solo post o in una sola storia, mai di nuovo nei giorni dopo (nemmeno un altro pezzo dello stesso video). Fra scatti quasi uguali se ne usa uno solo. Prima di scegliere si guarda `FOTO-USATE.md` e dopo lo si aggiorna. Le copie identiche si trovano con `strumenti/doppioni.py`.
- **Anche le grafiche e i sondaggi non si ripetono:** lo stesso augurio o la stessa domanda esce una volta sola.
- Per ogni foto scelta Claude decide se va nel post o in una storia e se va ritoccata (taglio, luce, colori, testo sopra).
- **Video:** li gestisce il titolare. A ogni piano Claude **chiede se servono video** e, per ognuno, spiega com'è il video ideale, così il titolare lo carica se ce l'ha:
  - cosa si vede e in quale bar;
  - durata (per una storia 5-15 secondi);
  - formato verticale 9:16, telefono fermo, 1080p a 30 fps;
  - luce e momento della giornata;
  - se serve l'audio originale o no.
- **Video mandati in chat:** arrivano compressi e servono **solo come anteprima**. Claude non li modifica e non prepara file: nel piano scrive soltanto **quando** e **come** pubblicarli, e il titolare li carica dal telefono con l'originale. Per ogni video indica:
  - se va in storia, in un post o in un reel, e a che ora;
  - dove tagliarlo, se serve (da secondo a secondo), usando l'editor di Instagram;
  - testo da scrivere sopra, adesivi (sondaggio, domande, posizione), musica o audio originale;
  - didascalia e copertina, se è un post o un reel;
  - cosa non deve vedersi (tabacchi, gratta e vinci, slot, alcol senza avviso) e come evitarlo con lo zoom o il ritaglio dell'app.
- **Contenuti digitali:** in ogni piano Claude propone anche storie fatte interamente da lui (grafiche, sondaggi, quiz, curiosità, citazioni, conti alla rovescia, auguri), nello stile Dantès. Sono **proposte**: il titolare valuta se usarle.
- **Niente adesivo Quiz:** il titolare non ce l'ha su Instagram. Le domande con una risposta giusta si fanno con l'adesivo Sondaggio, e qualche ora dopo esce una storia con la risposta.

## Per ogni storia

Immagine pronta 1080 × 1920, ora di pubblicazione e cosa aggiungere nell'app: testo, sondaggio, box domande, posizione o musica.

## Per il post

Immagini pronte 1080 × 1350, ora di pubblicazione, didascalia con hashtag e luogo.

## Sempre

- Rispondere in italiano, con il piano in `piano-editoriale/giorno-NN/PIANO.md` e le immagini nella stessa cartella.
- Mai tabacchi e slot.
- Alcol sempre con «bevi responsabilmente» e «se guidi, non bere».
- Clienti riconoscibili solo con il loro permesso.
- Stile Dantès: colori #0B0810, #FF4DB8, #F3A6D3, #45E6FF, #FFB547, #A77BFF, #FFF6EC; font Chewy, Tilt Neon, Outfit; claim «Quando gli altri chiudono, noi accendiamo le luci.»
