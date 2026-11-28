// Sobre: a foto se abre de dentro de um arco pequeno até a moldura inteira (presa à rolagem), com um parallax leve
// na imagem; as linhas do texto sobem uma vez, quando a seção entra na tela.
import { gsap } from 'gsap';

export function sobre() {
  const secao = document.querySelector('.sobre');
  if (!secao) return;
  const st = { trigger: '.sobre__foto', start: 'top 85%', end: 'top 30%', scrub: 0.5 };
  gsap.fromTo('.sobre__foto',
    { clipPath: 'inset(30% 25% 30% 25% round 999px)' },
    { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)', ease: 'none', scrollTrigger: st });
  gsap.fromTo('.sobre__foto img', { yPercent: 0 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.sobre', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.sobre__linha', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out', scrollTrigger: { trigger: '.sobre__texto', start: 'top 80%', once: true } });
}
