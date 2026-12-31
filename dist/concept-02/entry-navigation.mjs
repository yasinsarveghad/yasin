import {mountClearGlass} from './clear-glass.mjs?v=3';
import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';
import {legacyMarketPickerURL, regionalSwitchPath} from './legacy-market-route.mjs?v=6';
import {getMarket, routeFor} from '../locales/markets.mjs?v=2';
import {wireLocaleChoices} from '../locales/locale-preference.mjs?v=2';
import {chooseEntryLocale} from '../locales/locale-entry.mjs?v=6';
import {wireMarketSuggestion} from '../locales/market-suggestion.mjs?v=4';
import {localeFlag, shortLanguage} from '../locales/locale-flags.mjs?v=2';

const destinations = [
  ['work', 'Work', 'نمونه‌کارها'],
  ['services', 'Services', 'خدمات'],
  ['store', 'Store', 'فروشگاه'],
  ['about', 'About', 'درباره'],
  ['blog', 'Journal', 'مجله'],
];
const pageURL = route => {
  const regional = window.PortfolioRegional;
  const path = route === 'store' ? 'templates' : route === 'blog' ? 'journal' : route;
  if (regional) return regional.href(route === 'home' ? '' : path);
  const requested = new URLSearchParams(location.search).get('lang');
  const page = document.documentElement;
  const locale = page.dataset.fixedLocale || (requested === 'en' || requested === 'fa' ? requested : page.lang === 'fa' ? 'fa' : '');
  const query = locale === 'fa' || locale === 'en' ? '?lang=' + locale : '';
  return '/' + path + '/' + query;
};

const languages = [
  {title: 'English', locale: 'en-US', legacy: 'en', flag: 'en-GB'},
  {title: 'Español', locale: 'es-ES'},
  {title: 'Deutsch', locale: 'de-DE'},
  {title: '简体中文', locale: 'zh-CN'},
  {title: 'العربية', locale: 'ar-AE'},
  {title: 'فارسی', locale: 'fa-IR', legacy: 'fa'},
];
const languageLabel = {
  en: 'Change language',
  fa: 'تغییر زبان',
  es: 'Cambiar idioma',
  de: 'Sprache wechseln',
  'zh-cn': '切换语言',
  'zh-tw': '切換語言',
  ar: 'تغيير اللغة',
};
const regionLabels = {
  en: ['Regions', 'All languages and regions'],
  fa: ['منطقه‌ها', 'همهٔ زبان‌ها و منطقه‌ها'],
  es: ['Regiones', 'Todos los idiomas y regiones'],
  de: ['Regionen', 'Alle Sprachen und Regionen'],
  'zh-cn': ['地区', '所有语言和地区'],
  'zh-tw': ['地區', '所有語言和地區'],
  ar: ['المناطق', 'جميع اللغات والمناطق'],
};
const choiceContent = (locale, flag = locale) =>
  `${localeFlag(flag)}<span class="language-code" aria-hidden="true">${shortLanguage(locale)}</span>`;
const languageChoices = languages.map(({title, locale, legacy, flag = locale}) =>
  `<a href="${routeFor(locale)}" hreflang="${legacy ?? locale}" lang="${legacy ?? locale}" aria-label="${title}" data-locale-choice="${locale}"${legacy ? ` data-legacy-language="${legacy}"` : ''}>
    ${choiceContent(locale, flag)}
  </a>`
).join('');

function themeForLinks() {
  const theme = document.documentElement.dataset.theme;
  if (theme !== 'light' && theme !== 'dark') return '';
  const requested = new URLSearchParams(location.search).get('theme');
  if (requested === 'light' || requested === 'dark') return theme;
  try {
    if (window.localStorage.getItem('yasin-portfolio-theme') === theme) return '';
  } catch {
    // An explicit theme still works when browser storage is unavailable.
  }
  return theme;
}

function mountLanguagePicker(picker, currentRoute, syncMarketMenu) {
  const regional = window.PortfolioRegional;
  const currentMarket = getMarket(regional?.code);
  const trigger = picker.querySelector('button');
  const currentFlag = trigger.querySelector('[data-current-language-flag]');
  const panel = picker.querySelector('.language-options');
  const options = panel.querySelectorAll('[data-locale-choice]');
  const getLanguage = () => window.PortfolioLanguage?.current ?? document.documentElement.lang;
  const setOpen = open => {
    picker.toggleAttribute('data-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  };
  function sync() {
    const locale = getLanguage();
    const flag = currentMarket?.code ?? (locale === 'fa' ? 'fa-IR' : 'en-GB');
    if (currentFlag.dataset.flag !== flag) {
      currentFlag.innerHTML = localeFlag(flag);
      currentFlag.dataset.flag = flag;
    }
    trigger.setAttribute('aria-label', languageLabel[currentMarket?.language ?? locale] ?? languageLabel.en);
    updateLinks(locale);
    syncMarketMenu();
  }
  function updateLinks(active) {
    const theme = themeForLinks();
    const path = regionalSwitchPath(location, currentRoute(), theme, regional?.path);
    for (const [index, option] of options.entries()) {
      if (currentMarket) {
        const base = languages[index].locale;
        const locale = getMarket(base.split('-')[0] + '-' + currentMarket.region) ?? getMarket(base);
        if (option.dataset.regionChoice !== locale.code) {
          option.dataset.regionChoice = locale.code;
          option.dataset.localeChoice = locale.code;
          option.lang = option.hreflang = locale.code;
          option.setAttribute('aria-label', locale.languageName);
          option.innerHTML = choiceContent(locale.code);
        }
        if (locale.code === currentMarket.code) option.setAttribute('aria-current', 'true');
        else option.removeAttribute('aria-current');
        option.href = routeFor(locale, path);
        continue;
      }
      const legacy = option.dataset.legacyLanguage;
      if (legacy === active) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
      if (!legacy) {
        option.href = routeFor(option.dataset.localeChoice, path);
        continue;
      }
      const alternate = document.documentElement.dataset.fixedLocale &&
        document.head.querySelector(`link[rel="alternate"][hreflang="${legacy}"]`);
      const url = new URL(alternate?.href ?? location.href);
      if (!alternate) url.searchParams.set('lang', legacy);
      else {
        url.search = location.search;
        url.searchParams.delete('lang');
        url.hash = location.hash;
      }
      if (theme) url.searchParams.set('theme', theme);
      option.href = url.href;
    }
  }
  trigger.addEventListener('click', () => {
    sync();
    setOpen(panel.inert);
  });
  panel.addEventListener('click', event => {
    const option = event.target.closest?.('[data-locale-choice]');
    if (!option || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const legacy = option.dataset.legacyLanguage;
    const alreadySelected = currentMarket ? option.dataset.localeChoice === currentMarket.code : getLanguage() === legacy;
    const interfaceLanguage = !document.documentElement.dataset.fixedLocale && window.PortfolioLanguage;
    if (!alreadySelected && (currentMarket || !legacy || !interfaceLanguage)) return;
    event.preventDefault();
    if (!alreadySelected) interfaceLanguage.set(legacy);
    sync();
    setOpen(false);
    trigger.focus();
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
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
  return {close: () => setOpen(false), sync};
}

// CSSOM presence alone does not prove that the header has its intended layout.
function waitForEntryStyles({styles, header, reveal, onStyleError}) {
  const nav = header.querySelector('nav');
  const position = 'absolute';
  let settled = false;
  let fallbackShown = false;
  let pollTimer;
  let fallbackTimer;
  let attempts = 0;
  const notifyFallback = () => {
    if (settled || fallbackShown) return;
    fallbackShown = true;
    onStyleError?.();
  };
  const cleanup = () => {
    clearTimeout(pollTimer);
    clearTimeout(fallbackTimer);
    styles.removeEventListener('load', onLoad);
    styles.removeEventListener('error', onError);
  };
  const check = () => {
    if (settled) return true;
    // Check rendered CSS, not merely the existence of a CSSOM object.
    const computed = getComputedStyle(header);
    if (computed.position !== position || !computed.getPropertyValue('--entry-ink').trim() ||
        getComputedStyle(nav).display !== 'grid') return false;
    settled = true;
    cleanup();
    reveal();
    return true;
  };
  function retry() {
    clearTimeout(pollTimer);
    if (check()) return;
    // Keep the polling bounded. A late stylesheet load may still recover.
    if (++attempts < 20) pollTimer = setTimeout(retry, 50);
  }
  function onLoad() {
    attempts = 0;
    retry();
  }
  function onError() {
    if (settled) return;
    notifyFallback();
    settled = true;
    cleanup();
  }
  styles.addEventListener('load', onLoad);
  styles.addEventListener('error', onError);
  if (onStyleError) fallbackTimer = setTimeout(notifyFallback, 1000);
  // Preloaded/already-applied CSS can reveal immediately; an early sheet cannot.
  if (!check() && styles.sheet) retry();
}

export function mountEntryNavigation({dock, dialog, navigate, openMenu, currentRoute, onReady, onStyleError}) {
  const regional = window.PortfolioRegional;
  const persian = (regional?.language ?? document.documentElement.lang) === 'fa';
  const label = (english, farsi) => persian ? farsi : english;
  const link = (route, text, className = '', accessibleName = '') =>
    `<a href="${pageURL(route)}" data-entry-route="${route}" class="${className}"${accessibleName ? ` aria-label="${accessibleName}"` : ''}>${text}</a>`;
  const storeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="7" width="16" height="14" rx="3"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>';
  const header = document.createElement('header');
  header.className = 'entry-navigation';
  const homeOverlay = Boolean(window.PortfolioHome || location.pathname.startsWith('/kaviyan-concept/'));
  if (homeOverlay) {
    header.classList.add('entry-navigation-overlay');
  }
  header.hidden = true;
  // Do not let an unstyled header enter the document flow.
  if (homeOverlay) header.style.display = 'none';
  header.innerHTML = `<nav aria-label="${label('Site navigation', 'ناوبری سایت')}">
    <div class="entry-identity">${link('home', `<img src="/concept-02/favicon/favicon.svg" alt="" width="26" height="26">`, 'entry-brand', label('Yasin — Home', 'یاسین، صفحهٔ اصلی'))}<div class="entry-language">
      <span class="entry-language-lens" aria-hidden="true"></span>
      <button class="language-trigger" type="button" aria-expanded="false" aria-controls="entry-language-options">
        <span data-current-language-flag aria-hidden="true"></span><span class="language-caret" aria-hidden="true">⌄</span>
      </button>
      <div class="language-options" id="entry-language-options" inert>
        ${languageChoices}
      </div>
    </div></div>
    <div class="entry-links">${destinations.map(([route, en, fa]) => link(route, label(en, fa))).join('')}</div>
    <div class="entry-actions">
      ${link('store', glassActionContent(label('Explore Store', 'دیدن فروشگاه'), storeIcon), 'entry-store market-glass-surface')}
      ${link('contact', label('Connect', 'ارتباط'), 'entry-contact')}
    </div>
    <button type="button" class="entry-menu" aria-haspopup="dialog" aria-expanded="false">${label('Menu', 'منو')}</button>
  </nav>`;
  wireLocaleChoices(header);

  const stylesPath = '/concept-02/entry-navigation.css?v=21';
  let styles = document.head.querySelector(`link[rel="stylesheet"][href="${stylesPath}"]`);
  if (!styles) {
    styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = stylesPath;
    document.head.append(styles);
  }
  document.body.prepend(header);
  const dockRoot = dock.getRootNode();
  if (dockRoot !== document) {
    const dockStyles = styles.cloneNode();
    dockRoot.append(dockStyles);
  }
  const menu = header.querySelector('.entry-menu');
  const menuMarketLink = document.createElement('a');
  menuMarketLink.className = 'menu-market-link';
  const menuFooter = dialog.querySelector('.pairing-footer');
  menuFooter?.insertBefore(menuMarketLink, menuFooter.querySelector('.card-done'));
  function updateMarketMenu() {
    if (!menuFooter) return;
    const locale = regional?.language ?? document.documentElement.lang;
    menuMarketLink.href = legacyMarketPickerURL(location, currentRoute(), locale, themeForLinks(), regional?.path);
    const [caption, name] = regionLabels[locale] ?? regionLabels.en;
    menuMarketLink.textContent = caption;
    menuMarketLink.setAttribute('aria-label', name);
  }
  const languagePicker = mountLanguagePicker(header.querySelector('.entry-language'), currentRoute, updateMarketMenu);
  let marketChoice;
  const getSuggestedMarket = view => {
    if (regional) return Promise.resolve(regional.code);
    marketChoice ??= chooseEntryLocale(view);
    return marketChoice;
  };
  if (menuFooter) wireMarketSuggestion(menuMarketLink, {chooseLocale: getSuggestedMarket});
  let scrolled = window.scrollY >= 64;
  let frame = 0;
  function syncScroll() {
    frame = 0;
    scrolled = !dock.hasAttribute('data-awaiting-styles') && window.scrollY >= (scrolled ? 28 : 64);
    header.dataset.scrolled = String(scrolled);
    dock.dataset.entryHidden = String(!scrolled);
    if (scrolled && !header.inert) languagePicker.close();
    header.inert = scrolled;
    dock.inert = !scrolled;
  }
  let lastRoute;
  function updateRoute() {
    const current = currentRoute();
    if (current !== lastRoute) {
      languagePicker.close();
      languagePicker.sync();
    }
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
  const reveal = () => {
    syncScroll();
    updateRoute();
    document.body.classList.add('entry-navigation-ready');
    header.hidden = false;
    if (homeOverlay) header.style.removeProperty('display');
    onReady?.();
    mountClearGlass(header.querySelector('.entry-language-lens'));
    mountGlassAction(header.querySelector('.entry-store')).catch(() => {});
    window.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(syncScroll);
    }, {passive: true});
    window.addEventListener('pageshow', syncScroll);
    dock.addEventListener('portfolio-dock-ready', syncScroll, {once: true});
  };
  if (homeOverlay) waitForEntryStyles({styles, header, reveal, onStyleError});
  else if (styles.sheet) reveal();
  else {
    const timer = onStyleError ? setTimeout(onStyleError, 1000) : undefined;
    styles.addEventListener('load', () => {
      clearTimeout(timer);
      reveal();
    }, {once: true});
    if (onStyleError) styles.addEventListener('error', () => {
      clearTimeout(timer);
      onStyleError();
    }, {once: true});
  }
  return updateRoute;
}
