function mountApprovedHome(hero) {
  const scenes = [...hero.querySelectorAll('[data-approved-scene]')];
  const previews = [...hero.querySelectorAll('[data-approved-preview]')];
  const playback = hero.querySelector('[data-approved-playback]');
  const copy = hero.querySelector('.approved-home-copy');
  const videos = [...hero.querySelectorAll('video')].map(video => ({
    video,
    scene: video.closest('[data-approved-scene]')?.dataset.approvedScene,
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(pointer: coarse), (max-width: 1099px)');
  const connection = navigator.connection;
  const lightweight = () => compact.matches || connection?.saveData || /2g/.test(connection?.effectiveType ?? '');
  let playing = !reduced.matches && !lightweight();
  let visible = false;
  let ready = false;
  let active = 'portraits';
  let playSelectedScene = false;
  let frame = 0;

  const playbackActive = () => playing || (active === 'studio' && playSelectedScene);

  function sync() {
    for (const {video, scene} of videos) {
      const activeVideo = scene ? scene === active && (playing || playSelectedScene) : ready && playing;
      if (visible && !document.hidden && activeVideo) {
        if (!video.getAttribute('src')) {
          video.src = lightweight() && video.dataset.mobileSrc ? video.dataset.mobileSrc : video.dataset.src;
        }
        video.muted = true;
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    }
    const previewing = playbackActive();
    playback.setAttribute('aria-pressed', String(previewing));
    playback.setAttribute('aria-label', previewing ? playback.dataset.pause : playback.dataset.play);
    playback.querySelector('path').setAttribute('d', previewing ? 'M7 5v10M13 5v10' : 'M7 4l8 6-8 6Z');
  }

  function select(preview) {
    active = preview.dataset.approvedPreview;
    playSelectedScene = !reduced.matches;
    previews.forEach(button => button.setAttribute('aria-pressed', String(button === preview)));
    for (const scene of scenes) {
      const selected = scene.dataset.approvedScene === active;
      scene.classList.toggle('is-active', selected);
      if (!selected) continue;
      const photo = scene.querySelector('img[data-src]');
      const movie = scene.querySelector('video[data-poster]');
      if (photo && !photo.hasAttribute('src')) photo.src = photo.dataset.src;
      if (movie && !movie.getAttribute('poster')) movie.poster = movie.dataset.poster;
    }
    sync();
  }

  function updateCopy() {
    frame = 0;
    const progress = compact.matches || reduced.matches
      ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, innerHeight)));
    copy.style.setProperty('--home-scroll', `${progress * 30}px`);
    copy.style.setProperty('--home-opacity', String(1 - progress * .5));
  }

  for (const {video, scene} of videos) {
    if (scene) continue;
    video.addEventListener('playing', () => video.classList.add('is-playing'));
    video.addEventListener('error', () => video.classList.remove('is-playing'));
  }

  for (const preview of previews) {
    preview.disabled = false;
    preview.addEventListener('click', () => select(preview));
  }
  playback.hidden = false;
  playback.addEventListener('click', () => {
    playing = !playbackActive();
    playSelectedScene = false;
    ready = true;
    sync();
  });

  const onReady = () => {
    ready = true;
    sync();
  };
  const deferPreviews = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(onReady, {timeout: 2500});
    else setTimeout(onReady, 1200);
  };
  if (document.readyState === 'complete') deferPreviews();
  else addEventListener('load', deferPreviews, {once: true});

  function applyPreference() {
    playing = !reduced.matches && !lightweight();
    playSelectedScene = false;
    sync();
    updateCopy();
  }
  reduced.addEventListener('change', applyPreference);
  compact.addEventListener('change', applyPreference);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {threshold: .02}).observe(hero);
  } else {
    visible = true;
  }

  addEventListener('scroll', () => {
    if (visible && !frame && !compact.matches && !reduced.matches) frame = requestAnimationFrame(updateCopy);
  }, {passive: true});
  addEventListener('resize', updateCopy, {passive: true});
  updateCopy();
  sync();
}

const hero = document.querySelector('[data-approved-home]');
if (hero) mountApprovedHome(hero);
