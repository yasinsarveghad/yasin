import {mountClearGlass} from '/concept-02/clear-glass.mjs?v=3';

function mountApprovedDock(dock) {
  if (!dock) return;
  const more = dock.querySelector('[data-menu-trigger]');
  if (!more) return;
  const menu = document.querySelector('[data-menu-dialog]');
  if (menu) {
    if (!menu.id) menu.id = 'regional-site-menu';
    more.setAttribute('aria-controls', menu.id);
    new MutationObserver(() => {
      more.setAttribute('aria-expanded', String(menu.open));
    }).observe(menu, {attributes: true, attributeFilter: ['open']});
  }

  const lens = dock.querySelector('.approved-dock-lens');
  let glassReady = false;
  let visible = false;
  let scheduled = false;
  function syncScroll() {
    scheduled = false;
    visible = window.scrollY >= (visible ? 28 : 64) || dock.contains(document.activeElement);
    dock.toggleAttribute('data-visible', visible);
    dock.inert = !visible;
    if (visible && lens && !glassReady) {
      glassReady = true;
      mountClearGlass(lens);
    }
  }

  dock.hidden = false;
  syncScroll();
  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(syncScroll);
  }, {passive: true});
  window.addEventListener('pageshow', syncScroll);
  dock.addEventListener('focusout', () => requestAnimationFrame(syncScroll));

  dock.addEventListener('keydown', event => {
    const items = Array.from(dock.querySelectorAll('.approved-dock-item:not([hidden])'));
    const index = items.indexOf(event.target);
    if (index === -1) return;
    const rtl = document.documentElement.dir === 'rtl';
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
    else if (event.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
    else return;
    event.preventDefault();
    items[(next + items.length) % items.length].focus();
  });
}

mountApprovedDock(document.querySelector('[data-approved-dock]'));
