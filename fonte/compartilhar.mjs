// Gera a imagem de prévia do link (WhatsApp, Instagram, Google: public/og.jpg, 1200 × 630) e os ícones em PNG
// (apple-touch-icon 180 e favicon 32). Rode da raiz: node fonte/compartilhar.mjs
import { createRequire } from 'node:module';
const sharp = createRequire(process.cwd() + '/package.json')('sharp');

const W = 1200, H = 630;
const fundo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6efe8"/><stop offset="1" stop-color="#eddccf"/></linearGradient>
    <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d3a8" stop-opacity=".55"/><stop offset=".8" stop-color="#faf5ef" stop-opacity=".2"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#f)"/>
  <path d="M90 ${H} V250 a190 190 0 0 1 380 0 V${H}" fill="url(#a)" stroke="#b8955a" stroke-opacity=".5" stroke-width="2"/>
  <text x="640" y="200" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="44" fill="#8a6a35">Dra.</text>
  <text x="636" y="320" font-family="Georgia, 'Times New Roman', serif" font-size="118" fill="#2a211c">Camila</text>
  <text x="640" y="400" font-family="Georgia, 'Times New Roman', serif" font-size="62" fill="#2a211c">Costa Borba</text>
  <text x="642" y="464" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="4" fill="#5a4a40">CIRURGIÃ-DENTISTA</text>
  <text x="642" y="500" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="4" fill="#5a4a40">HARMONIZAÇÃO OROFACIAL</text>
  <text x="642" y="548" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="4" fill="#8a6a35">CRO-MG 80809</text>
</svg>`);
const foto = await sharp('public/img/camila.webp').resize({ height: 600 }).toBuffer();
const og = await sharp(fundo).composite([{ input: foto, left: 20, top: 30 }]).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og.jpg');
console.log('og.jpg', og.width, og.height, Math.round(og.size / 1024) + ' KB');

const icone = await sharp('public/favicon.svg', { density: 400 });
console.log('apple-touch-icon', (await icone.clone().resize(180, 180).png().toFile('public/apple-touch-icon.png')).size);
console.log('favicon-32', (await icone.clone().resize(32, 32).png().toFile('public/favicon-32.png')).size);
