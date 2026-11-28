// Sintetiza a trilha e os efeitos sonoros do vídeo, sem arquivo de som de terceiros (tudo gerado por código).
// Uso: node video/sons.mjs <sons.json do gravador> <pasta de saída> [duração em s]
// Gera musica.wav (pad e dedilhado suaves, que a mixagem abaixa sob a voz) e efeitos.wav (cada efeito na hora
// marcada pelo palco: whoosh, pop, brilho, polaroid, toque, mensagem, check, final). 44,1 kHz, mono, 16 bits.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [arqSons, saida, durArg] = process.argv.slice(2);
const SR = 44100;
const marcas = JSON.parse(readFileSync(arqSons, 'utf8'));
const DUR = Number(durArg || 55);
mkdirSync(saida, { recursive: true });
const N = Math.ceil(DUR * SR);
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// gerador de ruído determinístico (o vídeo sai igual a cada vez)
let semente = 7;
const ruido = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 2 ** 31 - 1; };

function grava(nome, buf) {
  const dados = Buffer.alloc(44 + buf.length * 2);
  dados.write('RIFF', 0); dados.writeUInt32LE(36 + buf.length * 2, 4); dados.write('WAVE', 8);
  dados.write('fmt ', 12); dados.writeUInt32LE(16, 16); dados.writeUInt16LE(1, 20); dados.writeUInt16LE(1, 22);
  dados.writeUInt32LE(SR, 24); dados.writeUInt32LE(SR * 2, 28); dados.writeUInt16LE(2, 32); dados.writeUInt16LE(16, 34);
  dados.write('data', 36); dados.writeUInt32LE(buf.length * 2, 40);
  for (let i = 0; i < buf.length; i++) dados.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * 32767))), 44 + i * 2);
  writeFileSync(join(saida, nome), dados);
}

// ---------- música: pad com acordes e um dedilhado, em Fá maior, calma ----------
const musica = new Float32Array(N);
const ACORDES = [
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 59, 62], // Em7
  [50, 53, 57, 60], // Dm7
  [48, 52, 55, 59], // Cmaj7
];
const COMPASSO = 3.4; // segundos por acorde
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const k = Math.floor(t / COMPASSO);
  const dentro = t - k * COMPASSO;
  let v = 0;
  // cada acorde entra devagar e cruza com o anterior
  for (const [idx, peso] of [[k, Math.min(1, dentro / 1.2)], [k - 1, Math.max(0, 1 - dentro / 1.2)]]) {
    if (idx < 0 || peso <= 0) continue;
    for (const nota of ACORDES[idx % ACORDES.length]) {
      const f = hz(nota);
      v += peso * (Math.sin(TAU * f * t) + 0.6 * Math.sin(TAU * f * 1.004 * t) + 0.12 * Math.sin(TAU * f * 2 * t));
    }
  }
  const lfo = 0.85 + 0.15 * Math.sin(TAU * 0.25 * t);
  musica[i] = v * 0.012 * lfo;
}
// dedilhado: notas do acorde subindo, uma a cada 0,425 s, com decaimento de corda
const PASSO = COMPASSO / 8;
for (let n = 0; n * PASSO < DUR - 1; n++) {
  const t0 = n * PASSO;
  const acorde = ACORDES[Math.floor(t0 / COMPASSO) % ACORDES.length];
  const ordem = [0, 1, 2, 3, 2, 1, 3, 2];
  const nota = acorde[ordem[n % 8]] + 12;
  const f = hz(nota);
  const ini = Math.floor(t0 * SR);
  for (let j = 0; j < SR * 1.4 && ini + j < N; j++) {
    const t = j / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 3.2);
    musica[ini + j] += env * 0.05 * (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * f * 2 * t) + 0.08 * Math.sin(TAU * f * 3 * t));
  }
}
// passa-baixas suave, entrada em 1,5 s e saída nos 3 s finais
let lp = 0;
for (let i = 0; i < N; i++) {
  lp += (musica[i] - lp) * 0.18;
  const t = i / SR;
  const fade = Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (DUR - t) / 3));
  musica[i] = lp * fade;
}

// ---------- efeitos ----------
const efeitos = new Float32Array(N);
const soma = (t0, len, fn) => {
  const ini = Math.floor(t0 * SR);
  for (let j = 0; j < len * SR && ini + j < N; j++) if (ini + j >= 0) efeitos[ini + j] += fn(j / SR);
};

function whoosh(t0, dur, vol) {
  let y = 0;
  soma(t0 - dur * 0.6, dur, (t) => {
    const p = t / dur;
    const corte = 0.02 + 0.25 * Math.sin(Math.PI * p); // abre e fecha o filtro: o "vuuush"
    y += (ruido() - y) * corte;
    return y * vol * Math.sin(Math.PI * p) ** 2;
  });
}
const sino = (t0, notas, vol, dec, atraso = 0) =>
  notas.forEach((m, k) => soma(t0 + k * atraso, 2.2, (t) => vol * Math.min(1, t / 0.003) * Math.exp(-t * dec) * (Math.sin(TAU * hz(m) * t) + 0.3 * Math.sin(TAU * hz(m) * 2.01 * t))));

const SONS = {
  musica: () => {},
  whoosh: (t) => whoosh(t, 0.75, 0.55),
  'whoosh-leve': (t) => whoosh(t, 0.55, 0.3),
  pop: (t) => soma(t, 0.18, (x) => 0.32 * Math.exp(-x * 28) * Math.sin(TAU * (520 + 900 * Math.exp(-x * 30)) * x)),
  brilho: (t) => {
    sino(t, [84, 88, 91, 96, 100], 0.05, 3.2, 0.06);
    let y = 0;
    soma(t, 1.2, (x) => { y = ruido() - y * 0.6; return y * 0.03 * Math.exp(-x * 3) * Math.sin(Math.PI * Math.min(1, x / 1.2)); });
  },
  polaroid: (t) => {
    soma(t, 0.25, (x) => 0.35 * Math.exp(-x * 26) * Math.sin(TAU * 130 * x));
    let y = 0;
    soma(t, 0.08, (x) => { y += (ruido() - y) * 0.5; return y * 0.12 * Math.exp(-x * 60); });
  },
  toque: (t) => { let y = 0; soma(t, 0.03, (x) => { const r = ruido(); const v = r - y; y = r; return v * 0.12 * Math.exp(-x * 160); }); },
  mensagem: (t) => { sino(t, [84], 0.14, 9); sino(t + 0.11, [91], 0.14, 7); },
  check: (t) => sino(t, [88, 100], 0.09, 6),
  final: (t) => {
    sino(t, [65, 69, 72, 76, 79], 0.05, 0.9, 0.05);
    sino(t + 0.25, [84, 88, 91, 96], 0.04, 2.4, 0.07);
  },
};

const faltando = new Set();
for (const [t, nome] of marcas) (SONS[nome] ?? (() => faltando.add(nome)))(t);
if (faltando.size) console.log('sem som para:', [...faltando].join(', '));

grava('musica.wav', musica);
grava('efeitos.wav', efeitos);
console.log(`ok: ${marcas.length} marcas, ${DUR} s`);
