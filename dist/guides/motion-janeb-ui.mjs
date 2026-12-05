export function mountJaneBMotion(root) {
  const hero = root.querySelector('[data-janeb-hero]');
  if (!hero) return;

  const fan = hero.querySelector('[data-janeb-fan]');
  const video = hero.querySelector('[data-janeb-video]');
  const glyphs = [...hero.querySelectorAll('[data-janeb-glyph]')];
  const rotors = [...hero.querySelectorAll('[data-janeb-rotor]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let on = false;
  let inView = typeof IntersectionObserver !== 'function';
  let animation = 0;
  let previous = 0;
  let waveClock = 0;
  let rotorAngle = 0;
  let waveSpeed = 0;
  let rotorSpeed = 0;
  let amplitude = 0;
  let videoRunning = false;
  let glyphPositions = [];

  function measure() {
    const vw = Math.max(window.innerWidth, 1);
    glyphPositions = glyphs.map(glyph => {
      const {left, width} = glyph.getBoundingClientRect();
      const center = left + width / 2;
      return {phase: Math.PI * 2 * center / 520, strength: .3 + .7 * Math.max(0, Math.min(1, center / vw))};
    });
  }

  const canMove = () => inView && !document.hidden && !reduce.matches;
  const canPlay = () => on && canMove() && !connection?.saveData;

  function frame(timestamp) {
    animation = 0;
    if (!canMove()) return;
    const dt = previous ? Math.min(.05, (timestamp - previous) / 1000) : .016;
    previous = timestamp;
    const target = Number(on);
    waveSpeed += (target - waveSpeed) * Math.min(1, dt * (on ? 1.6 : 1.25));
    rotorSpeed += (target - rotorSpeed) * Math.min(1, dt * (on ? 1.4 : 1.1));
    amplitude += (target - amplitude) * Math.min(1, dt * (on ? 2.2 : 3.2));
    waveClock += dt * waveSpeed;
    rotorAngle = (rotorAngle + dt * rotorSpeed * 40) % 360;
    rotors.forEach(rotor => { rotor.style.rotate = `${rotorAngle.toFixed(2)}deg`; });
    glyphs.forEach((glyph, index) => {
      const {phase, strength} = glyphPositions[index];
      const angle = phase - Math.PI * 1.1 * waveClock;
      const height = 12 * strength * amplitude;
      const offset = height * (Math.sin(angle) + .35 * Math.sin(angle * 2.1 + 1.3));
      const tilt = Math.atan(height * Math.PI / 260 * Math.cos(angle)) * 180 / Math.PI;
      glyph.style.transform = `translateY(${offset.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scaleY(${(1 + .06 * height / 12 * Math.cos(angle)).toFixed(3)})`;
    });
    if (on || waveSpeed > .004 || rotorSpeed > .003) animation = requestAnimationFrame(frame);
    else {
      waveSpeed = rotorSpeed = amplitude = 0;
      glyphs.forEach(glyph => glyph.style.removeProperty('transform'));
    }
  }

  function sync() {
    if (!canMove()) {
      cancelAnimationFrame(animation);
      animation = previous = 0;
      if (reduce.matches) {
        waveSpeed = rotorSpeed = amplitude = 0;
        glyphs.forEach(glyph => glyph.style.removeProperty('transform'));
        rotors.forEach(rotor => rotor.style.removeProperty('rotate'));
      }
    } else if (!animation && (on || waveSpeed || rotorSpeed)) {
      previous = 0;
      measure();
      animation = requestAnimationFrame(frame);
    }

    const play = canPlay();
    if (play === videoRunning) return;
    videoRunning = play;
    if (play) {
      if (!video.getAttribute('src')) video.src = video.dataset.src;
      video.play()?.then(() => { if (!canPlay()) video.pause(); }).catch(() => {});
    } else video.pause();
  }

  fan.hidden = false;
  fan.addEventListener('click', () => {
    on = !on;
    fan.setAttribute('aria-checked', String(on));
    hero.toggleAttribute('data-janeb-on', on);
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  connection?.addEventListener?.('change', sync);
  const geometry = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  geometry?.observe(hero);
  document.fonts?.ready.then(measure);

  if (typeof IntersectionObserver === 'function') {
    const viewport = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    viewport.observe(hero);

    const reveals = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute('data-janeb-visible', entry.isIntersecting && entry.intersectionRatio >= .2);
    }, {threshold: [0, .2]});
    root.querySelectorAll('[data-janeb-reveal]').forEach(item => reveals.observe(item));
  }
  sync();
}

mountJaneBMotion(document);
