import {getMarket, markets} from './markets.mjs?v=1';

// These two artwork variants match the original language switcher.
const originalFlags = {
  gb: '<rect width="30" height="22" rx="5" fill="#18336b"/><path stroke="#fff" stroke-width="5" d="M0 0l30 22M30 0L0 22"/><path stroke="#c73440" stroke-width="2" d="M0 0l30 22M30 0L0 22"/><path stroke="#fff" stroke-width="8" d="M15 0v22M0 11h30"/><path stroke="#c73440" stroke-width="4" d="M15 0v22M0 11h30"/>',
  ir: '<rect width="30" height="22" rx="5" fill="#fff"/><path fill="#239f40" d="M0 0h30v7.33H0z"/><path fill="#da0000" d="M0 14.67h30V22H0z"/><g fill="none" stroke="#da0000" stroke-width=".75"><path d="M15 8.3v5.5m-1.2-4.5q-3 2 .2 4m2.2-4q3 2-.2 4m-2.2-4q1.2 2 2.4 0m-2.5 4h2.6"/></g>',
};

const languageDefaults = {
  en: 'en-GB',
  fa: 'fa-IR',
  es: 'es-ES',
  de: 'de-DE',
  zh: 'zh-CN',
  ar: 'ar-AE',
};

export const marketFlagFiles = [...new Set(markets.map(market => market.region.toLowerCase()))]
  .filter(country => !Object.hasOwn(originalFlags, country))
  .map(country => country + '.svg');

export function shortLanguage(code) {
  const language = getMarket(code)?.language?.split('-')[0] ?? String(code ?? '').toLowerCase();
  return Object.hasOwn(languageDefaults, language) ? language.toUpperCase() : '';
}

export function localeFlag(code) {
  const input = String(code ?? '').toLowerCase();
  const market = getMarket(input) ?? getMarket(languageDefaults[input]);
  if (!market) return '';
  const country = market.region.toLowerCase();
  const common = 'class="locale-flag" width="30" height="22" aria-hidden="true"';
  return Object.hasOwn(originalFlags, country)
    ? `<svg ${common} viewBox="0 0 30 22" focusable="false">${originalFlags[country]}</svg>`
    : `<img ${common} src="/locales/flags/${country}.svg" alt="" decoding="async">`;
}
