const glowAsset = (name, width, height, attributes = 'loading="lazy"') =>
  `<img src="/concept-02/assets/glow/${name}" width="${width}" height="${height}" alt="" decoding="async" ${attributes}>`;

function renderGlowVisaStack() {
  return `<div class="glow-card-stack glow-visa-stack" data-reference-reveal="replay" aria-hidden="true" lang="en" dir="ltr">
    ${[['black','Black'],['gold','Gold'],['blue','Blue']].map(([color,label]) => `<div class="glow-pass glow-pass--${color}">
      ${glowAsset('card-texture.webp',404,229,'class="glow-visa-texture" loading="lazy"')}
      <small>One-time card</small>
      <div class="glow-visa-brand"><strong>${label}</strong>${glowAsset('visa.svg',77,25)}</div>
    </div>`).join('')}
  </div>`;
}

function renderGlowBankScreen(view) {
  const enabledTab = ['Overview','Cashback','Stocks','Cryptos'][view];
  const asset = glowAsset;
  const panel = (heading, content) => `<div class="glow-bank-panel"><div class="glow-bank-panel-title">${heading}<span>›</span></div>${content}</div>`;
  const balance = panel('Balance', `<div class="glow-bank-row glow-bank-row--cash">
    ${asset('bank-cash.svg',40,40)}<div><div><b>Cash</b><b>$467.20</b></div><small><span>Dollar</span><span>$370.13</span></small><small><span>Euro</span><span>€98.07</span></small></div>
  </div><div class="glow-bank-row glow-bank-row--cash">
    ${asset('bank-stocks.svg',40,40)}<div><div><b>Stocks</b><b>$2067.83</b></div><small><span>3 stocks</span><span class="glow-bank-gain">3.17%</span></small></div>
  </div>`);
  const cards = () => panel('Cards', [
    ['blue','Main','Debit','2424','$368.13'],['gold','Gold','Virtual','6589','$2.07'],['black','Black','Credit','3476','$120.000'],
  ].map(([color,name,kind,number,price]) => `<div class="glow-bank-row glow-bank-row--card">
    ${asset('card-'+color+'.webp',128,80)}<div><b>${name}</b><small>${kind} - ${number}</small></div><b>${price}</b>
  </div>`).join(''));
  const stocks = () => panel('Stocks', [
    ['stock-apple.svg',20,24,'Apple','AAPL','+6.38','219.62','+2.99%'],['stock-amd.svg',20,20,'AMD','AMD','+10.05','173.34','+6.23%'],['stock-intel.svg',32,12,'Intel','INTC','-0.56','19.84','-2.79%'],
  ].map(([icon,w,h,name,ticker,change,price,gain],i) => `<div class="glow-bank-row glow-bank-row--equity">
    <span class="glow-bank-stock-mark" data-stock="${i}">${asset(icon,w,h)}</span><div><b>${name}</b><small>${ticker}</small></div>
    <div class="glow-bank-quote"><b>${price}</b><small class="${gain.startsWith('-')?'glow-bank-loss':'glow-bank-gain'}">${change} · ${gain}</small></div>
  </div>`).join(''));
  const cryptos = () => panel('Cryptos', [
    ['coin-bitcoin.svg',24,24,'Bitcoin','BTC','$117,153.55','+1.82%'],['coin-ethereum.svg',16,24,'Ethereum','ETH','$3,871.20','+5.52%'],['coin-dogecoin.svg',16,16,'Dogecoin','DOGE','$0.2190','+6.7%'],
  ].map(([mark,w,h,name,ticker,price,gain],i) => `<div class="glow-bank-row glow-bank-row--equity">
    <span class="glow-bank-coin-mark" data-coin="${i}">${asset(mark,w,h)}</span><div><b>${name}</b><small>${ticker}</small></div><div class="glow-bank-quote"><b>${price}</b><small class="glow-bank-gain">${gain}</small></div>
  </div>`).join(''));
  const cashback = () => panel('Featured', `<div class="glow-bank-offers">${[
    ['rewards-abstract.webp',600,337,'Listenify','10%'],['rewards-green.webp',363,480,'Lumecosta','3%'],
    ['rewards-purple.webp',452,600,'Pinpoint','3%'],['rewards-orange.webp',387,480,'Lumecosta','3%'],
  ].map(([src,w,h,label,reward]) => `<div>${asset(src,w,h)}<b>${label}</b><small>${reward} cashback</small></div>`).join('')}</div>`);

  return `<div class="glow-bank-screen" data-glow-bank-view="${enabledTab.toLowerCase()}" lang="en" dir="ltr" translate="no">
    <div class="glow-bank-status"><time datetime="09:41">9:41</time><span>▴ ▰ ▰</span></div>
    <div class="glow-bank-navigation"><span class="glow-bank-avatar" aria-hidden="true">A</span><strong>Welcome back</strong><div>${asset('bank-bell.svg',24,24)}${asset('bank-settings.svg',24,24)}</div></div>
    <div class="glow-bank-tabs">${['Overview','Cards','Stocks','Cryptos','Cashback'].map(tab => `<span${tab===enabledTab?' data-active':''}>${tab}</span>`).join('')}</div>
    ${view===0 ? `<div class="glow-bank-account"><small>Personal Account ⌄</small><strong><sup>$</sup> 467.20</strong></div>` : ''}
    ${balance}
    ${view===1 ? cashback() : `${view!==3 ? cards() : ''}${stocks()}${view===3 ? cryptos() : ''}`}
  </div>`;
}

function renderGlowBankPhone(view) {
  return `<div class="glow-phone iphone-18-frame glow-bank-phone" aria-hidden="true">
    <div class="glow-device-camera iphone-18-island"></div>
    <div class="glow-device-screen iphone-18-screen">${renderGlowBankScreen(view)}</div>
  </div>`;
}

export function renderMobileAppGlow({t, guide}) {
  const asset = glowAsset;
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
    ['editorial-vectorgrid.webp',400,86,t('Business tools','ابزارهای کسب‌وکار')],
    ['editorial-listen.webp',480,480,t('Media','رسانه')],
    ['editorial-health.webp',453,600,t('Appointments','نوبت‌گیری')],
    ['editorial-travel.webp',336,600,t('Travel','سفر')],
  ];
  const outputs = [
    [t('A reviewed first journey','بازبینی مسیر اصلی'),t('Get from the first screen to confirmation in one run. Repeat with a full slot and make sure the app offers another time.','در یک نوبت تست، از اولین صفحه تا تأیید پیش بروید. مسیر را با یک زمان پر تکرار کنید و ببینید آیا اپ زمان دیگری پیشنهاد می‌دهد.')],
    [t('A plan for weak connections','برنامه‌ای برای اتصال ضعیف'),t('Use a slow or disconnected test device to check what the app stores and what it needs to confirm with the server.','با گوشی تست و اتصال کند یا قطع بررسی کنید اپ چه اطلاعاتی نگه می‌دارد و برای تأیید کدام کار به سرور نیاز دارد.')],
    [t('An installation test','تست نصب'),t('Install a test build on the devices you intend to support. Check the first launch, text size, permissions and the upgrade from an earlier build.','نسخهٔ آزمایشی را روی گوشی‌های هدف نصب کنید. اولین اجرا، اندازهٔ متن، مجوزها و به‌روزرسانی از نسخهٔ قبلی را بررسی کنید.')],
    [guide.e(guide.d.essentials[3][1]), guide.e(guide.d.essentials[3][2])],
  ];
  const sectionHeader = (id, title, lead) => `<header class="glow-section-header"><h2 id="${id}">${title}</h2><p>${lead}</p></header>`;
  const preview = `<dialog class="glow-guide-preview" id="glow-app-preview" aria-labelledby="glow-app-preview-title">
    <div class="glow-guide-preview-header">
      <h2 id="glow-app-preview-title">${t('Example banking app','نمونهٔ اپ بانکی')}</h2>
      <form method="dialog"><button type="submit" class="entry-contact entry-contact--standalone" autofocus>${t('Close','بستن')}</button></form>
    </div>
    <div class="glow-preview-switch" role="group" aria-label="${t('App screens','صفحه‌های اپ')}">
      <button type="button" class="entry-contact entry-contact--standalone" data-glow-preview-tab="0" aria-pressed="true" aria-controls="glow-preview-overview">${t('Banking overview','نمای کلی حساب بانکی')}</button>
      <button type="button" class="entry-contact entry-contact--standalone" data-glow-preview-tab="1" aria-pressed="false" aria-controls="glow-preview-cashback">${t('Cashback details','جزئیات پاداش خرید')}</button>
    </div>
    ${[[0,'overview',t('Account overview','نمای کلی حساب')],[1,'cashback',t('Cashback offers','پیشنهادهای پاداش خرید')]].map(([index,id,label]) =>
      `<div class="glow-bank-preview" id="glow-preview-${id}" data-glow-preview-panel="${index}" role="region" tabindex="0" aria-label="${label}"${index ? ' hidden' : ''}>${renderGlowBankScreen(index)}</div>`).join('')}
  </dialog>`;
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
      ${renderGlowBankPhone(0)}
      <figcaption class="glow-guide-visual-caption">
        <button class="entry-contact entry-contact--standalone glow-guide-preview-trigger" type="button" data-glow-preview-open aria-haspopup="dialog" aria-controls="glow-app-preview" hidden>${t('Preview the banking app','دیدن پیش‌نمایش اپ بانکی')}</button>
      </figcaption>
    </figure>
  </header>
  ${preview}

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
    <div class="glow-approach-art">${renderGlowVisaStack()}</div>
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
      <div class="glow-showcase-device" data-reference-reveal="replay" data-reference-threshold="0">${renderGlowBankPhone(i+1)}<span class="glow-demo-label">${t('Example banking screen','نمونه‌ای از صفحهٔ اپ بانکی')}</span></div>
    </article>`).join('')}
  </section>

  <section class="glow-use-cases" aria-labelledby="glow-use-cases">
    <div class="glow-use-cases-inner">
    <header><h2 id="glow-use-cases">${t('Where do people need your app?','کاربر کجا به اپ شما نیاز دارد؟')}</h2><p>${t('Think about the moment someone needs to book, order, check progress or return to an account on the go.','به لحظه‌ای فکر کنید که کسی می‌خواهد با گوشی رزرو کند، سفارش بدهد، وضعیت کاری را ببیند یا به حسابش برگردد.')}</p></header>
    <div class="glow-editorial-grid" role="region" tabindex="0" aria-labelledby="glow-use-cases">${editorial.map(([src,w,h,label]) => `<figure data-reference-reveal="replay">${asset(src,w,h)}<figcaption class="glow-lens">${label}</figcaption></figure>`).join('')}</div>
    </div>
  </section>

  <section class="glow-delivery" id="launch" aria-labelledby="glow-delivery">
    ${sectionHeader('glow-delivery',t('What to check before you publish','پیش از انتشار چه چیزهایی را بررسی کنید؟'),t('Use a build you can install to test the first journey. Set a clear release owner before publishing on the first platform.','مسیر اول را با نسخه‌ای که می‌توانید نصب کنید آزمایش کنید. پیش از انتشار روی پلتفرم اول، مسئول انتشار را مشخص کنید.'))}
    <div class="glow-delivery-grid">
      ${outputs.map(([title,copy],i) => `<article class="glow-output glow-output--${i+1}">
        <div class="glow-output-copy"><h3>${title}</h3><p>${copy}</p></div>
        <div class="glow-output-art" aria-hidden="true">${i===0 ? renderGlowVisaStack() : i===1 ? asset('global.webp',600,323) : i===2
          ? `<div class="glow-preview-receipt glow-lens" data-reference-reveal="replay"><span>✓</span><strong>${t('Build ready for testing','نسخه آمادهٔ تست است')}</strong><small>iOS · Android</small></div>`
          : `<div class="glow-release-steps">${[t('Test','تست'),t('Prepare','آماده‌سازی'),t('Release','انتشار')].map(step=>`<span class="glow-lens">${guide.e(step)} ✓</span>`).join('')}</div>`}</div>
      </article>`).join('')}
      <dl class="glow-delivery-metrics">${guide.d.decision.visual.slice(1).map(([label, detail]) => `<div><dt>${guide.e(label)}</dt><dd>${guide.e(detail)}</dd></div>`).join('')}
      </dl>
    </div>
  </section>`;
}
