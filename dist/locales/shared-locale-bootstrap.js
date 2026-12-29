(() => {
  void import('/concept-02/cookie-consent.mjs?v=ys-cookie-v4').catch(() => {});
  const regional = window.PortfolioRegional;
  if (!regional) return;
  void import('/concept-02/store-growth.mjs?v=1').then(({rememberStoreArrival}) => rememberStoreArrival()).catch(() => {});
  const root = document.documentElement;
  const base = '/' + regional.code.toLowerCase() + '/';
  const strings = regional.strings || {};
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const moneyFormats = new Map();
  const requestedTheme = new URLSearchParams(location.search).get('theme');
  if (requestedTheme === 'dark' || requestedTheme === 'light') {
    root.dataset.theme = requestedTheme;
    try { localStorage.setItem('yasin-portfolio-theme', requestedTheme); } catch {}
  }

  regional.href = (route = '', search, hash) => {
    const [, pathname, routeSearch, routeHash] = /^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/.exec(String(route));
    const path = pathname.replace(/^\/+|\/+$/g, '');
    const safe = /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path) ? path + '/' : '';
    const parameters = new URLSearchParams(routeSearch);
    if (search) {
      const additional = new URLSearchParams(search);
      for (const key of new Set(additional.keys())) parameters.delete(key);
      for (const [key, value] of additional) parameters.append(key, value);
    }
    parameters.delete('lang');
    if (!parameters.has('theme') && (requestedTheme === 'dark' || requestedTheme === 'light')) {
      parameters.set('theme', root.dataset.theme || requestedTheme);
    }
    const anchor = hash ?? routeHash;
    return base + safe + (parameters.size ? '?' + parameters.toString() : '')
      + (anchor ? '#' + String(anchor).replace(/^#/, '') : '');
  };

  regional.t = (source, persian) => {
    if (regional.language === 'fa' && persian !== undefined) return persian;
    const phrase = clean(source);
    return Object.hasOwn(strings, phrase) ? strings[phrase] : source;
  };
  regional.price = (amount, currency = 'USD') => {
    if (!moneyFormats.has(currency)) {
      moneyFormats.set(currency, new Intl.NumberFormat(regional.code, {
        style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: 0,
      }));
    }
    return moneyFormats.get(currency).format(amount);
  };

  window.PortfolioLocaleTranslate = regional.t;
  root.dataset.market = regional.code;
  root.dataset.regionalUi = '';
  // Approved components already have native Persian treatment. Keep using it
  // for that language while all other editions share the original renderers.
  root.lang = regional.language === 'fa' ? 'fa' : regional.code;
  root.dir = regional.dir || (['fa', 'ar'].includes(regional.language) ? 'rtl' : 'ltr');
})();
