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

/* Welcome signature restored from the authentic 3d27035b artwork and motion.
 * Inline on this already deferred Home-only asset to avoid new network requests.
 * The signature is decorative and cannot intercept cookie/navigation interactions. */
(() => {
  'use strict';
  if (!window.location || !document.body || !document.head ||
      !/^\/(?:[a-z]{2}-[a-z]{2}\/?|)$/.test(window.location.pathname) ||
      !document.getElementById('tecreate-hero')) return;
  const key = 'yasin-welcome-signature-session-v1';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const skipIntro = () => reducedMotion.matches || navigator.connection?.saveData;
  if (skipIntro()) return;
  // Privacy-mode storage denial fails open to the page, rather than replaying on
  // every route or refresh. The persistent v2 key is deliberately ignored.
  try { if (window.sessionStorage.getItem(key)) return; } catch { return; }

  const styles = `.welcome-curtain {
  position: fixed;
  inset: 0;
  z-index: 20005;
  pointer-events: none;
  display: grid;
  place-items: center;
  background: #f5f5f7;
  color: #48484a;
  isolation: isolate;
  transition: opacity 640ms cubic-bezier(.32,.72,.24,1);
}
html[data-theme=dark] .welcome-curtain, body.dark .welcome-curtain { background: #1c1c1e; color: #b0b0b5 }
.welcome-curtain svg {
  width: min(76vw, 570px);
  max-height: 66svh;
  overflow: visible;
  transition: transform 640ms cubic-bezier(.32,.72,.24,1);
}
.welcome-curtain path {
  fill: none;
  stroke: currentColor;
  stroke-width: 5.7;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: welcome-ink var(--duration) var(--delay) cubic-bezier(.35,.16,.52,1) forwards;
}
.welcome-curtain.is-leaving { opacity: 0; pointer-events: none }
.welcome-curtain.is-leaving svg { transform: translateY(-8px) scale(1.035) }
@keyframes welcome-ink { to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .welcome-curtain { display: none } }`;
  const signature = `<svg viewBox="0 0 820 450" aria-hidden="true" focusable="false">
      <path pathLength="1" style="--duration:819ms;--delay:48ms" d="M93 179 C55 202 13 275 44 300 C82 328 206 237 255 160 C283 117 325 23 305 25 C291 25 256 128 227 197 C197 269 152 341 102 372 C67 394 56 379 73 362 C93 342 116 342 139 358 C160 375 173 382 187 369"/>
      <path pathLength="1" style="--duration:373ms;--delay:819ms" d="M187 369 C214 343 225 299 247 267 M204 292 C228 259 277 243 292 260 C310 284 266 316 228 325"/>
      <path pathLength="1" style="--duration:1035ms;--delay:1156ms" d="M267 339 C271 326 284 313 291 319 C298 325 285 345 277 348 C266 354 265 339 275 326 C286 316 293 331 306 323 C317 311 303 333 303 340 C304 353 320 337 329 324 C335 316 339 313 339 317 C333 330 327 344 337 341 C350 337 355 320 361 319 C366 319 354 337 355 339 C364 324 375 324 381 329 C391 330 396 318 399 317 C407 312 393 321 399 328 C409 336 389 349 385 345 C382 340 402 334 410 325 C425 310 432 321 425 332 C415 347 405 347 406 337 C408 326 421 316 430 319 C437 321 422 343 433 339 C444 335 450 319 454 318 C458 318 446 336 447 338 C458 324 467 323 472 328 C479 331 482 319 484 319 C486 320 478 336 486 338 C497 337 502 322 509 318 C512 316 510 326 518 325 C527 324 534 312 539 316 C543 320 535 328 523 329 C519 343 538 341 552 327 C565 312 578 311 578 320 C574 332 553 344 552 332 C551 323 569 313 581 318 C567 350 552 390 531 394 C510 400 535 369 552 356 C578 336 594 330 608 310 C629 282 663 196 648 193 C635 189 609 273 600 301 L588 333 C608 304 624 305 617 321 C606 344 628 330 638 321 C650 307 663 310 660 320 C650 336 636 338 637 329 C638 316 651 309 662 312 C667 312 654 332 667 329 C679 327 686 315 696 309 C706 303 717 307 711 318 C702 330 690 333 687 324 C687 317 697 307 711 307 C721 284 749 226 739 230 C728 231 710 277 708 303 C708 342 743 321 774 315 C784 313 791 313 799 315"/>
      <path pathLength="1" style="--duration:398ms;--delay:2144ms" d="M26 422 C164 382 550 363 786 366"/>
    </svg>`;
  if (document.visibilityState === 'hidden') {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', onVisible);
      play();
    };
    document.addEventListener('visibilitychange', onVisible);
  } else play();

  function play() {
    if (skipIntro() || document.querySelector('.welcome-curtain') ||
        (window.scrollY || 0) > 0) return;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch { return; }
    const style = document.createElement('style');
    style.textContent = styles;
    document.head.append(style);
    // If a browser policy prohibits the stylesheet, never reveal unstyled SVG.
    if (!style.sheet) { style.remove(); return; }
    const curtain = document.createElement('div');
    curtain.className = 'welcome-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = signature;
    document.body.prepend(curtain);
    let finished = false;
    let cleanupTimer = 0;
    const listeners = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const stop = () => {
      if (!finished) dismiss();
      clearTimeout(cleanupTimer);
      window.removeEventListener('pagehide', stop);
      curtain.remove();
      style.remove();
    };
    const onInteraction = () => dismiss();
    const onPreference = () => { if (reducedMotion.matches) stop(); };
    const reveal = setTimeout(dismiss, 2640);
    for (const type of listeners) document.addEventListener(type, onInteraction, {capture: true, passive: true});
    window.addEventListener('pagehide', stop, {once: true});
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onPreference);
    else reducedMotion.addListener?.(onPreference);

    function dismiss() {
      if (finished) return;
      finished = true;
      clearTimeout(reveal);
      for (const type of listeners) document.removeEventListener(type, onInteraction, true);
      if (reducedMotion.removeEventListener) reducedMotion.removeEventListener('change', onPreference);
      else reducedMotion.removeListener?.(onPreference);
      curtain.classList.add('is-leaving');
      cleanupTimer = setTimeout(() => {
        window.removeEventListener('pagehide', stop);
        curtain.remove();
        style.remove();
      }, 650);
    }
  }
})();
