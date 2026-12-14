# Crediti della voce

Le voci di Ugo e Cornelio sono fatte su **ElevenLabs**, con il modello **Eleven v4**, dall'account del bar:

- **Ugo**: voce «Chris Basetta»
- **Cornelio**: voce «Antonio Farina»

Gli originali, un file per battuta, sono in `elevenlabs/`. Il resto lo fa `tools/voice_files.py`:
- toglie i silenzi all'inizio e alla fine;
- porta tutte le battute allo stesso volume;
- aggiunge un trattamento leggero (equalizzazione, de-esser, compressione, una stanza piccola);
- sulla prima battuta di Cornelio mette l'effetto «soffocato nella schiuma».

Licenza: con il piano gratuito ElevenLabs permette solo usi non commerciali, citando ElevenLabs. Il reel è pubblicità del bar, quindi serve un piano a pagamento (dallo Starter in su), attivo quando le voci vengono generate.

I tempi delle parole, che muovono sottotitoli e bocche, li trova in locale **Parakeet TDT 0.6b v3** (riconoscimento vocale di NVIDIA, licenza CC-BY-4.0), con sherpa-onnx (`tools/align_words.py`). Sono in `elevenlabs/words.json`.

## Le voci di prima

Prima di ElevenLabs le voci erano fatte in locale con **Piper** e la voce italiana «Riccardo» (`it_IT-riccardo-x_low`). Si rifanno con `tools/voice_it.py`.
- Riccardo è addestrata sugli audiolibri LibriVox di pubblico dominio del M-AILABS Speech Dataset.
- Cornelio era la stessa voce alzata di 3,5 semitoni con Rubber Band.
