void import('/concept-02/cookie-consent.mjs?v=ys-cookie-v4').catch(() => {});
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const nativeScroll = matchMedia('(pointer: coarse), (max-width: 809px)');
const scrollAreas = 'dialog, textarea, select, [data-lenis-prevent], [role="dialog"]';
const smoothAnchors = document.body.hasAttribute('data-site-scroll-anchors');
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
  if (reduceMotion.matches || nativeScroll.matches || navigator.connection?.saveData) return;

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

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const hash = link.hash;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  const smooth = smoothAnchors && scrolling;
  const usesDocumentBase = link.pathname !== location.pathname || link.search !== location.search;
  if (!smooth && !usesDocumentBase) return;

  // Fragment-only links in the shared shell must stay on the localized URL,
  // even when a <base> points at the shell's asset directory.
  event.preventDefault();
  if (location.hash !== hash) history.pushState(history.state, '', location.pathname + location.search + hash);
  const heading = target.matches('section') ? target.querySelector('h2, h3') || target : target;
  if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  heading.focus({preventScroll: true});
  if (!smooth) {
    target.scrollIntoView({block: 'start', behavior: 'instant'});
    return;
  }
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const duration = Math.min(1.45, .68 + Math.abs(target.getBoundingClientRect().top) / 1600);
  smooth.scrollTo(target, {offset: -margin, duration});
});

// The Store owns category and pagination destinations. Cancel any previous
// Lenis wheel animation before its own layout-aware scroll starts.
if (document.body.classList?.contains('market-store-page')) {
  window.addEventListener('yasin-store-scroll-intent', () => scrolling?.reset());
}
window.addEventListener('hashchange', () => scrolling?.reset());
window.addEventListener('popstate', () => scrolling?.reset());
window.addEventListener('keydown', event => {
  if (!event.defaultPrevented && ['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) scrolling?.reset();
});
reduceMotion.addEventListener('change', syncScroll);
nativeScroll.addEventListener('change', syncScroll);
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
