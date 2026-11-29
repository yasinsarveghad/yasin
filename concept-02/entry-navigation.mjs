import {mountClearGlass} from './clear-glass.mjs?v=3';
import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const destinations = [
  ['work', 'Work', 'نمونه‌کارها'],
  ['services', 'Services', 'خدمات'],
  ['store', 'Store', 'فروشگاه'],
  ['about', 'About', 'درباره'],
  ['blog', 'Journal', 'مجله'],
];
const pageURL = route => route === 'store' ? '/templates/' : route === 'blog' ? '/journal/' : '/concept-02/#/' + route;

const localeFlags = {
  en: '<svg viewBox="0 0 30 22" aria-hidden="true"><rect width="30" height="22" rx="5" fill="#18336b"/><path stroke="#fff" stroke-width="5" d="M0 0l30 22M30 0L0 22"/><path stroke="#c73440" stroke-width="2" d="M0 0l30 22M30 0L0 22"/><path stroke="#fff" stroke-width="8" d="M15 0v22M0 11h30"/><path stroke="#c73440" stroke-width="4" d="M15 0v22M0 11h30"/></svg>',
  fa: '<svg viewBox="0 0 30 22" aria-hidden="true"><rect width="30" height="22" rx="5" fill="#fff"/><path fill="#239f40" d="M0 0h30v7.33H0z"/><path fill="#da0000" d="M0 14.67h30V22H0z"/><g fill="none" stroke="#da0000" stroke-width=".75"><path d="M15 8.3v5.5m-1.2-4.5q-3 2 .2 4m2.2-4q3 2-.2 4m-2.2-4q1.2 2 2.4 0m-2.5 4h2.6"/></g></svg>',
};

function mountLanguagePicker(picker) {
  const trigger = picker.querySelector('button');
  const option = picker.querySelector('a');
  const panel = picker.querySelector('.language-options');
  const setOpen = open => {
    picker.toggleAttribute('data-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  };
  function sync() {
    const persian = (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa';
    const next = persian ? 'en' : 'fa';
    trigger.innerHTML = localeFlags[persian ? 'fa' : 'en'] + '<span class="language-caret" aria-hidden="true">⌄</span>';
    trigger.setAttribute('aria-label', persian ? 'انتخاب زبان' : 'Choose language');
    option.lang = next;
    option.innerHTML = localeFlags[next] + (persian ? '<span>EN</span>' : '<span>فا</span>');
    option.setAttribute('aria-label', persian ? 'English' : 'فارسی');
    updateHref();
  }
  function updateHref() {
    const url = new URL(location.href);
    url.searchParams.set('lang', option.lang);
    option.href = url.href;
  }
  trigger.addEventListener('click', () => {
    updateHref();
    setOpen(panel.inert);
  });
  option.addEventListener('click', event => {
    if (!window.PortfolioLanguage || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.PortfolioLanguage.set(option.lang);
    sync();
    setOpen(false);
    trigger.focus();
  });
  picker.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.inert) return;
    setOpen(false);
    trigger.focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!picker.contains(event.target)) setOpen(false);
  });
  new MutationObserver(sync).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  sync();
  return () => setOpen(false);
}

export function mountEntryNavigation({dock, dialog, navigate, openMenu, currentRoute}) {
  const persian = document.documentElement.lang === 'fa';
  const label = (english, farsi) => persian ? farsi : english;
  const link = (route, text, className = '', accessibleName = '') =>
    `<a href="${pageURL(route)}" data-entry-route="${route}" class="${className}"${accessibleName ? ` aria-label="${accessibleName}"` : ''}>${text}</a>`;
  const storeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="14" rx="3"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>';
  const header = document.createElement('header');
  header.className = 'entry-navigation';
  if (window.PortfolioHome || location.pathname.startsWith('/kaviyan-concept/')) {
    header.classList.add('entry-navigation-overlay');
  }
  header.hidden = true;
  header.innerHTML = `<nav aria-label="${label('Site navigation', 'ناوبری سایت')}">
    <div class="entry-identity">${link('home', `<img src="/concept-02/favicon/favicon.svg" alt="" width="26" height="26">`, 'entry-brand', label('Yasin — Home', 'یاسین، صفحهٔ اصلی'))}<div class="entry-language">
      <span class="entry-language-lens" aria-hidden="true"></span>
      <button class="language-trigger" type="button" aria-expanded="false" aria-controls="entry-language-options"></button>
      <div class="language-options" id="entry-language-options" inert><a></a></div>
    </div></div>
    <div class="entry-links">${destinations.map(([route, en, fa]) => link(route, label(en, fa))).join('')}</div>
    <div class="entry-actions">
      ${link('store', glassActionContent(label('Explore Store', 'دیدن فروشگاه'), storeIcon), 'entry-store market-glass-surface')}
      ${link('contact', label('Connect', 'ارتباط'), 'entry-contact')}
    </div>
    <button type="button" class="entry-menu" aria-haspopup="dialog" aria-expanded="false">${label('Menu', 'منو')}</button>
  </nav>`;

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = '/concept-02/entry-navigation.css?v=16';
  document.head.append(styles);
  document.body.prepend(header);
  const dockRoot = dock.getRootNode();
  if (dockRoot !== document) {
    const dockStyles = styles.cloneNode();
    dockRoot.append(dockStyles);
  }
  const menu = header.querySelector('.entry-menu');
  const closeLanguage = mountLanguagePicker(header.querySelector('.entry-language'));
  let scrolled = window.scrollY >= 64;
  let frame = 0;
  function syncScroll() {
    frame = 0;
    scrolled = window.scrollY >= (scrolled ? 28 : 64);
    header.dataset.scrolled = String(scrolled);
    dock.dataset.entryHidden = String(!scrolled);
    if (scrolled && !header.inert) closeLanguage();
    header.inert = scrolled;
    dock.inert = !scrolled;
  }
  let lastRoute;
  function updateRoute() {
    const current = currentRoute();
    if (current !== lastRoute) closeLanguage();
    lastRoute = current;
    const route = current.split('/')[0];
    for (const anchor of header.querySelectorAll('[data-entry-route]')) {
      if (anchor.dataset.entryRoute === route) anchor.setAttribute('aria-current', 'page');
      else anchor.removeAttribute('aria-current');
    }
  }
  header.addEventListener('click', event => {
    const anchor = event.target.closest('[data-entry-route]');
    if (anchor && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(anchor.dataset.entryRoute);
      return;
    }
    if (event.target === menu) {
      openMenu();
      menu.setAttribute('aria-expanded', String(dialog.open));
    }
  });
  dialog.addEventListener('close', () => {
    if (menu.getAttribute('aria-expanded') !== 'true') return;
    menu.setAttribute('aria-expanded', 'false');
    if (!header.inert) menu.focus({preventScroll: true});
  });
  styles.addEventListener('load', () => {
    syncScroll();
    updateRoute();
    document.body.classList.add('entry-navigation-ready');
    header.hidden = false;
    mountClearGlass(header.querySelector('.entry-language-lens'));
    mountGlassAction(header.querySelector('.entry-store')).catch(() => {});
    window.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(syncScroll);
    }, {passive: true});
    window.addEventListener('pageshow', syncScroll);
  }, {once: true});
  return updateRoute;
}
