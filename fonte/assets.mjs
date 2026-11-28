// Converte os PNG (ou JPG) de fonte/ para os WebP de public/img/, no tamanho que o site usa. Rode da raiz do projeto:
//   node arquivos/fonte/assets.mjs [nome...] [--sem-recorte]
// O destino sai do nome do arquivo, então prato, hora ou polaroid nova entra sem mexer aqui:
//   barca, hashi, pratinho, shoyu, combinado   recortes (fundo transparente), em public/img/
//   recorte-<nome>                             recorte novo do hero, 800 px, em public/img/<nome>.webp
//   prato-<nome>                               card do cardápio 800 × 800 + miniatura das faixas 200 × 200 (mini/<nome>)
//   <hh>h-<nome> (06h-peixe, 19h-forno...)     foto vertical do dia, 960 × 1200, em dia/
//   mural-<nome>                               polaroid 800 × 800, em mural/
//   panorama                                   a foto larga do salão (3:1), na largura original
// Recortes passam antes pelo recorte.swift ao lado deste script (Vision, macOS 14+); com --sem-recorte (ou fora do
// macOS), o arquivo já precisa vir com o fundo transparente. Precisa do sharp: npm install -D -E sharp@0.35.5
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const carrega = (dir) => { try { return createRequire(join(dir, 'package.json'))('sharp'); } catch { return null; } };
const raizGit = () => { try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const sharp = carrega(process.cwd()) ?? carrega(raizGit() ?? process.cwd());
if (!sharp) throw new Error('falta o sharp: npm install -D -E sharp@0.35.5');
const recorteSwift = new URL('./recorte.swift', import.meta.url).pathname;
const semRecorte = process.argv.includes('--sem-recorte') || process.platform !== 'darwin';

const RECORTES = { barca: 1600, hashi: 800, pratinho: 700, shoyu: 600, combinado: 1600 };
const arquivos = existsSync('fonte') ? readdirSync('fonte').filter((f) => /\.(png|jpe?g|webp)$/i.test(f)) : [];
if (!arquivos.length) throw new Error('nada em fonte/: salve as imagens em fonte/<nome>.png, na raiz do projeto');
const caminho = Object.fromEntries(arquivos.map((f) => [f.replace(/\.[^.]+$/, ''), `fonte/${f}`]));
const nomes = Object.keys(caminho);

// [nome, destino, largura, altura]
const recortes = [
  ...nomes.filter((n) => n in RECORTES).map((n) => [n, n, RECORTES[n]]),
  ...nomes.filter((n) => n.startsWith('recorte-')).map((n) => [n, n.slice(8), 800]),
];
const fotos = [
  ...nomes.filter((n) => /^\d{2}h-/.test(n)).map((n) => [n, `dia/${n}`, 960, 1200]),
  ...nomes.filter((n) => n.startsWith('prato-')).map((n) => [n, `cardapio/${n}`, 800, 800]),
  ...nomes.filter((n) => n.startsWith('mural-')).map((n) => [n, `mural/${n}`, 800, 800]),
];

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const quer = (n) => !pedidos.length || pedidos.includes(n);
const fonte = (n) => caminho[n];
const saida = (p) => { const f = `public/img/${p}.webp`; mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); return f; };

for (const [nome, destino, largura] of recortes) {
  if (!quer(nome)) continue;
  let tmp = fonte(nome);
  if (!semRecorte) {
    tmp = join(tmpdir(), `recorte-${nome}.png`);
    execFileSync('swift', [recorteSwift, fonte(nome), tmp], { stdio: 'ignore' });
  }
  const buf = await sharp(tmp).trim({ threshold: 1 }).toBuffer();
  await sharp(buf).resize({ width: largura, withoutEnlargement: true }).webp({ quality: 84, alphaQuality: 90 }).toFile(saida(destino));
  console.log('recorte', nome, '→', saida(destino));
}

for (const [nome, destino, w, h] of fotos) {
  if (!quer(nome)) continue;
  await sharp(fonte(nome)).resize(w, h, { fit: 'cover' }).webp({ quality: 80 }).toFile(saida(destino));
  if (nome.startsWith('prato-')) await sharp(fonte(nome)).resize(200, 200, { fit: 'cover' }).webp({ quality: 76 }).toFile(saida(`mini/${nome.slice(6)}`));
  console.log('foto', nome, '→', saida(destino));
}

if (quer('panorama') && fonte('panorama')) {
  await sharp(fonte('panorama')).webp({ quality: 84 }).toFile(saida('panorama'));
  console.log('foto panorama');
}
