// The legacy catalogue renderer exposes its filter and mount functions via
// deferred classic scripts. This bridge only adapts the regional host.
const page = document.querySelector('[data-regional-service-index]');
if (page && typeof mountServicePage === 'function') {
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const syncTheme = () => {
    const theme = document.documentElement.dataset.theme ?? (systemTheme.matches ? 'dark' : 'light');
    document.body.classList.toggle('dark', theme === 'dark');
  };
  syncTheme();
  systemTheme.addEventListener('change', syncTheme);
  new MutationObserver(syncTheme).observe(document.documentElement, {attributeFilter: ['data-theme']});

  const requestedGroup = new URLSearchParams(location.search).get('category');
  if (Array.from(page.querySelectorAll('button[data-service-filter]'))
    .some(button => button.dataset.serviceFilter === requestedGroup)) {
    serviceFilter = requestedGroup;
  }

  const count = page.querySelector('[data-service-count]');
  const digits = new Intl.NumberFormat(document.documentElement.lang);
  const localizeCount = () => {
    const visible = page.querySelectorAll('[data-service-group]:not([hidden])').length;
    const text = page.dataset.countFormat.replace('{count}', digits.format(visible));
    if (count.textContent !== text) count.textContent = text;
  };
  new MutationObserver(localizeCount).observe(count, {childList: true});
  mountServicePage(page.parentElement);
  localizeCount();
}
