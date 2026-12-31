(() => {
  'use strict';
  const key = 'yasin-portfolio-theme';
  const root = document.documentElement;
  const main = document.getElementById('main');
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const requested = new URLSearchParams(location.search).get('theme');
  let theme = ['light', 'dark'].includes(requested) ? requested : ['light', 'dark'].includes(saved) ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  function syncDock() {
    const skin = document.getElementById('portfolio-navigation')?.shadowRoot?.querySelector('.nav-skin');
    if (!skin) return;
    skin.classList.toggle('dark', theme === 'dark');
    skin.querySelectorAll('button[data-theme]').forEach(button => {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.title = theme === 'dark' ? 'Use light appearance' : 'Use dark appearance';
    });
  }
  function set(next) {
    theme = next === 'dark' ? 'dark' : 'light';
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.body.classList.toggle('dark', theme === 'dark');
    try { if (localStorage.getItem(key) !== theme) localStorage.setItem(key, theme); } catch {}
    syncDock();
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', {detail: theme}));
  }
  window.PortfolioTheme = {set, get current() {return theme;}};
  set(theme);
  new MutationObserver(syncDock).observe(root, {attributes: true, attributeFilter: ['lang']});
  if (!main) return;

  const excluded = '.cloud-character,.kit-arc,[data-home-action],[hidden],script,style,picture,img,video,canvas';
  const rgb = value => value?.match(/[\d.]+/g)?.slice(0, 4).map(Number);
  const green = ([r,g,b] = []) => r !== undefined && g > r * 1.18 && g > b * 1.15;
  const scanned = new WeakSet();
  const pending = new Set();
  let scheduled = false;

  function enqueue(element) {
    if (element.nodeType !== Node.ELEMENT_NODE || element.closest(excluded)) return;
    for (const candidate of [element, ...element.querySelectorAll('*')]) {
      if (!scanned.has(candidate)) pending.add(candidate);
    }
    schedule();
  }
  function schedule() {
    if (scheduled || !pending.size || document.hidden) return;
    scheduled = true;
    if ('requestIdleCallback' in window) requestIdleCallback(classify, {timeout: 260});
    else requestAnimationFrame(() => classify());
  }
  function classify(deadline) {
    scheduled = false;
    if (document.hidden) return;
    const changes = [];
    const started = performance.now();
    let read = 0;
    for (const element of pending) {
      if (read >= 72 || (read >= 8 && (performance.now() - started > 5 ||
          (deadline && !deadline.didTimeout && deadline.timeRemaining() < 1)))) break;
      pending.delete(element);
      if (!element.isConnected || element.closest(excluded)) continue;
      scanned.add(element);
      read++;
      const css = getComputedStyle(element);
      const ink = rgb(css.color);
      const background = rgb(css.backgroundColor);
      const attributes = {};
      const visibleBackground = background?.length >= 3 && (background.length < 4 || background[3] > .5);
      if (element instanceof HTMLElement) {
        if (visibleBackground && Math.min(...background.slice(0, 3)) > 175) {
          attributes.appearanceSurface = Math.min(...background.slice(0, 3)) > 240 ? 'canvas' : 'card';
        }
        if (ink?.length >= 3) {
          const lightness = Math.max(...ink.slice(0, 3));
          if (lightness < 205) attributes.appearanceInk = lightness < 110 ? 'primary' : 'secondary';
        }
      }
      if (green(background) && background[3] !== 0) attributes.uiSurface = (ink?.[0] ?? 0) > 180 ? 'dark' : 'light';
      else if (css.backgroundImage !== 'none' &&
          [...css.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].some(([color]) => green(rgb(color)))) attributes.uiGlow = '';
      if (green(ink) || green(rgb(css.stroke))) attributes.uiInk = '';
      if (Object.keys(attributes).length) changes.push([element, attributes]);
    }
    // Keep style reads separate from DOM writes so a batch cannot invalidate its own measurements.
    for (const [element, attributes] of changes) Object.assign(element.dataset, attributes);
    schedule();
  }

  function mountColors() {
    const sections = main.querySelectorAll('section[data-framer-name]');
    if (typeof IntersectionObserver !== 'function' || !sections.length) {
      enqueue(main);
      new MutationObserver(records => records.forEach(({addedNodes}) => addedNodes.forEach(enqueue)))
        .observe(main, {childList: true, subtree: true});
    } else {
      const watched = new WeakSet();
      const start = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) if (isIntersecting) {
          watched.add(target);
          enqueue(target);
          start.unobserve(target);
        }
      }, {rootMargin: '620px 0px'});
      for (const section of sections) {
        start.observe(section);
        for (let parent = section.parentElement; parent && parent !== main; parent = parent.parentElement) pending.add(parent);
      }
      schedule();
      new MutationObserver(records => {
        for (const {addedNodes} of records) for (const node of addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const section = node.closest('section[data-framer-name]');
          if (section && section !== node) {
            if (watched.has(section)) enqueue(node);
          } else {
            if (section) start.observe(section);
            else node.querySelectorAll('section[data-framer-name]').forEach(child => start.observe(child));
          }
        }
      }).observe(main, {childList: true, subtree: true});
    }
    document.addEventListener('visibilitychange', schedule);
  }

  import('/concept-02/home-ready.mjs?v=1').then(({whenHomeReady}) => whenHomeReady(mountColors), mountColors);
})();
