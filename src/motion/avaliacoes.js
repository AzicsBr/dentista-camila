// Avaliações: os cards entram em cascata (uma vez, quando a seção chega) e o trilho desliza de lado.
// No toque, a rolagem nativa com encaixe (scroll-snap, no CSS); com mouse, arrastar rola o trilho.
import { gsap } from 'gsap';

export function avaliacoes() {
  const trilho = document.querySelector('.avaliacoes__trilho');
  if (!trilho) return;
  const cards = trilho.querySelectorAll('.avaliacao');

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from(cards, {
      y: 60, rotation: 4, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: trilho, start: 'top 75%', once: true },
    });
  }

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  trilho.classList.add('pode-arrastar');
  let inicio = null;
  trilho.addEventListener('pointerdown', (e) => {
    inicio = { x: e.clientX, scroll: trilho.scrollLeft };
    trilho.setPointerCapture(e.pointerId);
    trilho.classList.add('arrastando');
  });
  trilho.addEventListener('pointermove', (e) => {
    if (inicio) trilho.scrollLeft = inicio.scroll - (e.clientX - inicio.x);
  });
  const solta = () => {
    if (!inicio) return;
    inicio = null;
    trilho.classList.remove('arrastando');
  };
  trilho.addEventListener('pointerup', solta);
  trilho.addEventListener('pointercancel', solta);
}
