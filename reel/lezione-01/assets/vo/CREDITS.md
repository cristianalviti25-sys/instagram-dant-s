# Crediti della voce

Le voci di Ugo e Cornelio sono fatte in locale con **Piper** (programma libero di sintesi vocale, pacchetto `piper-tts`, licenza GPL-3.0: riguarda il programma, non l'audio che produce) e la voce italiana **«Riccardo»** (`it_IT-riccardo-x_low`, dal catalogo rhasspy/piper-voices; qui scaricata dalla release «tts-models» di sherpa-onnx, che la ripubblica).

- Riccardo è addestrata da zero sul **M-AILABS Speech Dataset** (parte italiana), fatto di audiolibri di LibriVox, che sono di pubblico dominio: <https://www.caito.de/2019/01/03/the-m-ailabs-speech-dataset/>. Le schede del dataset lo danno con una licenza permissiva in stile BSD: chi rifà le voci per altri usi può ricontrollarla a quel link.
- La pronuncia viene da espeak-ng (anche lui GPL), che Piper usa per trasformare il testo in fonemi.
- Cornelio è la stessa voce alzata di 3,5 semitoni con Rubber Band (in ffmpeg), timbro conservato.

Il timbro di base è quello del lettore degli audiolibri su cui il modello è addestrato (registrazioni LibriVox di pubblico dominio); per questo reel non è stata clonata nessuna voce.
