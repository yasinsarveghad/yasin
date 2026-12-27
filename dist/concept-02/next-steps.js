'use strict';

function portfolioNextSteps(t) {
  const cards = [
    ['/templates/#market-catalog', '/concept-02/assets/services/next-step-template-store.webp', 1320, 743,
      t('Explore the template store', 'قالب‌های فروشگاه را ببینید'),
      t('Find a ready-made design you can adapt to your project.', 'یک طرح آماده پیدا کنید و آن را با پروژه‌تان تطبیق دهید.')],
    ['/concept-02/?intent=collaboration' + t('', '&lang=fa') + '#/contact', '/concept-02/assets/services/next-step-collaboration.webp', 1320, 743,
      t('Work with me directly', 'درخواست همکاری مستقیم'),
      t('Already working on a project? Tell me where your team needs a hand with design, development or troubleshooting.', 'پروژه‌ای در حال اجرا دارید؟ بگویید تیم‌تان در کدام بخش طراحی، توسعه یا رفع مشکل به همراهی نیاز دارد.')],
  ];

  return `<section class="ys-next-steps" aria-labelledby="ys-next-title">
    <header class="ys-next-header">
      <div>
        <span class="market-kicker">${t('YOUR NEXT STEP', 'قدم بعدی')}</span>
        <h2 id="ys-next-title"><span class="ys-next-emphasis">${t('Still looking?', 'هنوز دنبال گزینهٔ مناسبید؟')}</span><span class="ys-next-subtitle">${t('Find the right way forward.', 'قدم بعدی را انتخاب کنید.')}</span></h2>
      </div>
      <p>${t('Pick a ready-made design to get started, or get in touch if you’d like to work together.', 'با یک طرح آماده شروع کنید یا اگر به همکاری نیاز دارید، مستقیم در تماس باشید.')}</p>
    </header>
    <div class="ys-next-grid">
      ${cards.map(([href, src, width, height, title, description], index) => {
        const id = 'ys-next-card-' + index;
        return `<article class="ys-next-card">
          <a href="${href}" aria-labelledby="${id}">
            <div class="ys-next-media" aria-hidden="true">
              <img src="${src}" srcset="${src.replace('.webp', '-720.webp')} 720w, ${src} 1320w" sizes="(max-width: 699px) calc(100vw - 48px), 580px" width="${width}" height="${height}" loading="lazy" decoding="async" alt="">
              <span class="ys-next-notch">
                <span class="ys-next-action"><span class="ys-next-lens"></span>
                  <svg class="ys-next-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>
                </span>
              </span>
            </div>
            <div class="ys-next-copy"><h3 id="${id}">${title}</h3><p>${description}</p></div>
          </a>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}
