import {featuredProducts} from './home-offers-data.mjs?v=poster-reconcile-v54';
import {mountClearGlass} from './clear-glass.mjs?v=3';
import {mountConnectSwitchLens} from './connect-switch.mjs';
import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {whenHomeReady} from './home-ready.mjs?v=1';

const main = document.getElementById('main');
const regional = window.PortfolioRegional;
const indexSelector = '#services [data-framer-name="Service Index"]';
const storeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l1 12H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2"/></svg>';
const products = featuredProducts;
const productLocale=()=>{
 const code=(regional?.code||document.documentElement.lang||'en').toLowerCase();
 return /^zh-(tw|hk|hant)(-|$)/.test(code)?'zh-TW':code.split('-')[0];
};
const productDescription=p=>p.description[productLocale()]??p.description.en;
const productURL=id=>regional?.href('templates/product',{item:id})??'/templates/product/?item='+encodeURIComponent(id);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const translate = (en, fa) => regional?.t?.(en, fa) ?? (document.documentElement.lang === 'fa' ? fa : en);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compactProducts = matchMedia('(max-width: 1199px)');
const canAnimate = typeof Element.prototype.animate === 'function';
const ease = 'cubic-bezier(.22,1,.36,1)';
const slideDuration = 5600;
const tablist = document.createElement('div');
tablist.className = 'connect-switch home-studio-switch';
tablist.setAttribute('role', 'tablist');
tablist.innerHTML = `<span class="connect-lens" aria-hidden="true"></span>
  <button type="button" id="home-studio-services-tab" role="tab" aria-controls="home-studio-services" aria-selected="true">Services</button>
  <button type="button" id="home-studio-products-tab" role="tab" aria-controls="home-studio-products" aria-selected="false" tabindex="-1">Products</button>`;
const tabs = [...tablist.querySelectorAll('button')];
const panel = document.createElement('div');
panel.id = 'home-studio-products';
panel.className = 'home-studio-products';
panel.hidden = true;
panel.setAttribute('role', 'tabpanel');
panel.setAttribute('aria-labelledby', tabs[1].id);
panel.innerHTML = `
  <div class="home-studio-window" tabindex="0" role="region" dir="ltr">
    <div class="home-studio-rail">
      ${products.map(product => `
            <article class="home-studio-slide">
              <img src="/concept-02/${escapeHTML(product.image.replace('/concept-02/',''))}" alt="" draggable="false" loading="lazy" decoding="async">
              <div class="home-studio-copy"><h3>${escapeHTML(product.name)}</h3><p>${escapeHTML(productDescription(product))}</p></div>
              <div class="home-studio-actions">
                <a class="entry-contact entry-contact--standalone home-action" data-home-action="connect" href="${escapeHTML(productURL(product.id))}"><span>View product</span></a>
                <a class="entry-store market-glass-surface home-action" data-home-action="explore" href="${regional?.href('templates') ?? '/templates/'}">${glassActionContent('Store', storeIcon)}</a>
              </div>
            </article>`).join('')}
    </div>
  </div>
  <div class="home-studio-controls">
    <div class="home-studio-dots" role="group">
      <span class="home-studio-pagination-lens" aria-hidden="true"></span>
    </div>
  </div>
  <p class="home-studio-status" role="status"></p>`;

const viewport = panel.querySelector('.home-studio-window');
const rail = panel.querySelector('.home-studio-rail');
const cards = [...rail.querySelectorAll('article')];
const dotsContainer = panel.querySelector('.home-studio-dots');
const paginationLens = panel.querySelector('.home-studio-pagination-lens');
const status = panel.querySelector('[role="status"]');
let pageNodes = [], dots = [];
let serviceIndex, switchLens, section, currentTab = 0, currentSlide = 0;
let fade, height, exit, outgoing, pointer, progress;
let entrances = [];
let glassMounted = false, inView = false;

function layoutProducts() {
  const activeCard = pageNodes[currentSlide]?.firstElementChild;
  const hadFocus = panel.contains(document.activeElement);
  const perPage = compactProducts.matches ? 2 : 3;
  clearProgress();
  entrances.forEach(motion => motion.cancel());
  entrances = [];
  pageNodes = [];
  dots = [];
  for (let start = 0; start < cards.length; start += perPage) {
    const page = document.createElement('div');
    page.className = 'home-studio-page';
    const group = cards.slice(start, start + perPage);
    page.style.setProperty('--studio-columns', group.length);
    page.append(...group);
    const index = pageNodes.push(page) - 1;
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.innerHTML = '<span aria-hidden="true"><i></i></span>';
    dot.addEventListener('click', () => showSlide(index, true));
    dots.push(dot);
  }
  rail.replaceChildren(...pageNodes);
  dotsContainer.replaceChildren(paginationLens, ...dots);
  localize();
  showSlide(Math.floor(Math.max(cards.indexOf(activeCard), 0) / perPage));
  if (hadFocus) viewport.focus({preventScroll: true});
}

function localize() {
  tablist.setAttribute('aria-label', translate('Studio offerings', 'خدمات و محصولات استودیو'));
  tabs[0].textContent = translate('Services', 'خدمات');
  tabs[1].textContent = translate('Products', 'محصولات');
  viewport.setAttribute('aria-label', translate('Featured products', 'محصولات منتخب'));
  dotsContainer.setAttribute('aria-label', translate('Product pages', 'صفحه‌های محصولات'));
  cards.forEach((card, index) => {
    card.dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    card.querySelector('p').textContent = productDescription(products[index]);
    card.querySelector('p').setAttribute('translate','no');
    card.querySelector('h3').setAttribute('translate','no');
    card.querySelector('.entry-contact').href = productURL(products[index].id);
    card.querySelector('.entry-contact > span').textContent = translate('View product', 'مشاهدهٔ محصول');
    card.querySelector('.entry-store > span:nth-child(3)').textContent = translate('Store', 'فروشگاه');
  });
  const format = new Intl.NumberFormat(regional?.code ?? document.documentElement.lang);
  const pageLabel = translate('Product page {page} of {total}', 'صفحهٔ {page} از {total} محصولات');
  dots.forEach((dot, index) => dot.setAttribute('aria-label',
    pageLabel.replace('{page}', format.format(index + 1)).replace('{total}', format.format(dots.length))));
  switchLens?.position();
}

function showSlide(index, manual = false) {
  clearProgress();
  const previous = currentSlide;
  currentSlide = (index + pageNodes.length) % pageNodes.length;
  if (manual && previous !== currentSlide) {
    if (pageNodes[previous].contains(document.activeElement)) viewport.focus({preventScroll: true});
    status.textContent = dots[currentSlide].getAttribute('aria-label');
  }
  rail.style.setProperty('--studio-slide', currentSlide);
  pageNodes.forEach((page, i) => {
    const active = i === currentSlide;
    page.inert = !active;
    dots[i].setAttribute('aria-current', String(active));
  });
  syncAutoplay();
}

function clearProgress() {
  if (!progress) return;
  progress.onfinish = null;
  progress.cancel();
  progress = undefined;
}

function syncAutoplay() {
  const enabled = currentTab === 1 && canAnimate && !reduced.matches;
  panel.dataset.autoplay = String(enabled);
  if (!enabled) {
    clearProgress();
    return;
  }
  const focused = document.activeElement;
  const keyboardFocus = panel.contains(focused);
  if (!inView || document.hidden || pointer || keyboardFocus) {
    progress?.pause();
    return;
  }
  if (!progress) {
    progress = dots[currentSlide].querySelector('i').animate(
      [{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}],
      {duration: slideDuration, fill: 'forwards'}
    );
    progress.onfinish = () => showSlide(currentSlide + 1);
  } else progress.play();
}

function revealProducts() {
  entrances = [...pageNodes[currentSlide].children].flatMap((card, index) => {
    const delay = 45 + index * 55;
    return [
      card.animate([{opacity: 0, translate: '0 15px', scale: .985}, {opacity: 1, translate: '0 0', scale: 1}],
        {duration: 510, delay, easing: ease, fill: 'backwards'}),
      card.querySelector('img').animate([{transform: 'scale(1.045)'}, {transform: 'scale(1)'}],
        {duration: 700, delay, easing: ease, fill: 'backwards'}),
    ];
  });
}

function finishExit() {
  if (!outgoing) return;
  const previous = outgoing;
  outgoing = undefined;
  exit.onfinish = null;
  exit.cancel();
  previous.hidden = true;
  previous.classList.remove('home-studio-outgoing');
  previous.style.removeProperty('--studio-exit-top');
  previous.removeAttribute('aria-hidden');
}

function selectTab(next, animate = true) {
  if (!serviceIndex || next === currentTab) return;
  const tracks = [serviceIndex, panel];
  const from = tracks[currentTab];
  const to = tracks[next];
  const bounds = switchLens?.bounds();
  const duration = animate && canAnimate && !reduced.matches ? 420 : 0;
  fade?.cancel();
  height?.cancel();
  entrances.forEach(motion => motion.cancel());
  entrances = [];
  finishExit();
  const oldTop = from.offsetTop;
  const oldHeight = from.getBoundingClientRect().height;
  currentTab = next;
  pointer = undefined;
  section.dataset.studioTab = next === 1 ? 'products' : 'services';
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === next));
    tab.tabIndex = i === next ? 0 : -1;
  });
  switchLens?.position(bounds);
  from.inert = true;
  to.inert = false;
  if (duration && oldHeight) {
    outgoing = from;
    from.classList.add('home-studio-outgoing');
    from.style.setProperty('--studio-exit-top', oldTop + 'px');
    from.setAttribute('aria-hidden', 'true');
    exit = from.animate([{opacity: 1}, {opacity: 0, translate: '0 -5px'}], {duration: 180, easing: 'ease-out'});
    exit.onfinish = finishExit;
  } else from.hidden = true;
  to.hidden = false;
  // All nine approved, optimized posters total only ~348 KB. Start fetching them
  // only when Products opens; later offscreen carousel pages must not remain lazy
  // while a user navigates or autoplay advances.
  if (next === 1) cards.forEach(card => { card.querySelector('img').loading = 'eager'; });
  if (duration) {
    const newHeight = to.getBoundingClientRect().height;
    if (oldHeight && newHeight) height = to.animate(
      [{height: oldHeight + 'px', clipPath: 'inset(0)'}, {height: newHeight + 'px', clipPath: 'inset(0)'}],
      {duration, easing: ease});
    if (next === 1) revealProducts();
    else fade = to.querySelector('[data-framer-name="Service List"]')?.animate(
      [{opacity: .12, translate: '0 6px'}, {opacity: 1, translate: '0 0'}],
      {duration: 340, easing: ease});
  }
  if (next === 1 && !glassMounted) {
    glassMounted = true;
    mountClearGlass(paginationLens);
    for (const link of panel.querySelectorAll('.entry-store')) mountGlassAction(link).catch(() => {});
  }
  syncAutoplay();
}

tabs.forEach((tab, index) => tab.addEventListener('click', () => selectTab(index)));
tablist.addEventListener('keydown', event => {
  const next = {Home: 0, End: 1, ArrowLeft: 1 - currentTab, ArrowRight: 1 - currentTab}[event.key];
  if (next === undefined) return;
  event.preventDefault();
  selectTab(next);
  tabs[next].focus();
});
viewport.addEventListener('keydown', event => {
  const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
  if (!step) return;
  event.preventDefault();
  showSlide(currentSlide + step, true);
});
viewport.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
  pointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
  viewport.setPointerCapture(event.pointerId);
  syncAutoplay();
});
viewport.addEventListener('pointerup', event => {
  if (pointer?.id !== event.pointerId) return;
  const x = event.clientX - pointer.x;
  const y = event.clientY - pointer.y;
  pointer = undefined;
  if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y) * 1.25) showSlide(currentSlide + (x < 0 ? 1 : -1), true);
  else syncAutoplay();
});
function releasePointer(event) {
  if (pointer?.id !== event.pointerId) return;
  pointer = undefined;
  syncAutoplay();
}
viewport.addEventListener('pointercancel', releasePointer);
viewport.addEventListener('lostpointercapture', releasePointer);
panel.addEventListener('focusin', syncAutoplay);
panel.addEventListener('focusout', () => queueMicrotask(syncAutoplay));
document.addEventListener('visibilitychange', syncAutoplay);
reduced.addEventListener('change', syncAutoplay);
compactProducts.addEventListener('change', layoutProducts);
layoutProducts();

function mount() {
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .3;
      syncAutoplay();
    }, {threshold: .3}).observe(viewport);
  }
  function attach() {
    const index = main.querySelector(indexSelector);
    if (!index || (index === serviceIndex && panel.isConnected && tablist.isConnected)) return;
    serviceIndex = index;
    section = index.closest('section');
    section.dataset.studioTab = currentTab === 1 ? 'products' : 'services';
    index.id = 'home-studio-services';
    index.setAttribute('role', 'tabpanel');
    index.setAttribute('aria-labelledby', tabs[0].id);
    index.inert = index.hidden = currentTab === 1;
    index.before(tablist);
    index.after(panel);
    switchLens?.destroy();
    switchLens = mountConnectSwitchLens(tablist, () => tabs[currentTab]);
    localize();
    showSlide(currentSlide);
  }
  attach();
  new MutationObserver(attach).observe(main, {childList: true, subtree: true});
  new MutationObserver(localize).observe(document.documentElement, {attributes: true, attributeFilter: ['lang', 'dir']});
}

if (main) whenHomeReady(mount);
