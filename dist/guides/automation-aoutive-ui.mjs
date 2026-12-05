const intro = document.querySelector('[data-aoutive-intro]');

if (intro) {
  mountTabs(intro);
  mountMotion(intro);
}

function mountTabs(root) {
  for (const group of root.querySelectorAll('[data-aoutive-tabs]')) {
    const list = group.querySelector('[data-aoutive-tablist]');
    const tabs = Array.from(list.querySelectorAll('[data-aoutive-tab]'));
    const panels = Array.from(group.querySelectorAll('[data-aoutive-panel]'));
    const vertical = group.dataset.aoutiveTabs === 'reliability';
    const rtl = document.documentElement.dir === 'rtl';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');

    function select(index, focus = false) {
      group.dataset.aoutiveSelected = String(index);
      tabs.forEach((tab, position) => {
        const selected = position === index;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        tab.toggleAttribute('data-aoutive-active', selected);
        const panel = panels[position];
        panel.toggleAttribute('data-aoutive-active', selected);
        panel.setAttribute('aria-hidden', String(!selected));
      });
      const image = panels[index].querySelector('[data-aoutive-image]:not([src])');
      if (image) image.src = image.dataset.aoutiveImage;
      if (focus) tabs[index].focus();
    }

    tabs.forEach((tab, index) => {
      const panel = panels[index];
      tab.parentElement.setAttribute('role', 'presentation');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(index);
      });
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (event.key === ' ') next = index;
        if (vertical && event.key === 'ArrowDown') next = index + 1;
        if (vertical && event.key === 'ArrowUp') next = index - 1;
        if (!vertical && event.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
        if (!vertical && event.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
        if (next === undefined) return;
        event.preventDefault();
        select((next + tabs.length) % tabs.length, true);
      });
    });

    function restoreFragment() {
      const index = panels.findIndex(panel => `#${panel.id}` === location.hash);
      if (index >= 0) select(index);
    }
    select(0);
    restoreFragment();
    window.addEventListener('hashchange', restoreFragment);
  }
  root.setAttribute('data-aoutive-mounted', '');
}

function mountMotion(root) {
  if (!('IntersectionObserver' in window)) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 809px)');
  const connection = navigator.connection;
  const control = root.querySelector('[data-aoutive-motion]');
  const regions = Array.from(root.querySelectorAll('[data-aoutive-motion-region]'), element => ({
    element,
    art: element.querySelector('[data-aoutive-svg]'),
    visible: false,
    start: Number(element.dataset.aoutiveStart || 0),
    elapsed: 0,
    timer: 0,
  }));
  const tickerElement = root.querySelector('[data-aoutive-ticker]');
  const tickerTrack = tickerElement.querySelector('.aoutive-ticker-track');
  const tickerItemSet = tickerTrack.querySelector('[data-aoutive-ticker-set]');
  const tickerRegion = regions.find(({element}) => element.contains(tickerElement));
  const rtl = document.documentElement.dir === 'rtl';
  let consent;
  let ticker;
  let tickerDistance = 0;
  let tickerHover = false;

  function enabled() {
    return !reduced.matches && (consent ?? !connection?.saveData);
  }

  function startTicker() {
    if (typeof tickerTrack.animate !== 'function' || !enabled()) return;
    tickerElement.setAttribute('data-aoutive-ticker-ready', '');
    const width = tickerItemSet.getBoundingClientRect().width;
    if (!width || (ticker && Math.abs(width - tickerDistance) < 0.5)) return;
    const previousDuration = tickerDistance * 20;
    const progress = previousDuration ? (Number(ticker?.currentTime || 0) % previousDuration) / previousDuration : 0;
    ticker?.cancel();
    tickerDistance = width;
    ticker = tickerTrack.animate(
      [{transform: 'translateX(0px)'}, {transform: `translateX(${rtl ? width : -width}px)`}],
      {duration: width * 20, iterations: Infinity, easing: 'linear'},
    );
    ticker.currentTime = progress * width * 20;
    ticker.updatePlaybackRate(tickerHover ? 0.4 : 1);
    ticker.pause();
  }

  function updateRegion(region) {
    const {element, art} = region;
    const playing = region.visible && !document.hidden && enabled();
    if (region === tickerRegion) {
      if (!enabled() && reduced.matches) {
        ticker?.cancel();
        ticker = undefined;
        tickerElement.removeAttribute('data-aoutive-ticker-ready');
      }
      if (playing) {
        startTicker();
        ticker?.play();
      } else {
        ticker?.pause();
      }
      return;
    }

    const ready = !compact.matches || region.elapsed >= region.start;
    if (ready && region.visible && !document.hidden && (playing || art?.dataset.aoutiveSvg.endsWith('/stack.svg')) && !(connection?.saveData && consent !== true)) {
      loadSvg(art);
    }
    if (!playing) {
      if (region.timer) {
        clearTimeout(region.timer);
        region.timer = 0;
        region.elapsed += performance.now() - region.startedAt;
      }
      element.removeAttribute('data-aoutive-playing');
      return;
    }
    if (region.elapsed >= region.start) {
      element.setAttribute('data-aoutive-playing', '');
    } else if (!region.timer) {
      region.startedAt = performance.now();
      region.timer = setTimeout(() => {
        region.timer = 0;
        region.elapsed = region.start;
        updateRegion(region);
      }, region.start - region.elapsed);
    }
  }

  const index = new Map(regions.map(region => [region.element, region]));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const region = index.get(entry.target);
      region.visible = entry.isIntersecting && (region.start > 0 || entry.intersectionRatio >= 0.2);
      updateRegion(region);
    }
  }, {threshold: [0, 0.2]});
  regions.forEach(({element}) => observer.observe(element));

  tickerElement.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    tickerHover = true;
    ticker?.updatePlaybackRate(0.4);
  });
  tickerElement.addEventListener('pointerleave', () => {
    tickerHover = false;
    ticker?.updatePlaybackRate(1);
  });
  if ('ResizeObserver' in window) {
    const tickerResize = new ResizeObserver(() => {
      if (ticker && tickerRegion.visible) updateRegion(tickerRegion);
    });
    tickerResize.observe(tickerElement);
    tickerResize.observe(tickerItemSet);
  }

  function updateMotion() {
    control.hidden = reduced.matches;
    control.textContent = enabled() ? control.dataset.pause : control.dataset.resume;
    regions.forEach(updateRegion);
  }

  control.addEventListener('click', () => {
    consent = !enabled();
    updateMotion();
  });
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener?.('change', updateMotion);
  connection?.addEventListener?.('change', updateMotion);
  updateMotion();
  mountEntrances(root, reduced, enabled, compact);
}

async function loadSvg(art) {
  if (!art || art.hasAttribute('data-aoutive-svg-started')) return;
  art.setAttribute('data-aoutive-svg-started', '');
  const source = art.dataset.aoutiveSvg;
  if (!/^\/guides\/assets\/aoutive\/(?:conveyor|stack|example-[1-5])\.svg$/.test(source)) return;
  try {
    const response = await fetch(source);
    if (!response.ok) return;
    const parsed = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const root = parsed.documentElement;
    if (root.localName !== 'svg' || root.namespaceURI !== 'http://www.w3.org/2000/svg') return;
    const fallback = art.querySelector('img');
    const svg = document.importNode(root, true);
    svg.setAttribute('width', fallback.getAttribute('width'));
    svg.setAttribute('height', fallback.getAttribute('height'));
    svg.setAttribute('focusable', 'false');
    fallback.replaceWith(svg);
  } catch {
    // Keep the original illustration if the animated version cannot load.
  }
}

function mountEntrances(root, reduced, enabled, compact) {
  const active = new Map();
  const springs = new Map();

  function cancelAnimations() {
    active.forEach((animation, element) => {
      animation.cancel();
      active.delete(element);
    });
  }

  function spring(stiffness) {
    if (springs.has(stiffness)) return springs.get(stiffness);
    // Sample the reference's unit-mass spring with damping 40 for native WAAPI.
    const decay = Math.sqrt(400 - stiffness);
    const slow = -20 + decay;
    const fast = -20 - decay;
    const displacement = t => decay === 0
      ? (1 + 20 * t) * Math.exp(-20 * t)
      : (slow * Math.exp(fast * t) - fast * Math.exp(slow * t)) / (slow - fast);
    const remain = [1];
    let time = 0;
    while (remain.at(-1) > 0.003) {
      time += 0.025;
      remain.push(displacement(time));
    }
    remain[remain.length - 1] = 0;
    const curve = {remain, duration: time * 1000};
    springs.set(stiffness, curve);
    return curve;
  }

  function enter(element, y, delay, stiffness, blur = 0) {
    if (typeof element.animate !== 'function' || !enabled() || document.hidden || element.contains(document.activeElement)) return;
    const {remain, duration} = spring(stiffness);
    const frames = remain.map(amount => ({
      opacity: 1 - amount,
      transform: `translateY(${y * amount}px)`,
      ...(blur ? {filter: `blur(${blur * amount}px)`} : {}),
    }));
    const animation = element.animate(frames, {delay, duration, easing: 'linear', fill: 'backwards'});
    active.set(element, animation);
    animation.addEventListener('finish', () => active.delete(element), {once: true});
  }

  function splitWords(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
    const words = [];
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const word of node.textContent.split(/(\s+)/)) {
        if (!word || /^\s+$/.test(word)) {
          fragment.append(word);
        } else {
          const part = document.createElement('span');
          part.className = 'aoutive-word';
          part.textContent = word;
          words.push(part);
          fragment.append(part);
        }
      }
      node.replaceWith(fragment);
    }
    return words;
  }

  if (!compact.matches && enabled() && !document.hidden && !location.hash && typeof root.animate === 'function') {
    root.querySelectorAll('[data-aoutive-words]').forEach(element => {
      const [delay, stagger] = element.dataset.aoutiveWords.split(',').map(Number);
      splitWords(element).forEach((word, index) => enter(word, 10, delay + index * stagger, 400, 10));
    });
    root.querySelectorAll('[data-aoutive-enter]').forEach(element => {
      const [rise, delay] = element.dataset.aoutiveEnter.split(',').map(Number);
      enter(element, rise, delay, 300);
    });
  }

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      const [rise, delay] = entry.target.dataset.aoutiveReveal.split(',').map(Number);
      enter(entry.target, rise, delay, 150);
    }
  }, {threshold: 0.08});
  root.querySelectorAll('[data-aoutive-reveal]').forEach(element => reveal.observe(element));
  root.addEventListener('focusin', cancelAnimations);
  root.querySelector('[data-aoutive-motion]').addEventListener('click', () => { if (!enabled()) cancelAnimations(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimations(); });
  reduced.addEventListener?.('change', event => { if (event.matches) cancelAnimations(); });
}
