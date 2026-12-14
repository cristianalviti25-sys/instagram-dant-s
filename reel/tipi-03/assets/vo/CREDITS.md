# Crediti della voce

Le voci sono fatte su **ElevenLabs** dall'account del bar:

- **Cornelio**: voce «Antonio Farina»
- **Ugo**: voce «Chris Basetta»
- **La persona del turno di notte**: voce «Raf - Warm, Conversational»

Gli originali, un file per battuta, sono in `elevenlabs/`. Da lì vengono i file `*.wav` di ogni battuta (silenzi tolti, stesso volume, un trattamento leggero) e `narration.wav`, tutte le battute in fila con le pause di `lines.json`.

Licenza: con il piano gratuito ElevenLabs permette solo usi non commerciali, citando ElevenLabs. Il reel è pubblicità del bar, quindi serve un piano a pagamento (dallo Starter in su), attivo quando le voci vengono generate.

I tempi delle parole, che muovono sottotitoli e bocche, li trova in locale **Parakeet TDT 0.6b v3** (riconoscimento vocale di NVIDIA, licenza CC-BY-4.0), con sherpa-onnx. Sono in `../../transcript.json`.
