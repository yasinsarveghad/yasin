const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');
const scrollAreas = 'dialog, textarea, select, [data-lenis-prevent], [role="dialog"]';
let scrolling;
let frame;
let scrollModule;
let syncGeneration = 0;

function advance(time) {
  scrolling.raf(time);
  frame = requestAnimationFrame(advance);
}

async function syncScroll() {
  const generation = ++syncGeneration;
  cancelAnimationFrame(frame);
  scrolling?.destroy();
  scrolling = undefined;
  if (reduceMotion.matches || coarsePointer.matches || navigator.connection?.saveData) return;

  // Native-scroll devices never request the optional desktop animation engine.
  let Lenis;
  try {
    scrollModule ??= import('./vendor/lenis-1.1.2.mjs');
    ({default: Lenis} = await scrollModule);
  } catch {
    return;
  }
  if (generation !== syncGeneration) return;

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

if (document.body.hasAttribute('data-site-scroll-anchors')) {
  document.addEventListener('click', event => {
    if (!scrolling || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || link.target || link.hasAttribute('download')) return;
    // Guide anchors come from the same document. Preserve the hash for sharing
    // and back/forward navigation, and move keyboard focus to the destination.
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
    const heading = target.matches('section') ? target.querySelector('h2, h3') || target : target;
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const duration = Math.min(1.45, .68 + Math.abs(target.getBoundingClientRect().top) / 1600);
    scrolling.scrollTo(target, {offset: -margin, duration});
  });
}

window.addEventListener('hashchange', () => scrolling?.reset());
window.addEventListener('popstate', () => scrolling?.reset());
window.addEventListener('keydown', event => {
  if (!event.defaultPrevented && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) scrolling?.reset();
});
reduceMotion.addEventListener('change', syncScroll);
coarsePointer.addEventListener('change', syncScroll);
window.addEventListener('pagehide', () => {
  syncGeneration++;
  cancelAnimationFrame(frame);
  scrolling?.destroy();
  scrolling = undefined;
});
window.addEventListener('pageshow', event => {
  if (event.persisted) syncScroll();
});
syncScroll();
