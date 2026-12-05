import {getMarket} from './markets.mjs?v=2';

const preferredKey = 'yasin-preferred-market';
const sessionKey = 'yasin-session-market';

function read(view, storage, key) {
  try {
    return getMarket(view[storage].getItem(key))?.code;
  } catch {
    return undefined;
  }
}

function write(view, storage, key, code) {
  try {
    view[storage].setItem(key, code);
  } catch {
    // Locale links work without browser storage.
  }
}

export function preferredLocale(view) {
  return read(view, 'localStorage', preferredKey) || read(view, 'sessionStorage', preferredKey);
}

export function sessionLocale(view) {
  return read(view, 'sessionStorage', sessionKey);
}

export function rememberSessionLocale(view, code) {
  const market = getMarket(code);
  if (market) write(view, 'sessionStorage', sessionKey, market.code);
}

export function rememberLocale(view, code) {
  const market = getMarket(code);
  if (!market) return;
  write(view, 'sessionStorage', preferredKey, market.code);
  write(view, 'localStorage', preferredKey, market.code);
}

export function wireLocaleChoices(root) {
  const view = root.defaultView || root.ownerDocument?.defaultView;
  if (!view) return;
  root.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const choice = event.target.closest?.('[data-locale-choice]');
    if (choice) rememberLocale(view, choice.dataset.localeChoice);
  }, {capture: true});
}
