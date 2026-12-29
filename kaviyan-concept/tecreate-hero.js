(() => {
  'use strict';
  const hero = document.getElementById('tecreate-hero');
  if (!hero) return;

  const name = hero.querySelector('.te-word');
  const heading = hero.querySelector('h1');
  const tray = hero.querySelector('.te-tray');
  const copy = hero.querySelector('.te-copy');
  const studio = tray.querySelector('[data-preview="studio"]');
  const portraitScene = hero.querySelector('[data-scene="portraits"]');
  const studioScene = hero.querySelector('[data-scene="studio"]');
  const previewVideo = studio.querySelector('video');
  const studioVideo = studioScene.querySelector('video');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(pointer: coarse), (max-width: 1199.98px)');
  const connection = navigator.connection;
  const lightweight = () => compact.matches || connection?.saveData || /2g/.test(connection?.effectiveType || '');
  let visible = false;
  let previewsReady = false;
  let studioSelected = false;
  let previewStopped = false;
  let scrollFrame = 0;

  const persian = () => (window.PortfolioHome && (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa');
  const regional = window.PortfolioRegional;
  const t = (english, farsi) => regional?.t?.(english, farsi) ?? (persian() ? farsi : english);
  function labelStudio() {
    // A native toggle button has a stable accessible name and its actual pressed state.
    studio.setAttribute('aria-label', t('Show the studio film', 'نمایش ویدئوی استودیو'));
    studio.setAttribute('aria-pressed', String(studioSelected));
  }
  function setIdentity() {
    name.textContent = t('Yasin', 'یاسین');
    heading.textContent = t('AI & Product Development', 'توسعهٔ هوش مصنوعی و محصول');
    hero.setAttribute('aria-label', t('Yasin Sarveghad', 'یاسین سروقد'));
    tray.setAttribute('aria-label', t('Choose a hero scene', 'انتخاب صحنه'));
    labelStudio();
  }
  setIdentity();
  new MutationObserver(setIdentity).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});

  previewVideo.addEventListener('playing', () => previewVideo.classList.add('is-playing'));
  for (const event of ['pause', 'error']) previewVideo.addEventListener(event, () => previewVideo.classList.remove('is-playing'));

  function setVideo(video, eligible) {
    if (eligible) {
      const source = lightweight() && video.dataset.mobileSrc ? video.dataset.mobileSrc : video.dataset.src;
      if (video.getAttribute('src') !== source) video.src = source;
      video.muted = true;
      video.play().catch(() => {});
    } else if (!video.paused) video.pause();
  }
  function sync() {
    const canPlay = visible && !document.hidden;
    setVideo(studioVideo, canPlay && studioSelected);
    setVideo(previewVideo, canPlay && !preference.matches && !studioSelected && previewsReady && !previewStopped && !lightweight());
    labelStudio();
  }
  function selectStudio(selected) {
    studioSelected = selected;
    // The Studio tile itself replaces the removed play/pause button: clicking it again restores
    // the portraits and stops motion. The initial decorative preview never restarts after that.
    previewStopped = true;
    portraitScene.classList.toggle('is-active', !selected);
    studioScene.classList.toggle('is-active', selected);
    if (selected) {
      studioScene.removeAttribute('aria-hidden');
      portraitScene.setAttribute('aria-hidden', 'true');
      if (!studioVideo.poster) studioVideo.poster = studioVideo.dataset.poster;
    } else {
      portraitScene.removeAttribute('aria-hidden');
      studioScene.setAttribute('aria-hidden', 'true');
    }
    sync();
  }
  studio.addEventListener('click', () => selectStudio(!studioSelected));
  hero.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (studioSelected) selectStudio(false);
      else { previewStopped = true; sync(); }
    }
  });
  const startPreviews = () => { previewsReady = true; sync(); };
  const deferPreviews = () => {
    if (preference.matches || lightweight() || previewStopped) return;
    if ('requestIdleCallback' in window) requestIdleCallback(startPreviews, {timeout: 2500});
    else setTimeout(startPreviews, 1200);
  };
  if (document.readyState === 'complete') deferPreviews();
  else addEventListener('load', deferPreviews, {once: true});
  const updatePlaybackPreference = () => { deferPreviews(); sync(); paint(); };
  preference.addEventListener('change', updatePlaybackPreference);
  compact.addEventListener('change', updatePlaybackPreference);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold: .02}).observe(hero);
  } else {
    visible = true;
    sync();
  }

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
