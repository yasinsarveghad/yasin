import {mountClearGlass} from '../concept-02/clear-glass.mjs?v=3';
import {glassActionContent, mountGlassAction} from '../concept-02/glass-action.mjs?v=1';

const persian = document.documentElement.lang === 'fa';
const t = (en, fa) => persian ? fa : en;
if (persian) {
  const translation = document.querySelector('#wk-persian');
  const localized = translation.content.cloneNode(true);
  document.querySelector('.wk-skip').remove();
  document.querySelector('#work-main').replaceWith(localized);
  document.title = document.querySelector('h1').textContent + ' · یاسین سروقد';
}
document.querySelector('#wk-persian').remove();
const main = document.querySelector('#work-main');

// Decorative, full-bleed project navigation art. The project links and localized
// captions remain the accessible text; only the old preview image is replaced.
const relatedPosterLines = Object.freeze({
  ys: ["Intelligence,", "in sync."],
  automation: ["Data,", "in focus."],
  ai: ["Discover", "with ease."],
  web: ["Move with", "purpose."],
  strategy: ["Ideas,", "published."],
  integrations: ["Find the", "right fit."],
});
for (const card of main.querySelectorAll('.wk-related-card')) {
  const projectId = Object.keys(relatedPosterLines).find(id => card.classList.contains('wk-' + id));
  const previousArtwork = card.querySelector('.wk-related-image');
  const caption = card.querySelector('.wk-related-caption h2');
  if (!projectId || !previousArtwork || !caption) continue;
  const art = document.createElement('div');
  art.className = 'wk-related-art';
  art.setAttribute('aria-hidden','true');
  const brand = document.createElement('span');
  brand.className = 'wk-related-brand';
  brand.dir = 'auto';
  brand.textContent = caption.textContent;
  const headline = document.createElement('span');
  headline.className = 'wk-related-script';
  headline.dir = 'ltr';
  headline.lang = 'en';
  for (const line of relatedPosterLines[projectId]) {
    const text = document.createElement('span');
    text.textContent = line;
    headline.append(text);
  }
  art.append(brand,headline);
  previousArtwork.replaceChildren(art);
}

// Use the exact header Explore Store glass content/optics without adding a
// nested button or link. Preserve the localized direction label and SVG arrow.
for (const card of main.querySelectorAll('.wk-related-card')) {
  const previousControl = card.querySelector('.wk-related-action');
  const previousLabel = previousControl?.querySelector('.wk-related-action-label');
  const arrow = previousLabel?.querySelector('svg');
  if (!previousControl || !previousLabel || !arrow) continue;
  const action = document.createElement('span');
  action.className = 'wk-related-glass entry-store market-glass-surface';
  action.innerHTML = glassActionContent('', arrow.outerHTML);
  action.lastElementChild.textContent = previousLabel.textContent.trim();
  previousControl.replaceWith(action);
  mountGlassAction(action).catch(() => {});
}
const gallery = main.querySelector('.wk-gallery');
if (typeof CSS !== 'undefined') main.querySelectorAll('.wk-optical-lens').forEach(mountClearGlass);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveals = {
    heading:[24,1,10], fact:[24,1,0], brief:[40,1,0], highlight:[40,.97,0],
    screen:[48,.97,0], story:[40,1,0], related:[32,1,0],
  };
  const observer = new IntersectionObserver(entries => {
    const offsets = new Map();
    entries.forEach(({isIntersecting,target}) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (reducedMotion.matches || target.contains(document.activeElement)) return;
      const [distance,scale,blur] = reveals[target.dataset.wkReveal];
      const siblings = offsets.get(target.parentElement) ?? 0;
      offsets.set(target.parentElement, siblings + 1);
      target.animate([
        {opacity:0, transform:'translateY(' + distance + 'px) scale(' + scale + ')', filter:'blur(' + blur + 'px)'},
        {opacity:1, transform:'none', filter:'none'},
      ], {duration:640, delay:siblings * 55, fill:'backwards', easing:'cubic-bezier(.22,1,.36,1)'});
    });
  }, {threshold:.14});
  main.querySelectorAll('[data-wk-reveal]').forEach(element => observer.observe(element));
}

const zoom = document.createElement('dialog');
zoom.className = 'wk-lightbox';
zoom.setAttribute('aria-labelledby','wk-full-caption');
zoom.dir = main.dir;
zoom.innerHTML = `<div class="wk-lightbox-inner">
  <div class="wk-lightbox-head"><h2 id="wk-full-caption"></h2><button type="button" autofocus aria-label="${t('Close full-size view','بستن نمای بزرگ')}">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
  <img alt="" decoding="async">
  <a class="wk-original" target="_blank" rel="noopener">${t('Open original image','باز کردن تصویر اصلی')}</a></div>`;
document.body.append(zoom);
const zoomImage = zoom.querySelector('img');
const close = zoom.querySelector('button');
let opener;

gallery.addEventListener('click', event => {
  const link = event.target.closest('.wk-zoom');
  if (!link || !zoom.showModal || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  opener = link;
  const caption = link.parentElement.querySelector('figcaption').textContent;
  const preview = link.querySelector('img');
  zoom.querySelector('h2').textContent = caption;
  zoom.querySelector('a').href = link.href;
  zoomImage.alt = preview.alt;
  zoomImage.src = preview.src;
  zoom.showModal();
  const full = new Image();
  full.onload = () => {
    if (zoom.open && opener === link) zoomImage.src = full.src;
  };
  full.src = link.href;
});
close.addEventListener('click', () => zoom.close());
zoom.addEventListener('click', event => {
  if (event.target === zoom) zoom.close();
});
zoom.addEventListener('close', () => {
  opener?.focus({preventScroll:true});
  opener = undefined;
});
