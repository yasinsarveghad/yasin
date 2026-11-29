'use strict';

function portfolioNextSteps(t) {
  const cards = [
    ['/templates/#market-catalog', '/concept-02/store-assets/product-overview.png', 1380, 720,
      t('Explore the template store', 'قالب‌های فروشگاه را ببینید'),
      t('Find a ready-made design you can adapt to your project.', 'یک طرح آماده پیدا کنید و آن را با پروژه‌تان تطبیق دهید.')],
    ['/concept-02/#/contact', '/concept-02/assets/audience/collaboration-portrait.webp', 1122, 1402,
      t('Send me a message', 'مستقیم به من پیام بدهید'),
      t('Tell me what you need. I’ll help you choose a starting point, for free.', 'بگویید چه نیاز دارید تا رایگان برای پیدا کردن نقطهٔ شروع مناسب راهنمایی‌تان کنم.')],
  ];

  return `<section class="ys-next-steps" aria-labelledby="ys-next-title">
    <header class="ys-next-header">
      <div>
        <span class="market-kicker">${t('YOUR NEXT STEP', 'قدم بعدی')}</span>
        <h2 id="ys-next-title">${t('Still looking?', 'هنوز دنبال گزینهٔ مناسبید؟')}<span>${t('Find the right way forward.', 'قدم بعدی را انتخاب کنید.')}</span></h2>
      </div>
      <p>${t('Explore ready-made designs or reach out for help finding the right fit.', 'طرح‌های آماده را ببینید یا برای انتخاب گزینهٔ مناسب مستقیم از من کمک بگیرید.')}</p>
    </header>
    <div class="ys-next-grid">
      ${cards.map(([href, src, width, height, title, description], index) => {
        const id = 'ys-next-card-' + index;
        return `<article class="ys-next-card">
          <a href="${href}" aria-labelledby="${id}">
            <div class="ys-next-media" aria-hidden="true">
              <img src="${src}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="">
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
