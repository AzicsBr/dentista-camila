// Gera as fotos do site a partir de fonte/originais, no tamanho em que aparecem (rode da raiz: node fonte/fotos.mjs).
//   cards e polaroids: 520 px de largura (aparecem com até ~680 px reais; 520 em DPR 2-3 continua nítido), WebP q80
//   hero: AVIF q60 ao lado do WebP (o <picture> do hero.html escolhe); o WebP fica como reserva
//   sobre: AVIF q55 ao lado do WebP
// Os cortes repetem os que foram aprovados na conversa com o Augusto (região de cada foto).
// Precisa do sharp: npm install -D -E sharp@0.35.5
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const sharp = createRequire(process.cwd() + '/package.json')('sharp');
const O = 'fonte/originais/';
mkdirSync('public/img/mural', { recursive: true });
mkdirSync('public/img/tratamentos', { recursive: true });

const webp = (img) => img.webp({ quality: 80, effort: 6 });

// [origem, destino, corte (left, top, width, height) ou null para cover quadrado, quadrado?]
const QUADRADAS = [
  ['antes-depois.webp', 'mural/mural-labios-antes-depois.webp', null],
  ['labios.png', 'mural/mural-labios.webp', null],
  ['perfiloplastia.webp', 'mural/mural-perfiloplastia.webp', { left: 60, top: 154, width: 1100, height: 1100 }],
  ['bioestimulador.webp', 'tratamentos/bioestimulador.webp', { left: 0, top: 230, width: 1122, height: 1122 }],
  ['odontologia.webp', 'tratamentos/odontologia.webp', { left: 180, top: 170, width: 900, height: 900 }],
];

for (const [origem, destino, corte] of QUADRADAS) {
  let img = sharp(O + origem);
  if (corte) img = img.extract(corte);
  const info = await webp(img.resize(520, 520, { fit: 'cover' })).toFile('public/img/' + destino);
  console.log(destino, info.width, info.height, Math.round(info.size / 1024) + ' KB');
}

// botox: vertical, sem corte (Depois em cima, Antes embaixo)
const botox = await webp(sharp(O + 'botox-antes-depois.webp').resize({ width: 520 })).toFile('public/img/mural/mural-botox-7-dias.webp');
console.log('mural/mural-botox-7-dias.webp', botox.width, botox.height, Math.round(botox.size / 1024) + ' KB');

// hero: o camila.webp já tem o espelho e o bordado coberto; o AVIF sai dele
const hero = await sharp('public/img/camila.webp').avif({ quality: 60, effort: 9 }).toFile('public/img/camila.avif');
console.log('camila.avif', Math.round(hero.size / 1024) + ' KB');

const sobre = await sharp('public/img/sobre.webp').avif({ quality: 55, effort: 9 }).toFile('public/img/sobre.avif');
console.log('sobre.avif', Math.round(sobre.size / 1024) + ' KB');
