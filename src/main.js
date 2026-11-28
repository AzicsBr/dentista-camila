// Ordem de inicialização. O CSS não entra por aqui: ele vem por <link> no index.html (src/styles/site.css), senão no
// dev do Vite a página aparece crua por um instante a cada recarregamento.
//   1. monta as faixas
//   2. espera as fontes das palavras gigantes e mede cada uma (data-fit: a fração da largura da tela)
//   3. cria as animações presas à rolagem (hero, sobre, tratamentos, resultados, avaliações, fecho)
//   4. roda a abertura com a rolagem parada, libera a rolagem e toca a entrada do hero
// ?pronto pula a abertura e a entrada (para conferir uma seção depressa).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { smooth } from './motion/smooth.js';
import { fit } from './motion/fit.js';
import { faixas } from './motion/faixas.js';
import { loader } from './motion/loader.js';
import { heroEntrada, heroSaida } from './motion/hero.js';
import { sobre } from './motion/sobre.js';
import { cardapio } from './motion/cardapio.js';
import { mural } from './motion/mural.js';
import { avaliacoes } from './motion/avaliacoes.js';
import { fecho } from './motion/fecho.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const html = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const semEntrada = reduzido || new URLSearchParams(location.search).has('pronto');
document.body.classList.add('carregando');

// as fontes que as palavras gigantes usam, com o texto de cada uma (o navegador baixa só o que precisa)
const fonte = (el, peso) => `${peso ?? getComputedStyle(el).fontWeight} 100px ${getComputedStyle(el).fontFamily}`;
const fontes = Promise.all([
  ...[...document.querySelectorAll('[data-fit]')].map((el) => document.fonts.load(fonte(el), el.textContent.trim() || 'A')),
  document.fonts.load(fonte(document.body, 300)),
  document.fonts.load(fonte(document.body, 500)),
]).catch(() => {});
// a foto do hero decodificada antes de a abertura sair
const imagens = [...document.querySelectorAll('.hero img')].map((img) => img.decode().catch(() => {}));
// rede lenta: a abertura não espera mais que 3 s pelas fontes e pela foto
const pronto = Promise.race([Promise.all([fontes, ...imagens]), new Promise((r) => setTimeout(r, 3000))]);

const lenis = smooth();
lenis.stop();
faixas();

await fontes;
document.querySelectorAll('[data-fit]').forEach((el) => fit(el, Number(el.dataset.fit) || 0.9));
if (!reduzido) {
  heroSaida();
  sobre();
}
cardapio();
mural();
avaliacoes();
if (!reduzido) fecho();

const entrada = semEntrada ? null : heroEntrada().pause();
await loader(pronto, semEntrada);
document.body.classList.remove('carregando');
lenis.start();
entrada?.play();
ScrollTrigger.refresh();
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('assentou')));

addEventListener('load', () => ScrollTrigger.refresh());
