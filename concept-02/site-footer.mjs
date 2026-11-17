import {glassActionContent, mountGlassAction} from './glass-action.mjs?v=1';

const footer = document.querySelector('[data-yasin-footer]');
const portfolio = route => '/concept-02/#/' + route;
const groups = [
  ['Explore', 'کاوش', [
    ['Work', 'نمونه‌کارها', portfolio('work')],
    ['Services', 'خدمات', portfolio('services')],
    ['Store', 'فروشگاه', '/templates/'],
  ]],
  ['Yasin', 'یاسین', [
    ['About', 'درباره', portfolio('about')],
    ['Journal', 'مجله', '/journal/'],
    ['Home', 'صفحهٔ اصلی', portfolio('home')],
  ]],
  ['Connect', 'ارتباط', [
    ['Contact', 'تماس', portfolio('contact')],
    ['LinkedIn', 'لینکدین', 'https://www.linkedin.com/in/viyakodesigns/'],
    ['Instagram', 'اینستاگرام', 'https://www.instagram.com/viyako.design/'],
  ]],
];
const socials = [
  ['X', 'https://x.com/ViyakoDesigns', '<path d="M4 4h4l12 16h-4L4 4Zm16 0L4 20"/>'],
  ['Instagram', 'https://www.instagram.com/viyako.design/', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'],
  ['LinkedIn', 'https://www.linkedin.com/in/viyakodesigns/', '<path d="M6 10v9m0-14h.01M11 19v-9m0 4a3.5 3.5 0 0 1 7 0v5"/>'],
];

const projectIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 6h5v5M18 6l-8 8"/><path d="M11 6H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-4"/></svg>';
let disposeGlass;

function renderFooter() {
  disposeGlass?.();
  const persian = (window.PortfolioLanguage?.current ?? document.documentElement.lang) === 'fa';
  const label = (en, fa) => persian ? fa : en;
  footer.lang = label('en', 'fa');
  footer.dir = label('ltr', 'rtl');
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
      ${groups.map(([en, fa, links]) => `<nav aria-label="${label(en, fa)}">
        <h3>${label(en, fa)}</h3>
        <ul>${links.map(([en, fa, href]) => `<li><a href="${href}">${label(en, fa)}</a></li>`).join('')}</ul>
      </nav>`).join('')}
    </div>
    <div class="ys-footer-bottom">
      <small>© ${new Date().getFullYear()} ${label('Yasin Sarveghad', 'یاسین سروقد')}</small>
      <div class="ys-footer-social">
        ${socials.map(([name, href, path]) => `<a href="${href}" aria-label="${name}">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>
        </a>`).join('')}
      </div>
    </div>
    <div class="ys-footer-wordmark" aria-hidden="true" dir="ltr">Yasin</div>
  </div>`;
  const action = footer.querySelector('.ys-footer-action');
  mountGlassAction(action).then(dispose => {
    if (action.isConnected) disposeGlass = dispose;
    else dispose?.();
  }).catch(() => {});
}

renderFooter();
new MutationObserver(renderFooter).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['lang'],
});
