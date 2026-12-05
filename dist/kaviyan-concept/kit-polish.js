(() => {
  'use strict';
  const main = document.getElementById('main');
  const area = 'section[data-framer-name="CTA"] [data-framer-name="Arc Zone"]';
  if (!main) return;

  function endingArt(zone) {
    if (zone.querySelector('.kit-arc')) return;
    const sources = [...new Set([...zone.querySelectorAll('img')].map(img => img.getAttribute('src')).filter(Boolean))];
    if (!sources.length) return;
    const compact = matchMedia('(max-width: 809px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const arc = document.createElement('div');
    const stage = document.createElement('div');
    arc.className = 'kit-arc';
    stage.className = 'kit-arc-stage';
    arc.setAttribute('aria-hidden', 'true');
    arc.append(stage);
    zone.append(arc);

    const ratios = [.8, 1.1, .7, 1.25, .9, .66, 1, 1.2];
    const edge = Math.acos(-1 / 1.03) - .07;
    let cards, length, phase;
    let radius = 0, scale = 1, progress = 0, last = 0, frame = 0;
    let visible = false;

    function draw() {
      if (!radius) return;
      const loop = length / scale;
      const easing = 1 - (1 - progress) ** 3;
      for (const card of cards) {
        const angle = ((card.center / scale + phase) % loop + loop) % loop - loop / 2;
        const shown = Math.abs(angle) + card.width / scale / 2 <= edge;
        if (shown !== card.shown) {
          card.shown = shown;
          card.element.style.visibility = shown ? 'visible' : 'hidden';
        }
        if (!shown) continue;
        card.element.style.opacity = String(Math.min(1, Math.max(0, progress * 3.2 - Math.abs(angle) / edge * 1.6)));
        card.element.style.transform = `translate(-50%, -50%) translateZ(${radius - 1.03 * scale}px) rotateY(${angle * easing}rad) translateZ(${-scale}px)`;
      }
    }
    function measure() {
      const {width, height} = arc.getBoundingClientRect();
      if (!width || !height) return;
      radius = Math.max(width, 760) * .22;
      const percent = width < 810 ? 8 : width < 1200 ? 7 : 6;
      scale = radius * 400 / (Math.max(24, height * percent / 100) * 2.03);
      arc.style.perspective = radius + 'px';
      draw();
    }
    function build() {
      length = 0;
      cards = Array.from({length: compact.matches ? 24 : 48}, (_, index) => {
        const width = Math.round(400 * ratios[index % ratios.length]);
        const element = document.createElement('span');
        const image = document.createElement('img');
        element.className = 'kit-arc-frame';
        element.style.width = width + 'px';
        element.style.height = '400px';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = sources[index % sources.length];
        image.alt = '';
        element.append(image);
        const center = length + width / 2;
        length += width + 22;
        return {element, center, width, shown: false};
      });
      phase = length / 2;
      stage.replaceChildren(...cards.map(card => card.element));
      measure();
    }

    const playing = () => arc.isConnected && visible && !document.hidden && !reduced.matches && !navigator.connection?.saveData;
    function tick(time) {
      if (!playing()) return;
      if (!last || !compact.matches || time - last >= 29) {
        const delta = last ? Math.min(.09, (time - last) / 1000) : .016;
        last = time;
        progress = Math.min(1, progress + delta / 2.2);
        phase -= (5 * Math.PI / 180) * delta * (1 - (1 - progress) ** 3);
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (playing()) frame = requestAnimationFrame(tick);
      else if (reduced.matches || navigator.connection?.saveData) {
        progress = 1;
        draw();
      }
    }

    build();
    const size = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    size?.observe(arc);
    let visibility;
    if (typeof IntersectionObserver === 'function') {
      visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold: .04});
      visibility.observe(arc);
    } else {
      progress = 1;
      draw();
    }
    compact.addEventListener('change', build);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      size?.disconnect();
      visibility?.disconnect();
      compact.removeEventListener('change', build);
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }

  function ready() {
    let zone, cleanup;
    const nearby = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting || entry.target !== zone) return;
        nearby.unobserve(zone);
        cleanup = endingArt(zone);
      }, {rootMargin: '440px 0px'}) : null;
    function checkZone() {
      if (zone?.isConnected) return;
      nearby?.disconnect();
      cleanup?.();
      cleanup = undefined;
      zone = main.querySelector(area);
      if (!zone) return;
      if (nearby) nearby.observe(zone);
      else cleanup = endingArt(zone);
    }
    new MutationObserver(checkZone).observe(main, {childList: true, subtree: true});
    checkZone();
  }
  import('/concept-02/home-ready.mjs?v=1').then(({whenHomeReady}) => whenHomeReady(ready), ready);
})();
