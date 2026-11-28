// Hero: a entrada depois da abertura e a saída na rolagem.
// Entrada: a foto sobe com fade; as linhas do texto entram subindo, uma a uma.
// Saída (nas camadas de fora, nunca nos elementos da entrada): o palco fica preso por uma tela (sem espaço extra: a seção seguinte sobe por cima dele) e a foto vai para
// a esquerda e o texto para a direita, os dois desfocando e sumindo.
import { gsap } from 'gsap';

const LINHAS = ['.hero__rotulo', '.hero__linha', '.hero__frase'];

export function heroEntrada() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (!document.querySelector('.hero')) return tl;
  tl.from('.hero__foto', { y: 40, autoAlpha: 0, duration: 1.2 }, 0)
    .from(LINHAS.join(','), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.3);
  return tl;
}

export function heroSaida() {
  if (!document.querySelector('.hero')) return;
  // no celular o desfoque é menor: filtro numa camada da largura da tela custa caro em aparelho comum
  const desfoque = matchMedia('(max-width: 760px)').matches ? 'blur(8px)' : 'blur(12px)';
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=100%', pin: '.hero', pinSpacing: false, scrub: 0.5 },
  });
  tl.fromTo('.hero__lado-foto', { xPercent: 0, filter: 'blur(0px)', autoAlpha: 1 }, { xPercent: -60, filter: desfoque, autoAlpha: 0 }, 0)
    .fromTo('.hero__texto', { xPercent: 0, filter: 'blur(0px)', autoAlpha: 1 }, { xPercent: 60, filter: desfoque, autoAlpha: 0 }, 0);
}
