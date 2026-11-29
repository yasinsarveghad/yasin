import Lenis from './vendor/lenis-1.1.2.mjs';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');
const scrollAreas = 'dialog, textarea, select, [data-lenis-prevent], [role="dialog"]';
let scrolling;
let frame;

function advance(time) {
  scrolling.raf(time);
  frame = requestAnimationFrame(advance);
}

function syncScroll() {
  cancelAnimationFrame(frame);
  scrolling?.destroy();
  scrolling = undefined;
  if (reduceMotion.matches || coarsePointer.matches) return;

  // Match the Home timeline's scroll duration while preserving native touch,
  // keyboard scrolling, browser history and scrolling inside open panels.
  scrolling = new Lenis({
    duration: 2.5,
    prevent: node => node instanceof Element && (
      document.body.style.overflow === 'hidden' || document.querySelector('dialog[open]') ||
      node.matches(scrollAreas) ||
      (node !== document.body && node.clientHeight > 0 && node.scrollHeight > node.clientHeight &&
        /auto|scroll/.test(getComputedStyle(node).overflowY))
    ),
  });
  frame = requestAnimationFrame(advance);
}

window.addEventListener('hashchange', () => scrolling?.reset());
window.addEventListener('popstate', () => scrolling?.reset());
window.addEventListener('keydown', event => {
  if (!event.defaultPrevented && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) scrolling?.reset();
});
reduceMotion.addEventListener('change', syncScroll);
coarsePointer.addEventListener('change', syncScroll);
window.addEventListener('pagehide', () => {
  cancelAnimationFrame(frame);
  scrolling?.destroy();
  scrolling = undefined;
});
window.addEventListener('pageshow', event => {
  if (event.persisted) syncScroll();
});
syncScroll();
