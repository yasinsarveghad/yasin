const glowAsset = (name, width, height, attributes = 'loading="lazy"') =>
  `<img src="/concept-02/assets/glow/${name}" width="${width}" height="${height}" alt="" decoding="async" ${attributes}>`;

export function renderMobileAppGlow({t, guide}) {
  const asset = glowAsset;
  const cardStack = () => `<div class="glow-card-stack" data-reference-reveal="replay" aria-hidden="true">${[
    ['black', t('Mobile web', 'وب‌اپ موبایل')],
    ['gold', t('Native app', 'اپ بومی')],
    ['blue', t('Cross-platform', 'اپ چندسکویی')],
  ].map(([color,label]) => `<div class="glow-pass glow-pass--${color}"><span>${label}</span><b>YS</b></div>`).join('')}</div>`;
  const phoneContent = guide.d.workflow.map(([, , , title, detail], i) => [
    guide.e(title), guide.e(detail), [
      [t('Find a service','انتخاب خدمت'),t('Choose a time','انتخاب زمان'),t('View availability','دیدن زمان‌های آزاد')],
      [t('Selected appointment','نوبت انتخاب‌شده'),t('Details saved on device','اطلاعات روی گوشی ذخیره شد'),t('Retry when online','تلاش دوباره پس از اتصال')],
      [t('Availability checked','ظرفیت بررسی شد'),t('Confirmed by server','تأیید سرور'),t('Booking reference','شمارهٔ رزرو')],
      [t('Time and location','زمان و آدرس'),t('Change appointment','تغییر نوبت'),t('Reminder preferences','تنظیمات یادآوری')],
    ][i],
  ]);
  const phone = index => {
    const [title, description, rows] = phoneContent[index];
    return `<div class="glow-phone iphone-18-frame" aria-hidden="true">
      <div class="glow-device-camera iphone-18-island"></div>
      <div class="glow-device-screen iphone-18-screen">
        <div class="glow-device-status"><time dir="ltr">9:41</time><span>● ▰</span></div>
        <div class="glow-device-intro"><span class="glow-device-mark">YS</span><strong>${title}</strong></div>
        <div class="glow-device-tabs"><b>${t('Explore','جست‌وجو')}</b><span>${t('Bookings','رزروها')}</span><span>${t('Profile','پروفایل')}</span></div>
        <div class="glow-device-summary"><small>${t('Appointment','نوبت')}</small><strong>${description}</strong></div>
        ${index === 1 ? `<div class="glow-device-collage">${[
          ['rewards-abstract.webp',600,337], ['rewards-green.webp',363,480], ['rewards-purple.webp',452,600], ['rewards-orange.webp',387,480],
        ].map(([src,w,h]) => asset(src,w,h)).join('')}</div>` : ''}
        <div class="glow-device-rows">${rows.map((row,i) => `<div>${asset(['card-blue.webp','card-gold.webp','card-black.webp'][i],128,80)}<span>${row}</span><b>›</b></div>`).join('')}</div>
      </div>
    </div>`;
  };
  const foundations = guide.d.essentials.slice(0,3).map(([, title, body]) => [guide.e(title), guide.e(body)]);
  const approaches = guide.d.types.map(({label, body}) => [guide.e(label), guide.e(body)]);
  const showcases = [
    [t('Prototype','پروتوتایپ'),t('Make the first booking testable.','اولین رزرو را قابل‌آزمایش کنید.'),t('Start with one appointment from time selection to confirmation. Watch where people get stuck and test a different time before adding more screens.','یک نوبت را از انتخاب زمان تا تأیید نمونه‌سازی کنید. ببینید کاربر کجا مکث می‌کند و پیش از اضافه‌کردن صفحه‌های بیشتر، تغییر زمان را هم امتحان کنید.'),[t('User task','کار کاربر'),t('Availability','ظرفیت'),t('Confirmation','تأیید')]],
    [t('Development','توسعه'),t('Keep the booking through a dropped connection.','با قطع اتصال اطلاعات رزرو را نگه دارید.'),t('Save the chosen time and form details on the device when appropriate. Keep the booking visibly pending until the server rechecks availability and confirms it.','زمان انتخابی و اطلاعات لازم فرم را در صورت نیاز روی گوشی ذخیره کنید. تا سرور دوباره ظرفیت را بررسی و رزرو را تأیید نکرده، وضعیت را در انتظار تأیید نشان بدهید.'),[t('Saved input','ورودی ذخیره‌شده'),t('Pending state','در انتظار تأیید'),t('Server response','پاسخ سرور')]],
    [t('Testing and release','تست و انتشار'),t('Test the app on the phones people use.','اپ را روی گوشی‌هایی که کاربران دارند تست کنید.'),t('Check your main journey at small screen sizes, through a permission prompt and on a slow connection. Then define who monitors failures and ships updates.','مسیر اصلی را روی صفحهٔ کوچک، هنگام درخواست مجوز و با اینترنت کند امتحان کنید. بعد مشخص کنید چه کسی خطاها را پیگیری می‌کند و نسخه‌های بعدی را منتشر می‌کند.'),[t('Device tests','تست روی دستگاه'),t('Release readiness','آمادگی انتشار'),t('Maintenance','نگهداری')]],
  ];
  const editorial = [
    ['editorial-style.webp',660,497,t('Retail','فروشگاه')],
    ['editorial-shop.webp',660,660,t('Orders','سفارش‌ها')],
    ['rewards-purple.webp',452,600,t('Membership','عضویت')],
    ['editorial-listen.webp',480,480,t('Media','رسانه')],
    ['editorial-health.webp',453,600,t('Appointments','نوبت‌گیری')],
    ['editorial-travel.webp',336,600,t('Travel','سفر')],
    ['rewards-orange.webp',387,480,t('Local services','خدمات محلی')],
  ];
  const outputs = [
    [t('A reviewed first journey','بازبینی مسیر اصلی'),t('Get from the first screen to confirmation in one run. Repeat with a full slot and make sure the app offers another time.','در یک نوبت تست، از اولین صفحه تا تأیید پیش بروید. مسیر را با یک زمان پر تکرار کنید و ببینید آیا اپ زمان دیگری پیشنهاد می‌دهد.')],
    [t('A plan for weak connections','برنامه‌ای برای اتصال ضعیف'),t('Use a slow or disconnected test device to check what the app stores and what it needs to confirm with the server.','با گوشی تست و اتصال کند یا قطع بررسی کنید اپ چه اطلاعاتی نگه می‌دارد و برای تأیید کدام کار به سرور نیاز دارد.')],
    [t('An installation test','تست نصب'),t('Install a test build on the devices you intend to support. Check the first launch, text size, permissions and the upgrade from an earlier build.','نسخهٔ آزمایشی را روی گوشی‌های هدف نصب کنید. اولین اجرا، اندازهٔ متن، مجوزها و به‌روزرسانی از نسخهٔ قبلی را بررسی کنید.')],
    [guide.e(guide.d.essentials[3][1]), guide.e(guide.d.essentials[3][2])],
  ];
  const sectionHeader = (id, title, lead) => `<header class="glow-section-header"><h2 id="${id}">${title}</h2><p>${lead}</p></header>`;
  const phoneDemo = label => `<span class="glow-demo-label">${label}</span>`;
  const platforms = `<div class="glow-platforms" aria-label="${t('App store platforms','فروشگاه‌های اپلیکیشن')}">
        <span>${asset('app-store.svg',40,40,'')}<strong>iOS</strong><small>App Store</small></span>
        <span>${asset('play-store.svg',40,40,'')}<strong>Android</strong><small>Google Play</small></span>
      </div>`;
  const showcaseLinks = [
    [t('Try the booking demo', 'امتحان کردن دموی رزرو'), '#journey'],
    [t('Compare platforms', 'مقایسهٔ پلتفرم‌ها'), '#platforms'],
    [t('Prepare for launch', 'آماده‌سازی برای انتشار'), '#launch'],
  ];
  return `<header class="glow-hero" aria-labelledby="guide-title">
    <div class="glow-hero-copy">
      <h1 id="guide-title">${guide.e(guide.d.title)}</h1>
      <p>${guide.e(guide.d.lead)}</p>
      ${platforms}
      <div class="glow-hero-actions av-detail-actions">
        ${guide.jump(t('Try the booking demo','امتحان کردن دموی رزرو'),'#journey')}
        <a class="entry-contact entry-contact--standalone" href="${guide.e(guide.serviceUrl)}">${t('View the app service','دیدن سرویس ساخت اپلیکیشن')}</a>
      </div>
      ${guide.byline()}
    </div>
    <figure class="glow-hero-device">
      ${phone(0)}<figcaption class="glow-demo-label">${t('Example appointment app','نمونهٔ اپلیکیشن رزرو')}</figcaption>
    </figure>
  </header>

  <section class="glow-foundations" aria-labelledby="glow-foundations">
    ${sectionHeader('glow-foundations',t('What makes an app worth opening?','چه چیزی اپ را به انتخاب کاربر تبدیل می‌کند؟'),t('Start with a job people already want to do on their phones. A focused first version gives you something real to test before you commit to more screens.','با کاری شروع کنید که کاربر از قبل می‌خواهد با گوشی انجام دهد. نسخهٔ اولِ متمرکز به شما کمک می‌کند قبل از اضافه کردن صفحه‌های بیشتر، همان مسیر را امتحان کنید.'))}
    <div class="glow-foundation-grid">${foundations.map(([title,copy],i) => `<article>
      <div class="glow-foundation-visual" aria-hidden="true">${i === 0
        ? `<div class="glow-mini-schedule"><span>${t('Find a space','پیدا کردن فضا')}</span><span>${t('Pick a time','انتخاب زمان')}</span><span>${t('Confirm','تأیید')}</span></div>`
        : i === 1
          ? `<div class="glow-mini-platforms"><span>iOS</span><span>Android</span><span>Web</span></div>`
          : asset('secure.webp',256,252)}</div>
      <h3>${title}</h3><p>${copy}</p>
    </article>`).join('')}</div>
  </section>

  <section class="glow-approaches" id="platforms" aria-labelledby="glow-approaches">
    <div class="glow-approach-art">${cardStack()}</div>
    <div class="glow-approach-copy">
      <h2 id="glow-approaches">${t('Three ways to build a mobile app','سه مسیر برای ساخت اپلیکیشن موبایل')}</h2>
      <p>${guide.e(guide.d.decision.lead)}</p>
      <ul>${approaches.map(([title,copy]) => `<li><span class="glow-lens" aria-hidden="true">✓</span><div><h3>${title}</h3><p>${copy}</p></div></li>`).join('')}</ul>
    </div>
  </section>

  <section class="glow-showcase" id="glow-build-steps" aria-label="${t('Steps to build an app','مراحل ساخت اپلیکیشن')}">
    ${showcases.map(([label,title,copy,tags],i) => `<article class="glow-showcase-card">
      <div class="glow-showcase-copy"><span class="ys-section-tag" data-section-icon="process">${label}</span><h2>${title}</h2><p>${copy}</p>
        <ul>${tags.map(tag => `<li class="glow-lens">${tag}</li>`).join('')}</ul>
        ${guide.jump(...showcaseLinks[i])}</div>
      <div class="glow-showcase-device">${phone(i+1)}${phoneDemo(t('Illustrative app screen','نمای نمونهٔ اپلیکیشن'))}</div>
    </article>`).join('')}
  </section>

  <section class="glow-use-cases" aria-labelledby="glow-use-cases">
    <header><h2 id="glow-use-cases">${t('Where do people need your app?','کاربر کجا به اپ شما نیاز دارد؟')}</h2><p>${t('Think about the moment someone needs to book, order, check progress or return to an account on the go.','به لحظه‌ای فکر کنید که کسی می‌خواهد با گوشی رزرو کند، سفارش بدهد، وضعیت کاری را ببیند یا به حسابش برگردد.')}</p></header>
    <div class="glow-editorial-grid">${editorial.map(([src,w,h,label]) => `<figure data-reference-reveal="replay">${asset(src,w,h)}<figcaption class="glow-lens">${label}</figcaption></figure>`).join('')}</div>
  </section>

  <section class="glow-delivery" id="launch" aria-labelledby="glow-delivery">
    ${sectionHeader('glow-delivery',t('What to check before you publish','پیش از انتشار چه چیزهایی را بررسی کنید؟'),t('Use a build you can install to test the first journey. Set a clear release owner before publishing on the first platform.','مسیر اول را با نسخه‌ای که می‌توانید نصب کنید آزمایش کنید. پیش از انتشار روی پلتفرم اول، مسئول انتشار را مشخص کنید.'))}
    <div class="glow-delivery-grid">
      ${outputs.map(([title,copy],i) => `<article class="glow-output glow-output--${i+1}">
        <div class="glow-output-copy"><h3>${title}</h3><p>${copy}</p></div>
        <div class="glow-output-art" aria-hidden="true">${i===0 ? cardStack() : i===1 ? asset('global.webp',600,323) : i===2
          ? `<div class="glow-preview-receipt glow-lens" data-reference-reveal="replay"><span>✓</span><strong>${t('Build ready for testing','نسخه آمادهٔ تست است')}</strong><small>iOS · Android</small></div>`
          : `<div class="glow-release-steps">${[t('Test','تست'),t('Prepare','آماده‌سازی'),t('Release','انتشار')].map(step=>`<span class="glow-lens">${guide.e(step)} ✓</span>`).join('')}</div>`}</div>
      </article>`).join('')}
      <dl class="glow-delivery-metrics">${guide.d.decision.visual.slice(1).map(([label, detail]) => `<div><dt>${guide.e(label)}</dt><dd>${guide.e(detail)}</dd></div>`).join('')}
      </dl>
    </div>
  </section>`;
}
