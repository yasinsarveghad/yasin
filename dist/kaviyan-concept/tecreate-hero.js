(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main || document.getElementById('tecreate-hero')) return;

  const canvas = document.createElement('div');
  canvas.id = 'concept-canvas';
  main.before(canvas);
  canvas.append(main);
  const hero = document.createElement('section');
  hero.id = 'tecreate-hero';
  hero.className = 'te-hero';
  hero.setAttribute('aria-label', 'Yasin — AI systems and UI design');
  hero.innerHTML = `
    <div class="te-stage">
      <div class="te-scene is-active" data-scene="portraits">
        <img class="te-person te-person-left" src="tecreate-assets/yasin-leather-cutout.webp" width="998" height="1440" loading="lazy" decoding="async" alt="Yasin in a black leather jacket">
        <picture>
          <source media="(max-width: 599px)" srcset="tecreate-assets/yasin-suit-cutout-840.webp">
          <img class="te-person te-person-right" src="tecreate-assets/yasin-suit-cutout.webp" width="1359" height="1158" fetchpriority="high" decoding="async" alt="Yasin working in a dark suit">
        </picture>
      </div>
      <div class="te-scene" data-scene="studio"><video muted loop playsinline preload="none" data-poster="tecreate-assets/studio-1440.webp" data-src="tecreate-assets/studio.mp4" data-mobile-src="tecreate-assets/studio-mobile.mp4" aria-label="Creative team working together in a studio"></video></div>
      <div class="te-scene" data-scene="plant"><img data-src="tecreate-assets/plant-1440.webp" alt="A sculptural plant in a bright minimal studio" width="1440" height="851" decoding="async"></div>
      <div class="te-copy"><div class="te-word" aria-hidden="true">Yasin</div><h1>AI Systems &amp;<br> UI Design</h1></div>
    </div>
    <div class="te-tray" role="group" aria-label="Choose a hero scene">
      <button class="te-preview" data-preview="portraits" aria-label="Show the portrait scene" aria-pressed="true"><span class="te-portrait-thumbnail">
        <img class="thumb-left" src="tecreate-assets/yasin-leather-cutout-300.webp" width="300" height="433" decoding="async" alt="">
        <img class="thumb-right" src="tecreate-assets/yasin-suit-cutout-300.webp" width="300" height="256" decoding="async" alt="">
      </span></button>
      <button class="te-preview" data-preview="studio" aria-label="Show the studio film" aria-pressed="false">
        <img src="tecreate-assets/studio-480.webp" width="480" height="270" decoding="async" alt="">
        <video muted loop playsinline preload="none" data-src="tecreate-assets/studio-preview.mp4" aria-hidden="true"></video>
      </button>
      <button class="te-preview" data-preview="plant" aria-label="Show the plant scene" aria-pressed="false">
        <img src="tecreate-assets/plant-480.webp" width="480" height="284" decoding="async" alt="">
        <video muted loop playsinline preload="none" data-src="tecreate-assets/plant-preview.mp4" aria-hidden="true"></video>
      </button>
      <button class="te-playback"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10"/></svg></button>
    </div>`;
  canvas.prepend(hero);

  const name = hero.querySelector('.te-word');
  const heading = hero.querySelector('h1');
  const tray = hero.querySelector('.te-tray');
  const copy = hero.querySelector('.te-copy');
  const playback = hero.querySelector('.te-playback');
  const previews = [...tray.querySelectorAll('.te-preview')];
  const scenes = [...hero.querySelectorAll('.te-scene')];
  const videos = [...hero.querySelectorAll('video')].map(video => ({
    video,
    scene: video.closest('.te-scene')?.dataset.scene,
  }));
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(pointer: coarse), (max-width: 599px)');
  const connection = navigator.connection;
  const lightweight = () => compact.matches || connection?.saveData || /2g/.test(connection?.effectiveType || '');
  let playing = !preference.matches && !lightweight();
  let playSelectedScene = false;
  let visible = false;
  let previewsReady = false;
  let active = 'portraits';
  let scrollFrame = 0;

  const persian = () => (window.PortfolioHome && (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa');
  const regional = window.PortfolioRegional;
  const t = (english, farsi) => regional?.t?.(english, farsi) ?? (persian() ? farsi : english);
  function labelPlayback() {
    playback.setAttribute('aria-pressed', String(playing));
    playback.setAttribute('aria-label', playing
      ? t('Pause hero previews', 'توقف پیش‌نمایش‌ها')
      : t('Play hero previews', 'پخش پیش‌نمایش‌ها'));
    playback.querySelector('path').setAttribute('d', playing ? 'M7 5v10M13 5v10' : 'M7 4l8 6-8 6Z');
  }
  if (window.PortfolioHome) {
    hero.classList.add('te-portfolio-hero');
    name.removeAttribute('aria-hidden');
    function setIdentity() {
      name.textContent = t('Yasin', 'یاسین');
      heading.textContent = t('AI & Product Development', 'توسعهٔ هوش مصنوعی و محصول');
      hero.setAttribute('aria-label', t('Yasin Sarveghad', 'یاسین سروقد'));
      hero.querySelector('.te-tray').setAttribute('aria-label', t('Choose a hero scene', 'انتخاب صحنه'));
      const labels = [['Show the portrait scene', 'نمایش تصویر یاسین'],
        ['Show the studio film', 'نمایش ویدئوی استودیو'], ['Show the plant scene', 'نمایش صحنهٔ گیاه']];
      previews.forEach((button, index) => button.setAttribute('aria-label', t(...labels[index])));
      labelPlayback();
    }
    setIdentity();
    new MutationObserver(setIdentity).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  }

  for (const {video, scene} of videos) {
    if (scene) continue;
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('error', () => video.classList.remove('is-playing'));
  }
  function sync() {
    for (const {video, scene} of videos) {
      const eligible = visible && !document.hidden && (scene
        ? scene === active && (playing || playSelectedScene)
        : previewsReady && playing);
      if (eligible) {
        if (!video.getAttribute('src')) video.src = lightweight() && video.dataset.mobileSrc
          ? video.dataset.mobileSrc : video.dataset.src;
        video.muted = true;
        video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    }
    labelPlayback();
  }
  previews.forEach(button => button.addEventListener('click', () => {
    active = button.dataset.preview;
    playSelectedScene = !preference.matches;
    previews.forEach(element => element.setAttribute('aria-pressed', String(element === button)));
    scenes.forEach(scene => {
      const selected = scene.dataset.scene === active;
      scene.classList.toggle('is-active', selected);
      if (!selected) return;
      const image = scene.querySelector('img[data-src]');
      if (image && !image.hasAttribute('src')) image.src = image.dataset.src;
      const video = scene.querySelector('video[data-poster]');
      if (video && !video.poster) video.poster = video.dataset.poster;
    });
    sync();
  }));
  playback.addEventListener('click', () => {
    playing = !playing;
    playSelectedScene = false;
    previewsReady = true;
    sync();
  });
  const startPreviews = () => {
    previewsReady = true;
    sync();
  };
  const deferPreviews = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(startPreviews, {timeout: 2500});
    else setTimeout(startPreviews, 1200);
  };
  if (document.readyState === 'complete') deferPreviews();
  else addEventListener('load', deferPreviews, {once: true});
  preference.addEventListener('change', () => {
    playing = !preference.matches && !lightweight();
    playSelectedScene = false;
    sync();
    paint();
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {threshold: .02}).observe(hero);
  } else {
    visible = true;
    sync();
  }
  labelPlayback();

  function paint() {
    scrollFrame = 0;
    const motion = !preference.matches && !compact.matches;
    const progress = motion ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, innerHeight))) : 0;
    copy.style.transform = 'translate(-50%,' + progress * 30 + 'px)';
    copy.style.opacity = String(1 - progress * .5);
  }
  addEventListener('scroll', () => {
    if (visible && !scrollFrame && !compact.matches) scrollFrame = requestAnimationFrame(paint);
  }, {passive: true});
  addEventListener('resize', paint);
  paint();
  if (!preference.matches && !compact.matches && typeof tray.animate === 'function') {
    hero.querySelectorAll('.te-word,.te-copy h1').forEach((el, index) => el.animate(
      [{opacity: 0, transform: 'translateY(18px)'}, {opacity: 1, transform: 'translateY(0)'}],
      {duration: 750, delay: index * 75, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards'}));
    tray.animate([{opacity: 0, translate: '0 24px'}, {opacity: 1, translate: '0 0'}],
      {duration: 850, delay: 120, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards'});
  }
})();
