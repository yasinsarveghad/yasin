(() => {
  'use strict';
  const hero = document.getElementById('tecreate-hero');
  if (!hero) return;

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
  const compact = matchMedia('(pointer: coarse), (max-width: 1199.98px)');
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
  const playbackRequested = () => playing || (playSelectedScene && videos.some(({scene}) => scene === active));
  function labelPlayback() {
    const requested = playbackRequested();
    playback.setAttribute('aria-pressed', String(requested));
    playback.setAttribute('aria-label', requested
      ? t('Pause hero previews', 'توقف پیش‌نمایش‌ها')
      : t('Play hero previews', 'پخش پیش‌نمایش‌ها'));
    playback.querySelector('path').setAttribute('d', requested ? 'M7 5v10M13 5v10' : 'M7 4l8 6-8 6Z');
  }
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
  playback.hidden = false;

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
      if (selected) scene.removeAttribute('aria-hidden');
      else scene.setAttribute('aria-hidden', 'true');
      if (!selected) return;
      const image = scene.querySelector('img[data-src]');
      if (image && !image.hasAttribute('src')) image.src = image.dataset.src;
      const video = scene.querySelector('video[data-poster]');
      if (video && !video.poster) video.poster = video.dataset.poster;
    });
    sync();
  }));
  playback.addEventListener('click', () => {
    playing = !playbackRequested();
    playSelectedScene = false;
    previewsReady = true;
    sync();
  });
  const startPreviews = () => {
    previewsReady = true;
    sync();
  };
  const deferPreviews = () => {
    if (!playing) return;
    if ('requestIdleCallback' in window) requestIdleCallback(startPreviews, {timeout: 2500});
    else setTimeout(startPreviews, 1200);
  };
  if (document.readyState === 'complete') deferPreviews();
  else addEventListener('load', deferPreviews, {once: true});
  const updatePlaybackPreference = () => {
    playing = !preference.matches && !lightweight();
    playSelectedScene = false;
    sync();
    paint();
  };
  preference.addEventListener('change', updatePlaybackPreference);
  compact.addEventListener('change', updatePlaybackPreference);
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
    copy.style.setProperty('--te-copy-scroll', progress * 30 + 'px');
    copy.style.opacity = String(1 - progress * .5);
  }
  addEventListener('scroll', () => {
    if (visible && !scrollFrame && !compact.matches) scrollFrame = requestAnimationFrame(paint);
  }, {passive: true});
  addEventListener('resize', paint);
  paint();
})();
