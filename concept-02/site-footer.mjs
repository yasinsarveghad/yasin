import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const footer = document.querySelector('[data-yasin-footer]');
if (footer && !window.PortfolioRegional) {
  void import('./store-growth.mjs?v=1').then(({rememberStoreArrival}) => rememberStoreArrival()).catch(() => {});
}
const groups = portfolio => [
  ['Explore', 'کاوش', [
    ['Work', 'نمونه‌کارها', portfolio('work')],
    ['Services', 'خدمات', portfolio('services')],
    ['Store', 'فروشگاه', portfolio('store')],
  ]],
  ['Yasin', 'یاسین', [
    ['About', 'درباره', portfolio('about')],
    ['Journal', 'مجله', portfolio('blog')],
    ['Home', 'صفحهٔ اصلی', portfolio('home')],
  ]],
  ['Connect', 'ارتباط', [
    ['Contact', 'تماس', portfolio('contact')],
    ['Privacy', 'حریم خصوصی', '/privacy/'],
  ]],
];
const socials = [
  ['GitHub', 'گیت‌هاب', 'https://github.com/yasinsarveghad',
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'],
];

function socialItem(network, label, href, path) {
  const attributes = `class="ys-footer-social-item" data-network="${network.toLowerCase()}" aria-label="${label}"`;
  const icon = `<svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
  return href
    ? `<a ${attributes} href="${href}" target="_blank" rel="noopener noreferrer">${icon}</a>`
    : `<span ${attributes} role="link" aria-disabled="true">${icon}</span>`;
}

const projectIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 6h5v5M18 6l-8 8"/><path d="M11 6H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-4"/></svg>';
let disposeGlass;
let footerPanel, socialRow, clearanceFrame, hoveredSocial;
const mobileFooter = matchMedia('(max-width: 760px)');
const footerLayout = new ResizeObserver(scheduleFooterClearance);
const overlayState = new MutationObserver(scheduleFooterClearance);
const observedOverlays = new WeakSet();

function updateFooterClearance() {
  clearanceFrame = 0;
  const dock = document.getElementById('portfolio-navigation')?.shadowRoot?.querySelector('.liquid-nav')
    ?? document.querySelector('.liquid-nav[data-dock]');
  const kai = document.getElementById('yasin-companion');
  const launcher = kai?.shadowRoot?.querySelector('.chat-launcher');
  for (const overlay of [dock, kai]) {
    if (!overlay || observedOverlays.has(overlay)) continue;
    observedOverlays.add(overlay);
    footerLayout.observe(overlay);
    overlayState.observe(overlay, {attributes: true, attributeFilter: ['data-expanded', 'data-open']});
  }
  // Keep the controls clear through the wordmark and the bottom safe area.
  const mobileFooterVisible = mobileFooter.matches && footerPanel.getBoundingClientRect().top < window.innerHeight
    && footer.getBoundingClientRect().bottom > 0;
  const bounds = mobileFooter.matches ? null : socialRow.getBoundingClientRect();
  const clearance = 8;
  const clearsFooter = element => {
    if (!element) return false;
    if (mobileFooter.matches) return mobileFooterVisible;
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 &&
      bounds.left < rect.right + clearance && bounds.right > rect.left - clearance &&
      bounds.top < rect.bottom + clearance && bounds.bottom > rect.top - clearance;
  };
  if (dock && !dock.part.contains('footer-aware-dock')) dock.part.add('footer-aware-dock');
  document.documentElement.toggleAttribute('data-footer-clears-dock', dock?.dataset.expanded !== 'true' && clearsFooter(dock));
  document.documentElement.toggleAttribute('data-footer-clears-kai', !kai?.hasAttribute('data-open') && clearsFooter(launcher));
}

function scheduleFooterClearance() {
  if (!clearanceFrame) clearanceFrame = requestAnimationFrame(updateFooterClearance);
}

function setSocialHover(item) {
  if (hoveredSocial === item) return;
  hoveredSocial?.removeAttribute('data-social-hover');
  hoveredSocial = item;
  hoveredSocial?.setAttribute('data-social-hover', '');
}

function handleSocialPointer(event) {
  const item = event.target.closest('.ys-footer-social-item');
  if (event.pointerType === 'touch' || (event.pointerType === 'pen' && event.buttons !== 0)) {
    setSocialHover(undefined);
  } else if (item) {
    setSocialHover(item);
  }
}

function renderFooter() {
  setSocialHover(undefined);
  disposeGlass?.();
  const page = document.documentElement;
  const regional = window.PortfolioRegional;
  const persian = (regional?.language ?? window.PortfolioLanguage?.current ?? page.lang) === 'fa';
  const requested = new URLSearchParams(location.search).get('lang');
  const locale = page.dataset.fixedLocale || (requested === 'en' || requested === 'fa' ? requested : persian ? 'fa' : '');
  const query = locale ? '?lang=' + locale : '';
  const portfolio = route => {
    const path = route === 'home' ? '' : route === 'store' ? 'templates' : route === 'blog' ? 'journal' : route;
    if (regional) return regional.href(path);
    return (path ? '/' + path + '/' : '/') + query;
  };
  const label = (en, fa) => persian ? fa : en;
  footer.lang = regional?.code ?? label('en', 'fa');
  footer.dir = regional?.language === 'ar' ? 'rtl' : label('ltr', 'rtl');
  footer.innerHTML = `<div class="ys-footer-panel">
    <div class="ys-footer-top">
      <div class="ys-footer-brand">
        <a class="ys-footer-mark" href="${portfolio('home')}" aria-label="${label('Yasin — Home', 'یاسین، صفحهٔ اصلی')}">
          <img src="/concept-02/favicon/favicon.svg" width="40" height="40" alt="">
        </a>
        <h2>${label('AI systems.<br>Digital design.', 'سیستم‌های هوش مصنوعی.<br>طراحی دیجیتال.')}</h2>
        <p>${label('Automation, websites and interfaces by Yasin Sarveghad.', 'اتوماسیون، وب‌سایت و طراحی رابط کاربری از یاسین سروقد.')}</p>
        <a class="ys-footer-action entry-store market-glass-surface" href="${portfolio('contact')}">${glassActionContent(label('Start a project', 'شروع پروژه'), projectIcon)}</a>
      </div>
      ${groups(portfolio).map(([en, fa, links]) => `<nav aria-label="${label(en, fa)}">
        <h3>${label(en, fa)}</h3>
        <ul>${links.map(([en, fa, href]) => `<li><a href="${href}">${label(en, fa)}</a></li>`).join('')}</ul>
      </nav>`).join('')}
    </div>
    <div class="ys-footer-bottom">
      <small>© ${new Date().getFullYear()} ${label('Yasin Sarveghad', 'یاسین سروقد')}</small>
      <div class="ys-footer-social" role="group" aria-label="${label('Social media', 'شبکه‌های اجتماعی')}">
        ${socials.map(([en, fa, href, path]) => socialItem(en, label(en, fa), href, path)).join('')}
      </div>
    </div>
    <div class="ys-footer-wordmark" aria-hidden="true" dir="ltr">Yasin</div>
  </div>`;
  footerPanel = footer.querySelector('.ys-footer-panel');
  socialRow = footer.querySelector('.ys-footer-social');
  scheduleFooterClearance();
  const action = footer.querySelector('.ys-footer-action');
  mountGlassAction(action).then(dispose => {
    if (action.isConnected) disposeGlass = dispose;
    else dispose?.();
  }).catch(() => {});
}

renderFooter();
footer.addEventListener('pointerover', handleSocialPointer);
footer.addEventListener('pointermove', handleSocialPointer);
footer.addEventListener('pointerout', event => {
  if (hoveredSocial?.contains(event.target) && !hoveredSocial.contains(event.relatedTarget)) setSocialHover(undefined);
});
footer.addEventListener('pointercancel', () => setSocialHover(undefined));
window.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') setSocialHover(undefined);
}, {passive: true, capture: true});
window.addEventListener('blur', () => setSocialHover(undefined));
window.addEventListener('pagehide', () => setSocialHover(undefined));
window.addEventListener('scroll', scheduleFooterClearance, {passive: true});
window.addEventListener('resize', scheduleFooterClearance, {passive: true});
window.visualViewport?.addEventListener('resize', scheduleFooterClearance, {passive: true});
window.addEventListener('pageshow', scheduleFooterClearance);
window.addEventListener('load', scheduleFooterClearance, {once: true});
footerLayout.observe(footer);
footerLayout.observe(document.body);
new MutationObserver(renderFooter).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['lang'],
});
