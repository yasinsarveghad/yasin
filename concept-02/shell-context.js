(() => {
  'use strict';

  const html = document.documentElement;
  const regional = window.PortfolioRegional;
  const parameters = new URLSearchParams(location.search);
  const requested = parameters.get('lang');
  let language = 'en';
  let theme = 'light';
  try {
    language = (requested === 'en' || requested === 'fa' ? requested : localStorage.getItem('yasin-portfolio-language')) === 'fa' ? 'fa' : 'en';
    const saved = localStorage.getItem('yasin-portfolio-theme');
    theme = ['light', 'dark'].includes(saved) ? saved : matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
  } catch {}
  if (regional) {
    language = regional.language === 'fa' ? 'fa' : regional.code;
    const appearance = parameters.get('theme');
    if (appearance === 'light' || appearance === 'dark') theme = appearance;
  } else language = html.dataset.fixedLocale || language;

  function sync() {
    html.lang = language;
    html.dataset.theme = theme;
    document.body.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('yasin-portfolio-theme', theme);
      if (!regional) localStorage.setItem('yasin-portfolio-language', language);
    } catch {}
    window.dispatchEvent(new CustomEvent('portfolio-context-change'));
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', {detail: theme}));
  }
  window.PortfolioTheme = {
    set(next) {theme = next === 'dark' ? 'dark' : 'light'; sync();},
    get current() {return theme;},
  };
  sync();
})();
