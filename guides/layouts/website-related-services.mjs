const selections = {
  websites: {
    heading: [['Templates for', 'قالب‌هایی برای'], ['your next website.', 'وب‌سایت بعدی شما']],
    cards: [
      ['aspectly-pro', 'A Framer storefront with a clear path from browsing to product details.', 'قالب فروشگاهی Framer با مسیری روشن از مرور محصولات تا صفحهٔ جزئیات.'],
      ['coachly', 'A Framer site for presenting services, showing your work and inviting enquiries.', 'قالب Framer برای معرفی خدمات، نمایش نمونه‌کار و دریافت درخواست همکاری.'],
      ['marketlypro', 'A one-page Framer layout to explain a product and give visitors a clear next step.', 'قالب تک‌صفحه‌ای Framer برای معرفی محصول و مشخص کردن قدم بعدی بازدیدکننده.'],
    ],
  },
  'interface-design': {
    heading: [['Templates to explore', 'قالب‌هایی برای بررسی'], ['different user journeys.', 'مسیرهای مختلف کاربر']],
    cards: [
      ['eldaro', 'A Figma service layout to explore content hierarchy before development.', 'طرح صفحهٔ خدمات در Figma برای بررسی اولویت محتوا پیش از توسعه.'],
      ['coachlypro', 'A Figma portfolio and service template to plan the journey from first impression to enquiry.', 'قالب نمونه‌کار و خدمات در Figma برای طراحی مسیر کاربر از اولین بازدید تا درخواست همکاری.'],
      ['aspectly-pro', 'A Framer storefront for exploring how shoppers move from a collection to an item.', 'قالب فروشگاهی Framer برای بررسی مسیر کاربر از مرور مجموعه تا انتخاب محصول.'],
    ],
  },
  'ai-systems': {
    heading: [['Templates to introduce', 'قالب‌هایی برای معرفی'], ['your AI assistant.', 'دستیار هوش مصنوعی شما']],
    cards: [
      ['marketlypro', 'A one-page Framer layout to show what your assistant does and direct users to a demo.', 'قالب تک‌صفحه‌ای Framer برای توضیح کار دستیار و هدایت بازدیدکننده به دمو.'],
      ['mindspring', 'A multipage Framer site for explaining an AI product and presenting its use cases.', 'قالب چندصفحه‌ای Framer برای معرفی محصول هوش مصنوعی و نمایش کاربردهای آن.'],
      ['avelio', 'A Framer software site for showing example conversations and explaining when to ask for human help.', 'قالب وب‌سایت نرم‌افزاری در Framer برای نمایش گفت‌وگوهای نمونه و توضیح زمان مراجعه به پشتیبانی انسانی.'],
    ],
  },
  dashboards: {
    heading: [['Templates to present', 'قالب‌هایی برای معرفی'], ['your dashboard.', 'داشبورد شما']],
    cards: [
      ['mindspring', 'A Framer site to show dashboard screens and explain which decisions they support.', 'قالب Framer برای نمایش صفحات داشبورد و توضیح اینکه به چه تصمیم‌هایی کمک می‌کنند.'],
      ['avelio', 'A multipage Framer site for presenting dashboard features to different teams.', 'قالب چندصفحه‌ای Framer برای معرفی امکانات داشبورد به تیم‌های مختلف.'],
      ['marketlypro', 'A one-page Framer layout for a dashboard preview and a focused demo invitation.', 'قالب تک‌صفحه‌ای Framer برای پیش‌نمایش داشبورد و دعوت به دیدن دمو.'],
    ],
  },
  software: {
    heading: [['Templates to launch', 'قالب‌هایی برای معرفی'], ['your software.', 'نرم‌افزار شما']],
    cards: [
      ['mindspring', 'A multipage Framer site for explaining a software product, its features and who uses it.', 'قالب چندصفحه‌ای Framer برای معرفی نرم‌افزار، امکانات و کاربران آن.'],
      ['avelio', 'A Framer software site to walk visitors through an example and invite them to try a demo.', 'قالب وب‌سایت نرم‌افزاری در Framer برای توضیح کار با یک نمونه و دعوت به دیدن دمو.'],
      ['marketlypro', 'A one-page Framer layout to launch a product preview or open a waitlist.', 'قالب تک‌صفحه‌ای Framer برای معرفی نسخهٔ اولیهٔ محصول یا ثبت‌نام در فهرست انتظار.'],
    ],
  },
  'mobile-apps': {
    heading: [['Templates for', 'قالب‌هایی برای'], ['your app launch page.', 'صفحهٔ معرفی اپلیکیشن شما']],
    cards: [
      ['marketlypro', 'A one-page Framer layout to introduce an app and give visitors a clear download link.', 'قالب تک‌صفحه‌ای Framer برای معرفی اپلیکیشن و نمایش لینک دانلود در جای مشخص.'],
      ['avelio', 'A Framer software site for showing app screens, use cases and the first steps.', 'قالب وب‌سایت نرم‌افزاری در Framer برای نمایش صفحات اپلیکیشن، کاربردها و مراحل شروع.'],
      ['mindspring', 'A multipage Framer website for an app that needs feature pages and a fuller product story.', 'قالب چندصفحه‌ای Framer برای معرفی اپلیکیشنی که به صفحات امکانات و توضیحات کامل‌تر نیاز دارد.'],
    ],
  },
  motion: {
    heading: [['Templates for trying', 'قالب‌هایی برای امتحان کردن'], ['motion in context.', 'موشن در موقعیت واقعی']],
    cards: [
      ['aspectly-pro', 'A Framer storefront to explore where motion can help people scan and select products.', 'قالب فروشگاهی Framer برای بررسی اینکه موشن کجا به مرور و انتخاب محصول کمک می‌کند.'],
      ['coachly', 'A Framer service layout to test how transitions guide attention from a project to an enquiry.', 'قالب خدمات Framer برای آزمایش اینکه حرکت چطور توجه را از نمونه‌کار به درخواست همکاری هدایت می‌کند.'],
      ['mindspring', 'A Framer software website to explore pacing when presenting features on a page.', 'قالب وب‌سایت نرم‌افزاری در Framer برای بررسی ریتم نمایش امکانات در یک صفحه.'],
    ],
  },
  automation: {
    heading: [['Templates to explain', 'قالب‌هایی برای توضیح'], ['an automated workflow.', 'یک گردش‌کار خودکار']],
    cards: [
      ['mindspring', 'A Framer site for showing a workflow from its first trigger to the result.', 'قالب Framer برای نمایش مراحل گردش‌کار از رویداد آغازگر تا نتیجه.'],
      ['marketlypro', 'A one-page Framer layout for presenting one automation and inviting visitors to see it run.', 'قالب تک‌صفحه‌ای Framer برای معرفی یک اتوماسیون و دعوت به دیدن اجرای آن.'],
      ['avelio', 'A multipage Framer software site for explaining integrations and showing a practical example.', 'قالب چندصفحه‌ای Framer برای توضیح اتصال ابزارها و نمایش یک نمونهٔ کاربردی.'],
    ],
  },
  'technical-support': {
    heading: [['Templates to compare', 'قالب‌هایی برای مقایسهٔ'], ['key website paths.', 'مسیرهای اصلی وب‌سایت']],
    cards: [
      ['aspectly-pro', 'A Framer storefront to look at while reviewing the path from a collection to a product.', 'قالب فروشگاهی Framer برای مقایسه هنگام بررسی مسیر مجموعه تا صفحهٔ محصول.'],
      ['shoply-pro', 'A Webflow storefront to compare product and collection layouts on mobile.', 'قالب فروشگاهی Webflow برای مقایسهٔ چیدمان محصول و مجموعه در موبایل.'],
      ['avelio-premium', 'A Webflow service site to compare how visitors move from the service overview to contact.', 'قالب وب‌سایت خدماتی Webflow برای مقایسهٔ مسیر بازدیدکننده از معرفی خدمات تا تماس.'],
    ],
  },
};

const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

export const relatedProductIds = service => selections[service].cards.map(([id]) => id);

export function renderRelatedProducts(service, {products, lang, t, e}) {
  const selection = selections[service];
  if (!selection) throw new Error(`Missing related product selection for ${service}.`);
  const locale = new URLSearchParams({lang});

  return `<section class="website-related-services" id="related-products" aria-labelledby="related-products-title">
    ${service === 'websites' ? '<span id="related-services" aria-hidden="true" style="display:block;scroll-margin-block-start:inherit"></span>' : ''}
    <header class="website-services-intro">
      <p class="website-services-eyebrow" data-site-section-tag data-section-icon="grid">${t('Related products', 'محصولات مرتبط')}</p>
      <h2 id="related-products-title">${selection.heading.map(line => e(t(...line))).join('<br>')}</h2>
    </header>
    <ul class="website-services-grid">
      ${selection.cards.map(([id, en, fa]) => {
        const product = products.find(item => item.id === id);
        if (!product) throw new Error(`Missing store product ${id} for guide ${service}.`);
        const titleId = 'related-product-' + id;
        const href = `/templates/${product.id}/?${locale}`;
        const price = product.price ? '$' + product.price : t('Free', 'رایگان');
        return `<li>
          <a class="website-service-option" href="${e(href)}" aria-labelledby="${titleId}" aria-describedby="${titleId}-description ${titleId}-pricing">
            <span class="website-service-thumb"><img class="website-service-image" src="${e(product.image)}" alt="" width="800" height="1200" loading="lazy" decoding="async"></span>
            <div class="website-service-copy">
              <h3 id="${titleId}"><bdi>${e(product.name)}</bdi></h3>
              <p id="${titleId}-description">${e(t(en, fa))}</p>
            </div>
            <div class="website-service-footer">
              <div id="${titleId}-pricing"><small>${t('Preview price', 'قیمت نمونه')}</small><strong><bdi>${e(price)}</bdi></strong></div>
              <span class="website-service-arrow guide-lens" aria-hidden="true">${arrow}</span>
            </div>
          </a>
        </li>`;
      }).join('')}
    </ul>
  </section>`;
}
