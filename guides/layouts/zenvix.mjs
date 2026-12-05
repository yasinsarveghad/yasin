const icons = {
  page: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 13h5m-5 3h9"/>',
  browser: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16m-8-8a14 14 0 0 1 0 16m0-16a14 14 0 0 0 0 16"/>',
  device: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10 18h4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  tag: '<path d="M4 5h8l8 8-7 7-8-8V5Z"/><circle cx="8.5" cy="8.5" r="1"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  record: '<path d="M4 19h16M7 15v-4m5 4V8m5 7V5"/>',
  send: '<path d="m4 11 16-7-6 16-3-7-7-2Zm7 2 5-5"/>',
  speed: '<path d="M4 17a8 8 0 1 1 16 0m-8 0 4-5"/>',
  link: '<path d="m10 14 4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>',
};

const icon = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

function dashboardTrace({lang,t,e}) {
  const number = new Intl.NumberFormat(lang);
  const attempt = new Intl.NumberFormat(lang, {minimumIntegerDigits: 2});
  const samples = [43,64,52,94,66,86,57,73];
  return `<figure class="zenvix-trace" aria-labelledby="zenvix-trace-caption">
    <figcaption class="zenvix-visually-hidden" id="zenvix-trace-caption">${t('Illustrative trace. The form reported success on eight attempts, but only seven reached the destination. Test case TEST-021 is the missing record.','نمونهٔ بررسی. فرم برای هشت تلاش پیام موفقیت داد، اما فقط هفت مورد به مقصد رسید. پروندهٔ آزمایشی TEST-021 همان مورد جاافتاده است.')}</figcaption>
    <div class="zenvix-trace-stage" aria-hidden="true">
      <div class="zenvix-orbit zenvix-orbit--outer"></div><div class="zenvix-orbit zenvix-orbit--inner"></div>
      <div class="zenvix-readout zenvix-trace-tally">
        <div><span>${t('Test requests delivered','درخواست‌های آزمایشی رسیده')}</span><strong><bdi dir="ltr">${e(number.format(7))} <small>/ ${e(number.format(8))}</small></bdi></strong></div>
        <span class="zenvix-trace-status"><i></i>${t('One missing','یک مورد نرسیده')}</span>
      </div>
      <div class="zenvix-trace-connector"></div>
      <div class="zenvix-readout zenvix-trace-chart">
        <header><span><strong>${t('Delivery trace','ردگیری ارسال')}</strong><small>${t('Illustrative data','دادهٔ نمونه')}</small></span><bdi dir="ltr">TEST-021</bdi></header>
        <div class="zenvix-chart-bars">
          ${samples.map((value,i) => `<div><span class="zenvix-chart-well"><span class="zenvix-chart-bar${i===3?' zenvix-chart-bar--selected':''}" style="--zenvix-bar:${value}%"></span></span><small>${e(attempt.format(i+1))}</small></div>`).join('')}
        </div>
        <div class="zenvix-chart-key"><span><i></i>${t('Record arrived','درخواست رسید')}</span><span><i></i>${t('No record','درخواست نرسید')}</span></div>
      </div>
    </div>
  </figure>`;
}

function evidenceStrip({t,e}) {
  const items = [
    ['page', t('Page URL','نشانی صفحه')], ['browser', t('Browser','مرورگر')], ['device', t('Device','دستگاه')],
    ['clock', t('Time of failure','زمان خطا')], ['tag', t('Reference ID','شناسهٔ پیگیری')],
    ['check', t('Expected result','نتیجهٔ مورد انتظار')], ['record', t('Observed result','نتیجهٔ واقعی')],
  ];
  const group = items.map(([name,label])=>`<li>${icon(name)}<span>${e(label)}</span></li>`).join('');
  const pause = t('Pause the evidence strip','توقف نوار شواهد');
  const resume = t('Resume the evidence strip','ادامهٔ نوار شواهد');
  return `<section class="zenvix-strip" data-zenvix-strip data-zenvix-section="evidence" aria-labelledby="zenvix-evidence-title">
    <div class="zenvix-strip-content" data-zenvix-reveal="strip">
      <div class="zenvix-strip-head">
        <h2 id="zenvix-evidence-title" tabindex="-1">${t('Evidence to gather before making a change','قبل از تغییر، این شواهد را جمع کنید')}</h2>
        <button class="zenvix-strip-pause guide-lens" type="button" data-zenvix-pause data-zenvix-pause-label="${e(pause)}" data-zenvix-resume-label="${e(resume)}" aria-label="${e(pause)}" aria-pressed="false" hidden><span aria-hidden="true"></span></button>
      </div>
      <div class="zenvix-strip-window"><div class="zenvix-strip-track"><ul>${group}</ul><ul class="zenvix-strip-clone" aria-hidden="true">${group}</ul></div></div>
    </div>
  </section>`;
}

function pillarPreviews({t}) {
  return [
    `<div class="zenvix-preview-panel"><header><strong>${t('Form trace','ردگیری فرم')}</strong><bdi dir="ltr">TEST-021</bdi></header>
      <ul><li><span>${icon('check')} ${t('Browser validation','اعتبارسنجی مرورگر')}</span><strong>${t('Passed','موفق')}</strong></li><li><span>${icon('send')} ${t('Destination record','پروندهٔ مقصد')}</span><strong>${t('Missing','پیدا نشد')}</strong></li></ul>
      <p class="zenvix-preview-footer">${t('Compare the receipt with the actual record.','پیام موفقیت را با پروندهٔ واقعی تطبیق دهید.')}</p></div>`,
    `<div class="zenvix-preview-panel"><header><strong>${t('Load baseline','سنجش اولیهٔ بارگیری')}</strong>${icon('device')}</header>
      <div class="zenvix-preview-metric"><span class="zenvix-preview-chip">${t('Mobile · test run','موبایل، تست آزمایشی')}</span><strong>${t('3.8 s','۳٫۸ ثانیه')}</strong><span>${t('Until main content appears','تا نمایش محتوای اصلی')}</span></div>
      <p class="zenvix-preview-footer">${t('Repeat under the same network conditions.','در همان شرایط شبکه دوباره تست کنید.')}</p></div>`,
    `<div class="zenvix-preview-panel"><header><strong>${t('Delivery log','گزارش ارسال')}</strong>${icon('link')}</header>
      <div class="zenvix-preview-note"><span class="zenvix-preview-note-icon">${icon('tag')}</span><div><strong><bdi dir="ltr">TEST-021</bdi></strong><small>${t('Contact form handoff','ارسال فرم تماس به ابزار مقصد')}</small></div></div>
      <p class="zenvix-preview-note-text">${t('The destination received no record for this test.','مقصد برای این تست پرونده‌ای دریافت نکرد.')}</p><p class="zenvix-preview-footer">${t('Check the required field before retrying.','قبل از تلاش دوباره، فیلد ضروری را بررسی کنید.')}</p></div>`,
  ];
}

export function renderZenvix(ctx) {
  const {d,e,t,jump,requestUrl,byline} = ctx;
  const previews = pillarPreviews(ctx);
  const symbols = ['send','speed','link'];
  return `<div class="zenvix" data-zenvix>
    <header class="zenvix-hero" data-zenvix-hero data-zenvix-section="hero">
      <div class="zenvix-hero-copy">
        <span class="ys-section-tag" data-section-icon="services">${t('Website troubleshooting','عیب‌یابی وب‌سایت')}</span>
        <h1 id="guide-title"><span class="zenvix-title-line">${e(d.hero[0])}</span> <span class="zenvix-title-line">${e(d.hero[1])}</span></h1>
        <p>${e(d.lead)}</p>
        <div class="zenvix-hero-actions">${jump(t('Follow the test case','دنبال‌کردن نمونهٔ خطا'),'#example')}<a href="${e(requestUrl)}" class="entry-contact entry-contact--standalone">${t('Request a diagnosis','درخواست بررسی فنی')}</a></div>
        ${byline()}
      </div>
      ${dashboardTrace(ctx)}
    </header>
    ${evidenceStrip(ctx)}
    <section class="zenvix-pillars" data-zenvix-pillars data-zenvix-section="pillars" aria-labelledby="zenvix-pillars-title">
      <header class="zenvix-pillars-head" data-zenvix-reveal="head">
        <h2 id="zenvix-pillars-title">${t('Start with what you can observe.','از چیزی شروع کنید که قابل مشاهده است.')}</h2>
        <p>${e(d.summary)}</p>
      </header>
      <div class="zenvix-pillar-grid">
        ${d.types.map(({label,title},i)=>`<article class="zenvix-pillar" data-zenvix-reveal="pillar" style="--zenvix-card-index:${i}">
          <span class="zenvix-pillar-icon">${icon(symbols[i])}</span><div><h3>${e(label)}</h3><p>${e(title)}</p></div>${previews[i]}
        </article>`).join('')}
      </div>
    </section>
  </div>`;
}
