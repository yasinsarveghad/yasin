import { renderDashboardArvio } from './dashboard-arvio.mjs';

function scopeFacts({t,e}, type) {
  return `<dl class="gd-scope-facts">
    <div><dt>${t('Start with','محدودهٔ شروع')}</dt><dd>${e(type.scope)}</dd></div>
    <div><dt>${t('Expand when','زمان گسترش')}</dt><dd>${e(type.next)}</dd></div>
  </dl>`;
}

function decisions({e}, decision) {
  return `<dl class="gd-decision-list">${decision.rows.map(([label,answer]) => `<div><dt>${e(label)}</dt><dd>${e(answer)}</dd></div>`).join('')}</dl>`;
}

function bookingDetail({t}, index) {
  switch (index) {
    case 1: return '<div class="gd-ux-times"><span dir="ltr">09:00</span><span dir="ltr">11:30</span><span dir="ltr">14:00</span></div>';
    case 2: return `<div class="gd-ux-alert"><i>!</i>${t('Your date is still selected.','تاریخ انتخابی شما حفظ شده است.')}</div>`;
    case 3: return `<div class="gd-ux-alert"><i>✓</i>${t('Confirmation receipt','رسید تأیید رزرو')}</div>`;
    default: return '';
  }
}

function bookingComparison({t,e}) {
  const versions = [
    {
      label:t('Before','پیش از اصلاح'),
      title:t('The chosen time is gone.','زمان انتخابی دیگر آزاد نیست.'),
      description:t('The booking form drops the date and leaves the visitor to search again.','فرم تاریخ را پاک می‌کند و بازدیدکننده باید جست‌وجو را دوباره شروع کند.'),
      date:t('Date cleared','تاریخ پاک شد'),
      times:[],
      next:t('Start over','شروع دوباره'),
    },
    {
      label:t('After','پس از اصلاح'),
      title:t('Choose another time.','زمان دیگری را انتخاب کنید.'),
      description:t('The date stays selected and the next available slots appear in the same step.','تاریخ انتخاب‌شده حفظ می‌شود و ساعت‌های آزاد در همان مرحله نمایش داده می‌شوند.'),
      date:t('Tomorrow · 11:30 unavailable','فردا · ساعت ۱۱:۳۰ پر شده'),
      times:['09:00','14:00'],
      next:t('Continue with this time','ادامه با زمان انتخابی'),
    },
  ];
  return `<figure class="gd-compare" data-gd-compare>
    <figcaption id="gd-compare-caption"><strong>${t('When a booking slot fills up','وقتی ساعت رزرو پر می‌شود')}</strong><span>${t('Illustrative prototype','نمونهٔ پروتوتایپ')}</span></figcaption>
    <div class="gd-compare-stage" data-gd-compare-stage>
      ${versions.map((version,i) => `<div class="gd-compare-panel" data-version="${i===0?'before':'after'}">
        <div class="gd-compare-screen">
          <div class="gd-compare-browser"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><small>${e(version.label)}</small></div>
          <div class="gd-compare-screen-content">
            <h3>${e(version.title)}</h3><span class="gd-compare-date">${e(version.date)}</span>
            <div class="gd-compare-slots">${version.times.length ? version.times.map((time,index) => `<bdi dir="ltr"${index===0?' data-chosen':''}>${time}</bdi>`).join('') : `<span>${t('Select a new date','یک تاریخ دوباره انتخاب کنید')}</span>`}</div>
            <div class="gd-compare-next">${e(version.next)}</div>
          </div>
        </div>
      </div>`).join('')}
      <span class="gd-compare-divider" aria-hidden="true"><span class="guide-lens"><i></i><i></i></span></span>
    </div>
    <div class="gd-compare-controls" data-gd-compare-controls hidden>
      <button type="button" class="guide-lens" data-gd-compare-preset="0" aria-pressed="false">${t('Before','قبل')}</button>
      <input type="range" min="0" max="100" step="1" value="50" aria-label="${t('Reveal the updated booking screen','نمایش تغییرهای صفحهٔ رزرو')}" aria-describedby="gd-compare-notes" data-gd-compare-value data-split-label="${t('{value}% after','{value}٪ از طرح اصلاح‌شده')}">
      <button type="button" class="guide-lens" data-gd-compare-preset="100" aria-pressed="false">${t('After','بعد')}</button>
    </div>
    <div class="gd-compare-notes" id="gd-compare-notes">${versions.map(({label,description}) => `<p><strong>${e(label)}</strong> ${e(description)}</p>`).join('')}</div>
  </figure>`;
}

const speclineLandscape = new Set(['account-dashboard', 'boarding-pass', 'card-security', 'sleep-onboarding', 'food-order', 'dispatch-dashboard']);
const speclineShot = (name, eager = false, alt = '') => `<img src="/guides/assets/specline/${name}.webp" width="768" height="${speclineLandscape.has(name) ? 576 : 768}" alt="${alt}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;

function speclineHero({d,lang,t,e,action,image,byline,serviceUrl}) {
  const columns = [
    ['account-dashboard', 'app-icons', 'boarding-pass', 'type-scale', 'card-security'],
    ['savings-goal', 'sleep-onboarding', 'notifications', 'food-order', 'dispatch-dashboard'],
  ];
  const number = new Intl.NumberFormat(lang);
  const facts = [
    [d.workflow.length, t('Booking steps', 'مرحلهٔ رزرو')],
    [d.decision.rows.length, t('Usability checks', 'معیار بررسی کاربردپذیری')],
    [d.types.length, t('Design scopes', 'محدودهٔ طراحی')],
  ];

  return `<header class="gd-ux-hero gd-specline-hero">
    <div class="gd-ux-intro gd-specline-intro">
      <h1 id="guide-title">${e(d.hero[0])} <span>${e(d.hero[1])}</span></h1>
      <p>${e(d.lead)}</p>
      <div class="gd-specline-author guide-lens">${byline()}</div>
      <div class="gd-specline-actions">
        <div class="gd-specline-portfolio-link">
          <span class="gd-specline-miniatures" aria-hidden="true">${['app-icons', 'sleep-onboarding', 'notifications'].map(name => speclineShot(name)).join('')}</span>
          ${action(t('Open the playground', 'دیدن نمونه‌های رابط'), '#playground')}
        </div>
        <a class="entry-contact entry-contact--standalone" href="${e(serviceUrl)}">${t('View UI/UX service', 'دیدن سرویس UI/UX')}</a>
      </div>
      <dl class="gd-specline-facts">
        ${facts.map(([value, label]) => `<div><dt>${e(label)}</dt><dd>${number.format(value)}</dd></div>`).join('')}
      </dl>
    </div>
    <figure class="gd-specline-wall">
      <div class="gd-specline-columns" aria-hidden="true">
        ${columns.map((column, i) => `<div class="gd-specline-column">
          ${column.map((name, j) => speclineShot(name, i === 0 && j === 0)).join('')}
        </div>`).join('')}
      </div>
      <figcaption class="gd-specline-proof guide-lens">
        ${image('web-platform', '')}
        <div><small>${t('Booking prototype', 'پروتوتایپ رزرو')}</small><strong>${t('Let visitors change the time without starting over.', 'بگذارید کاربر بدون شروع دوباره زمان را عوض کند.')}</strong></div>
      </figcaption>
    </figure>
  </header>`;
}

function speclinePlayground({t,e}) {
  const examples = [
    ['app-icons', t('App icon family', 'خانوادهٔ آیکون اپ'), t('Six app icons with the same shape and different symbols and colors', 'شش آیکون با شکل یکسان و نمادها و رنگ‌های متفاوت')],
    ['control-icons', t('Interface icons', 'آیکون‌های رابط'), t('A grid of line icons with a clock highlighted in red', 'شبکه‌ای از آیکون‌های خطی که ساعت با رنگ قرمز برجسته شده است')],
    ['component-states', t('Control states', 'وضعیت‌های کنترل‌ها'), t('Buttons, switches and a slider in active, inactive and disabled states', 'دکمه‌ها، سوییچ‌ها و نوار لغزنده در وضعیت‌های فعال، غیرفعال و غیرقابل انتخاب')],
    ['savings-goal', t('Savings progress', 'پیشرفت پس‌انداز'), t('A savings card with the current balance above a green progress bar', 'کارت پس‌انداز با موجودی فعلی بالای نوار سبز پیشرفت')],
    ['type-scale', t('Typography scale', 'مقیاس تایپوگرافی'), t('Display, heading, body and label text shown at different sizes', 'نمونهٔ عنوان بزرگ، تیتر، متن اصلی و برچسب در اندازه‌های متفاوت')],
    ['notifications', t('Notification hierarchy', 'سلسله‌مراتب اعلان‌ها'), t('Three notifications stacked below the clock on a phone lock screen', 'سه اعلان زیر ساعت در صفحهٔ قفل گوشی')],
    ['color-palette', t('Color system', 'سیستم رنگ'), t('Color swatches for the brand, status indicators and neutral surfaces', 'نمونه‌رنگ‌های برند، نشانگرهای وضعیت و سطوح خنثی')],
    ['handoff-spec', t('Interaction specifications', 'جزئیات اجرای تعامل'), t('A wireframe beside the finished card settings screen', 'طرح اولیهٔ رابط در کنار صفحهٔ نهایی تنظیمات کارت')],
  ];

  return `<section class="gd-specline-playground" id="playground" aria-labelledby="gd-playground-title">
    <header class="gd-specline-gallery-heading" data-reference-reveal="once">
      <div>
        <span class="ys-section-tag" data-section-icon="grid">${t('Playground', 'نمونه‌های طراحی')}</span>
        <h2 id="gd-playground-title">${t('Small decisions,', 'تصمیم‌های کوچک،')}<span>${t('clearer interfaces.', 'رابط‌های روشن‌تر.')}</span></h2>
      </div>
      <p>${t('Compare eight examples of icons, type and component states. Notice what draws your attention and how you find the next action.', 'هشت نمونه از آیکون‌ها، تایپوگرافی و وضعیت‌های اجزا را مقایسه کنید. ببینید چه چیزی توجه‌تان را جلب می‌کند و چگونه قدم بعدی را پیدا می‌کنید.')}</p>
    </header>
    <div class="gd-specline-shots">
      ${examples.map(([name, label, alt]) => `<figure data-reference-reveal="once">
        ${speclineShot(name,false,e(alt))}<figcaption class="guide-lens">${e(label)}</figcaption>
      </figure>`).join('')}
    </div>
  </section>`;
}

export function interfaceDesign(ctx) {
  const {d,lang,t,e,image,toc,faq,related,cta} = ctx;
  const [visualTitle,...visualRows] = d.decision.visual;
  const number = new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  const stops = [
    ['example', t('Explore the prototype','بررسی پروتوتایپ')],
    ['decision', t('Read the findings','خواندن نتیجهٔ تست')],
    ['essentials', t('Design priorities','اولویت‌های طراحی')],
    ['choose', t('Choose a scope','انتخاب محدوده')],
    ['prepare', t('Plan the handoff','آماده‌سازی تحویل')],
    ['playground', t('Interface playground','نمونه‌های طراحی رابط')],
  ];
  return `
    ${speclineHero(ctx)}
    <div class="gd-ux-article">
      <aside class="gd-ux-contents">
        ${toc(stops)}
      </aside>
      <div class="gd-ux-reading">
        <p class="gd-ux-summary">${e(d.summary)}</p>
        <section class="guide-section gd-ux-prototype" id="example">
          <header><h2>${t('Try the booking flow.','مسیر رزرو را امتحان کنید.')}</h2><p>${t('Open each step to see how a visitor finds a quiet desk, recovers from an unavailable slot and gets a confirmation.','هر مرحله را باز کنید و ببینید کاربر چطور میز مناسب پیدا می‌کند، با پرشدن زمان کنار می‌آید و تأیید رزرو را می‌گیرد.')}</p></header>
          <div class="gd-ux-journey">
            <div class="gd-ux-stage" aria-hidden="true">
              <div class="gd-ux-chrome">
                <i></i><i></i><i></i><span>${t('Booking prototype','پروتوتایپ رزرو')}</span>
              </div>
              ${d.workflow.map(([label,,,screen,detail],i) => `<div class="gd-ux-frame" data-frame="${i}">
                <span>${e(label)}</span><strong>${e(screen)}</strong>
                ${i === 0 ? image('web-hero','') : ''}
                ${bookingDetail(ctx,i)}
                <div class="gd-ux-demo-action">${e(detail)}</div>
              </div>`).join('')}
            </div>
            <div class="gd-ux-journey-steps">
              ${d.workflow.map(([label,title,body,screen,detail],i) => `<details name="ux-booking-flow" data-ux-step="${i}"${i===0?' open':''}>
                <summary><span class="gd-ux-step-index" aria-hidden="true">${number.format(i+1)}</span><span>${e(label)}<strong>${e(title)}</strong></span><i aria-hidden="true"></i></summary>
                <div class="gd-ux-step-content"><p>${e(body)}</p><div class="gd-ux-step-result"><strong>${e(screen)}</strong><div class="gd-ux-step-demo" aria-hidden="true">${bookingDetail(ctx,i)}</div><span>${e(detail)}</span></div></div>
              </details>`).join('')}
            </div>
          </div>
        </section>

        <section class="guide-section gd-ux-findings" id="decision">
          <header><h2>${e(d.decision.title)}</h2><p>${e(d.decision.lead)}</p></header>
          ${bookingComparison(ctx)}
          <div class="gd-ux-findings-grid">
            ${decisions(ctx,d.decision)}
            <div class="gd-ux-board guide-lens"><h3>${e(visualTitle)}</h3><dl>${visualRows.map(([label,value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl></div>
          </div>
        </section>

        <section class="guide-section gd-ux-principles" id="essentials">
          <header><h2>${t('What makes a prototype useful?','چه چیزی پروتوتایپ را مفید می‌کند؟')}</h2></header>
          <ol>${d.essentials.map(([label,title,body],i) => `<li><span class="gd-ux-principle-label"><span aria-hidden="true">${number.format(i+1)}</span>${e(label)}</span><div><h3>${e(title)}</h3><p>${e(body)}</p></div></li>`).join('')}</ol>
        </section>

        <section class="guide-section gd-ux-scope" id="choose">
          <header><h2>${t('How much design do you need?','چقدر طراحی لازم دارید؟')}</h2><p>${t('Match the scope to the decision your team needs to make.','محدوده را با تصمیمی هماهنگ کنید که تیم باید بگیرد.')}</p></header>
          <div class="gd-ux-scope-list">${d.types.map((type,i) => `<details name="ux-design-scope"${i===0?' open':''}><summary><span>${e(type.label)}</span><strong>${e(type.title)}</strong><i aria-hidden="true"></i></summary><div><p>${e(type.body)}</p>${scopeFacts(ctx,type)}</div></details>`).join('')}</div>
        </section>

        <section class="guide-section gd-ux-handoff" id="prepare">
          <header><h2>${t('Plan the handoff.','برای تحویل آماده شوید.')}</h2></header>
          <ul>${d.prepare.map(([title,body]) => `<li><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join('')}</ul>
        </section>
        ${faq()}
      </div>
    </div>
    ${speclinePlayground(ctx)}
    ${related()}
    ${cta()}`;
}

function sampleBoard({lang,t,e}) {
  const number = new Intl.NumberFormat(lang);
  const fields = [t('Job','مأموریت'),t('Promised window','زمان وعده‌داده‌شده'),t('Owner','مسئول'),t('Next action','قدم بعدی')];
  const boardIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 14v3m4-4v4m4-5v5"/></svg>';
  const confirmation = `<div class="arvio-confirmation" hidden>
    <button class="guide-lens" type="button" aria-pressed="false" data-arvio-confirm>${t('Confirm in demo','تأیید در نمونه')}</button>
    <p class="arvio-confirm-status" role="status" data-arvio-confirm-status data-confirmed="${t('Arrival confirmed.','رسیدن تأیید شد.')}" data-cleared="${t('Confirmation undone.','تأیید لغو شد.')}"></p>
  </div>`;
  const views = [
    {
      id:'today',
      label:t('Due soon','نزدیک سررسید'),
      note:t('Compare the time left with the job’s last update.','زمان باقی‌مانده را با آخرین وضعیت کار مقایسه کنید.'),
      freshness:t('Current snapshot','نمای به‌روز شیفت'),
      rows: [
        ['D-24','09:00 – 11:00',t('North team','تیم شمال'),t('Confirm arrival','تأیید رسیدن'),t('Confirm the updated arrival estimate with the North team before the promised window closes.','پیش از پایان بازهٔ وعده‌داده‌شده، زمان رسیدن را با تیم شمال تأیید کنید.')],
        ['D-31','10:00 – 12:00',t('East team','تیم شرق'),t('Check the route','بررسی مسیر'),t('Review the route with dispatch and flag anything that could move the promised window.','مسیر را با مسئول اعزام مرور کنید و مواردی را که ممکن است زمان وعده‌شده را تغییر دهند مشخص کنید.')],
        ['D-38','10:30 – 12:30',t('Central team','تیم مرکز'),t('Check readiness','بررسی آمادگی'),t('Check whether the materials are ready before the team leaves.','پیش از حرکت تیم، آماده بودن تجهیزات را بررسی کنید.')],
      ],
    },
    {
      id:'late',
      label:t('Overdue','دارای تأخیر'),
      note:t('Review the promise, then give one person ownership of follow-up.','زمان وعده‌شده را بررسی کنید و پیگیری را به یک نفر بسپارید.'),
      freshness:t('Current snapshot','نمای به‌روز شیفت'),
      rows: [
        ['D-09','07:00 – 08:00',t('North team','تیم شمال'),t('Contact the customer','تماس با مشتری'),t('Confirm a revised arrival window and pass it to the customer through the agreed channel.','زمان جدید رسیدن را تأیید کنید و از راه ارتباطی توافق‌شده به مشتری اطلاع بدهید.')],
        ['D-18','08:00 – 09:00',null,t('Assign follow-up','ارجاع پیگیری'),t('Choose one owner for the delay and preserve the original promise in the history.','برای پیگیری تأخیر یک مسئول مشخص کنید و زمان اولیهٔ وعده‌داده‌شده را در تاریخچه نگه دارید.')],
      ],
    },
    {
      id:'stale',
      label:t('Stale source','منبع قدیمی'),
      note:t('Keep the last known information visible and ask someone to verify it.','آخرین اطلاعات موجود را نشان بدهید و بررسی آن را به یک نفر بسپارید.'),
      freshness:t('Update required','نیازمند به‌روزرسانی'),
      rows: [
        ['D-41','11:00 – 13:00',t('East team','تیم شرق'),t('Verify last location','بررسی آخرین موقعیت'),t('Ask the East team to confirm the location directly. Keep the last known value marked as stale until the source recovers.','موقعیت را مستقیم از تیم شرق تأیید کنید. تا بازگشت منبع، قدیمی بودن آخرین مقدار را نشان بدهید.')],
      ],
    },
  ];
  return `<figure class="gd-dash-board" id="dashboard-lab">
    <figcaption><div><span class="gd-dash-board-mark">${boardIcon}</span><strong>${t('Dispatch overview','نمای عملیات اعزام')}</strong></div><span>${t('Illustrative data','دادهٔ نمونه')}</span></figcaption>
    <fieldset class="gd-dash-views">
      <legend>${t('Choose a queue to inspect','صفی را برای بررسی انتخاب کنید')}</legend>
      <div class="gd-dash-filters">
        ${views.map(({id,label,rows},i) => `<label class="guide-lens"><input type="radio" name="dispatch-view" value="${id}"${i===0?' checked':''} aria-controls="gd-queue-${id}"><span>${e(label)}</span><b>${number.format(rows.length)}</b></label>`).join('')}
      </div>
      <p class="gd-dash-status" data-gd-dash-status aria-live="polite"></p>
      <div class="arvio-queues">
      ${views.map(({id,label,note,freshness,rows}) => {
        const unassigned = rows.filter(([, , owner]) => !owner).length;
        const assigned = rows.length - unassigned;
        return `<section class="gd-dash-view" data-queue="${id}" id="gd-queue-${id}" aria-labelledby="gd-queue-title-${id}">
          <div class="gd-dash-view-head"><div><h3 id="gd-queue-title-${id}">${e(label)}</h3><p>${e(note)}</p></div><span class="gd-dash-freshness"><i aria-hidden="true"></i>${e(freshness)}</span></div>
          <dl class="gd-dash-metrics">
            <div><dt>${t('Jobs in view','مأموریت‌های صف')}</dt><dd>${number.format(rows.length)}</dd></div>
            <div><dt>${t('With an owner','دارای مسئول')}</dt><dd>${number.format(assigned)}<meter min="0" max="${rows.length}" value="${assigned}" aria-label="${t('Assigned jobs','مأموریت‌های دارای مسئول')}"></meter></dd></div>
            <div><dt>${t('Awaiting assignment','در انتظار ارجاع')}</dt><dd>${number.format(unassigned)}</dd></div>
          </dl>
          <div class="gd-dash-table-wrap"><table aria-label="${e(label)}"><thead><tr>${fields.map(field => `<th scope="col">${e(field)}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(([job,window,owner,next,context]) => `<tr><th scope="row"><bdi dir="ltr">${job}</bdi></th><td><bdi dir="ltr">${window}</bdi></td><td>${e(owner ?? t('Unassigned','بدون مسئول'))}</td><td><details name="gd-queue-actions-${id}"><summary>${e(next)}<i aria-hidden="true"></i></summary><div class="arvio-disclosure-body"><p>${e(context)}</p>${job==='D-24' ? confirmation : ''}</div></details></td></tr>`).join('')}</tbody></table></div>
        </section>`;
      }).join('')}
      </div>
    </fieldset>
  </figure>`;
}

export function dashboards(ctx) {
  return renderDashboardArvio(ctx, sampleBoard);
}
