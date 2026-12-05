import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {mountClearGlass} from './clear-glass.mjs?v=3';

const main = document.getElementById('main');
const regional = window.PortfolioRegional;
const gridSelector = '#product [data-framer-name="Feature Grid"]';
const expandIcon = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const cards = [
  {
    key: 'products', href: regional?.href('templates') ?? '/templates/',
    icon: 'M4 8h16l1 12H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2',
    en: ['Products', 'Start with a ready-made template and make it yours.', 'Explore Store'],
    fa: ['محصولات', 'با یک قالب آماده شروع کن و اون رو برای خودت شخصی‌سازی کن.', 'مشاهدهٔ فروشگاه'],
  },
  {
    key: 'services', href: regional?.href('services') ?? '/concept-02/#/services',
    icon: 'M5 7h14v12H5zM9 7V5h6v2M5 12h14m-8 0v2h2v-2',
    en: ['Services', 'Find the right service for your website, AI agent, workflow or platform.', 'Explore services'],
    fa: ['خدمات', 'برای وب‌سایت، ایجنت، اتوماسیون یا پلتفرمت خدمات مناسب رو پیدا کن.', 'مشاهدهٔ خدمات'],
  },
  {
    key: 'collaboration', href: regional?.href('contact', '?intent=collaboration') ?? '/concept-02/?intent=collaboration#/contact',
    icon: 'M21 11.5a8 8 0 0 1-8 8H9l-5 2 1.2-4.1A8 8 0 0 1 3 11.5a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8ZM8 11.5h.01m4 0h.01m4 0h.01',
    en: ['Direct collaboration', 'Already working on a project? Get help with a specific part of design or development.', 'Discuss your project'],
    fa: ['همکاری مستقیم', 'پروژه‌ای در حال اجرا دارید؟ برای یک بخش مشخص از طراحی یا توسعه کمک بگیرید.', 'درخواست همکاری'],
  },
];

const deck = document.createElement('div');
deck.className = 'home-audience';
deck.innerHTML = `<div class="home-audience-row">${cards.map(({key, href, icon, en}, index) => `
  <article class="home-audience-card" data-audience="${key}" data-active="${index === 0}">
    <img class="home-audience-image" src="/concept-02/assets/audience/${key}-portrait.webp" alt="" loading="lazy" decoding="async" draggable="false">
    <span class="home-audience-compact" aria-hidden="true">
      <img src="/concept-02/assets/audience/${key}-portrait.webp" alt="" loading="lazy" decoding="async" draggable="false">
    </span>
    <span class="home-audience-scrim" aria-hidden="true"></span>
    <span class="home-audience-plus" aria-hidden="true"><span class="home-audience-lens"></span>${expandIcon}</span>
    <div class="home-audience-content">
      <h3>${en[0]}</h3>
      <div class="home-audience-reveal" id="home-audience-${key}">
        <div class="home-audience-details">
          <p>${en[1]}</p>
          <div class="home-audience-action">
            <a class="home-action entry-store market-glass-surface" data-home-action="explore" href="${href}">
              ${glassActionContent(en[2], `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>`)}
            </a>
          </div>
        </div>
      </div>
    </div>
    <button type="button" class="home-audience-select" aria-controls="home-audience-${key}"></button>
  </article>`).join('')}</div>`;

const controls = Array.from(deck.querySelectorAll('article'), card => {
  const link = card.querySelector('a');
  return {
    card, link, label: link.lastElementChild, title: card.querySelector('h3'),
    lens: card.querySelector('.home-audience-lens'),
    description: card.querySelector('p'), reveal: card.querySelector('.home-audience-reveal'),
    select: card.querySelector('button'),
  };
});

function setActive(selected) {
  controls.forEach(({card, reveal, select}, index) => {
    const active = index === selected;
    card.dataset.active = String(active);
    reveal.inert = !active;
    select.disabled = active;
    select.setAttribute('aria-expanded', String(active));
  });
}

function updateLanguage() {
  const fa = (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa';
  controls.forEach(({select, label, title, description}, index) => {
    const {en, fa: persian} = cards[index];
    const [heading, detail, action] = en.map((phrase, i) => regional?.t?.(phrase, persian[i]) ?? (fa ? persian[i] : phrase));
    title.textContent = heading;
    description.textContent = detail;
    label.textContent = action;
    select.setAttribute('aria-label', regional?.t?.(`Expand ${en[0]}`, `باز کردن کارت ${persian[0]}`) ??
      (fa ? `باز کردن کارت ${heading}` : `Expand ${heading}`));
  });
}

controls.forEach(({select, link}, index) => {
  select.addEventListener('click', event => {
    setActive(index);
    if (event.detail === 0) link.focus({preventScroll: true});
  });
});
setActive(0);
updateLanguage();

function mount() {
  let mounted = false;
  function attach() {
    const legacy = main.querySelector(gridSelector);
    if (!legacy || legacy.previousElementSibling === deck) return;
    legacy.before(deck);
    if (!mounted) {
      mounted = true;
      for (const {link, lens} of controls) {
        mountGlassAction(link).catch(() => {});
        mountClearGlass(lens);
      }
    }
  }
  attach();
  updateLanguage();
  new MutationObserver(records => {
    if (!deck.isConnected || records.some(({removedNodes}) => [...removedNodes].includes(deck))) attach();
  }).observe(main, {childList: true, subtree: true});
  new MutationObserver(updateLanguage).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
}

if (main) {
  if (performance.getEntriesByName('framer-hydration-effects-end').length) mount();
  else {
    const observer = new PerformanceObserver(entries => {
      if (!entries.getEntriesByName('framer-hydration-effects-end').length) return;
      observer.disconnect();
      mount();
    });
    observer.observe({type: 'mark', buffered: true});
  }
}
