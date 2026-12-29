void import('/concept-02/cookie-consent.mjs?v=ys-cookie-v4').catch(() => {});
import {detectMarket} from '../locales/locale-detection.mjs?v=2';
import {preferredLocale, sessionLocale} from '../locales/locale-preference.mjs?v=2';
import {directoryLanguages, getMarket, routeFor} from '../locales/markets.mjs?v=2';

const english = {
  title: 'Page not found', message: 'This page may have moved or the link may be incorrect.',
  home: 'Back to home', services: 'Explore services', contact: 'Report a broken link',
};
const copy = {
  fa: {
    brand: 'یاسین سروقد', title: 'صفحه پیدا نشد', message: 'ممکن است این صفحه جابه‌جا شده باشد یا نشانی آن درست نباشد.',
    home: 'بازگشت به خانه', services: 'مشاهدهٔ خدمات', contact: 'گزارش لینک خراب',
  },
  ar: {
    title: 'الصفحة غير موجودة', message: 'ربما نُقلت هذه الصفحة أو أن الرابط غير صحيح.',
    home: 'العودة إلى الرئيسية', services: 'استكشف الخدمات', contact: 'أبلغ عن رابط معطّل',
  },
  de: {
    title: 'Seite nicht gefunden', message: 'Möglicherweise wurde diese Seite verschoben oder der Link ist fehlerhaft.',
    home: 'Zur Startseite', services: 'Leistungen ansehen', contact: 'Defekten Link melden',
  },
  es: {
    title: 'Página no encontrada', message: 'Es posible que esta página haya cambiado de dirección o que el enlace no sea correcto.',
    home: 'Volver al inicio', services: 'Ver servicios', contact: 'Informar de un enlace roto',
  },
  'zh-cn': {
    title: '找不到页面', message: '此页面可能已移动，或链接有误。',
    home: '返回首页', services: '查看服务', contact: '报告失效链接',
  },
  'zh-tw': {
    title: '找不到頁面', message: '此頁面可能已移動，或連結有誤。',
    home: '返回首頁', services: '查看服務', contact: '回報失效連結',
  },
};

export function localizeNotFound(view) {
  const {document, navigator} = view;
  const url = new URL(view.location.href);
  const segments = url.pathname.split('/').filter(Boolean);
  const requested = url.searchParams.get('lang')?.toLowerCase();
  const legacyPersian = segments.at(-1) === 'fa' && ['guides', 'services', 'work', 'markets'].includes(segments[0]);
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const market = getMarket(segments[0]) ?? getMarket(requested) ?? getMarket(directoryLanguages[requested]) ??
    getMarket(legacyPersian ? 'fa-IR' : preferredLocale(view) || sessionLocale(view)) ??
    getMarket(detectMarket({languages}));
  const labels = {...english, brand: 'Yasin Sarveghad', ...copy[market.language]};

  document.documentElement.lang = market.code;
  document.documentElement.dir = market.dir;
  document.title = `${labels.title} · ${labels.brand}`;
  for (const element of document.querySelectorAll('[data-error-copy]')) {
    element.textContent = labels[element.dataset.errorCopy];
  }
  for (const link of document.querySelectorAll('[data-error-link]')) {
    link.href = routeFor(market, link.dataset.errorLink);
  }
}

if (typeof window !== 'undefined') localizeNotFound(window);
