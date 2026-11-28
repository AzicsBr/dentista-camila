# Roteiro de narração · vídeo de apresentação da Dra. Camila

Vídeo vertical (1080 × 1920, 30 fps) de até 60 s, gravado do site no celular, com uma passada rápida no desktop no
fim. Primeiro sai a narração (ElevenLabs); depois a tela é gravada no tempo de cada fala e os dois são juntados.

## Texto corrido (colar no ElevenLabs)

As reticências e as quebras de linha viram pausas. Lido num ritmo calmo, dá uns 52 a 56 s. Se passar de 60 s,
aumente um pouco a velocidade da voz ou corte o que está entre colchetes.

```
Essa é uma prévia do site da Doutora Camila Costa Borba...

Quem entra é recebido pelo monograma dela se desenhando em dourado.

Na entrada, o nome com um brilho, a foto, e os tratamentos passando logo embaixo.

Ao rolar, a foto e o nome se abrem... e começa o Sobre.

Em Tratamentos, cada procedimento atravessa a tela: bioestimulador, botox, preenchimento [e perfiloplastia].

Nos Resultados, os antes e depois de verdade, como fotos reveladas.

Nos depoimentos, a Doutora convida as pacientes a avaliarem com a conta Google... e ela esconde o que não quiser mostrar.

No fim, o contato: endereço, como chegar, e o WhatsApp já com a mensagem pronta.

E pelo painel, ela mesma troca fotos, horários e textos, do celular.

No computador, o mesmo site se adapta à tela grande.

Site feito pela Ázics.
```

"Ázics", com acento, só para a voz pronunciar certo; na tela fica "Azics".

## Fala por trecho (guia para gravar a tela)

Os tempos são estimados; os exatos saem do áudio gerado e viram a legenda `.srt`.

| trecho | o que aparece na tela | fala |
|---|---|---|
| ~0–3 s | começo da abertura | Essa é uma prévia do site da Doutora Camila Costa Borba. |
| ~3–7 s | o CB e o dente se montando | Quem entra é recebido pelo monograma dela se desenhando em dourado. |
| ~7–13 s | hero com o brilho e as faixas claras | Na entrada, o nome com um brilho, a foto, e os tratamentos passando logo embaixo. |
| ~13–18 s | foto e texto se afastando, Sobre | Ao rolar, a foto e o nome se abrem, e começa o Sobre. |
| ~18–25 s | cards atravessando HARMONIA | Em Tratamentos, cada procedimento atravessa a tela: bioestimulador, botox, preenchimento e perfiloplastia. |
| ~25–30 s | polaroids caindo | Nos Resultados, os antes e depois de verdade, como fotos reveladas. |
| ~30–37 s | cards de avaliação deslizando | Nos depoimentos, a Doutora convida as pacientes a avaliarem com a conta Google, e ela esconde o que não quiser mostrar. |
| ~37–43 s | ficha imprimindo, CAMILA subindo | No fim, o contato: endereço, como chegar, e o WhatsApp já com a mensagem pronta. |
| ~43–47 s | cartão do painel | E pelo painel, ela mesma troca fotos, horários e textos, do celular. |
| ~47–52 s | o site no desktop, rolando | No computador, o mesmo site se adapta à tela grande. |
| ~52–55 s | cartão final com a Azics | Site feito pela Azics. |

## Depois de gerar

Salve o áudio como `video/narracao.mp3` e avise: os tempos de cada fala saem do áudio, a tela é gravada no mesmo
ritmo e os dois são juntados no `.mp4` final.

## Como o vídeo foi feito (para regravar)

- Narração: `video/narracao.mp3` (voz Hope, 52,3 s). O começo de cada fala, medido com o `silencedetect` do ffmpeg,
  está no objeto `T` de `video/palco.html`.
- Palco: `video/palco.html` roda o site de verdade num celular (e num monitor no fim), com cartão de abertura,
  câmera aproximando o brilho do nome, cartões por cima (moderação de avaliações, mensagem pronta, painel) e
  cartão final da Azics. Sem legendas.
- Gravação: com o `npm run dev` rodando (porta 5194), numa pasta à parte com `npm install -E playwright-core@1.65.0`
  e cópias de `gravar-quadros.mjs` e `relogio.js`: `node gravar-quadros.mjs quadros 30` (1080 × 1920, 30 fps, e
  `quadros/sons.json` com a hora de cada efeito).
- Sons: `node video/sons.mjs quadros/sons.json audio 54.5` gera `musica.wav` (pad e dedilhado em Fá) e
  `efeitos.wav` (whoosh, pop, brilho, polaroid, toque, mensagem, check, final), tudo sintetizado por código.
- Mixagem e vídeo (a música abaixa sob a voz e o volume final fica em ~-14 LUFS):

```powershell
ffmpeg -i video/narracao.mp3 -i audio/musica.wav -i audio/efeitos.wav -filter_complex "[0:a]aresample=44100,aformat=channel_layouts=mono,asplit=2[voz][chave];[1:a]volume=1.5[mus];[mus][chave]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=400[musd];[voz][musd][2:a]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11[out]" -map "[out]" -ar 48000 -ac 2 audio/mix.wav
```

```powershell
ffmpeg -framerate 30 -i quadros/q%05d.jpg -i audio/mix.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart video/saida/dra-camila-apresentacao.mp4
```
