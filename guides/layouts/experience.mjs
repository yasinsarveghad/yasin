import {motionJaneBHero, motionJaneBStudies, motionJaneBPrinciples} from './motion-janeb.mjs';
import {renderMobileAppGlow} from './mobile-glow.mjs';

function prepare(ctx, heading) {
  return `<section class="exp-block exp-prepare" id="prepare" aria-labelledby="prepare-heading">
    <h2 id="prepare-heading">${ctx.e(heading)}</h2>
    <dl>${ctx.d.prepare.map(([label, detail]) => `<div><dt>${ctx.e(label)}</dt><dd>${ctx.e(detail)}</dd></div>`).join('')}</dl>
  </section>`;
}

function phoneScreen(ctx, step, index) {
  const {t, e, lang} = ctx;
  const [label,,, title, detail] = step;
  const format = new Intl.NumberFormat(lang);
  const number = format.format(index + 1);
  const connection = [
    ['online',t('Online','آنلاین')],
    ['offline',t('Offline','آفلاین')],
    ['reconnect',t('Connection restored','اتصال برقرار شد')],
    ['online',t('Confirmed by server','تأیید سرور')],
    ['online',t('Booking saved','رزرو ثبت شده')],
  ][index];
  const samples = [
    `<div class="exp-phone-times"><span>${t('10:30','۱۰:۳۰')}</span><strong>${t('13:00','۱۳:۰۰')}</strong><span>${t('15:30','۱۵:۳۰')}</span></div>`,
    `<div class="exp-phone-record"><span>${t('Appointment request','درخواست نوبت')}</span><strong>${t('Saved on this device','ذخیره‌شده روی این دستگاه')}</strong></div>`,
    `<div class="exp-phone-record"><span>${t('Selected time','زمان انتخاب‌شده')}</span><strong>${t('Checking 13:00 again','بررسی دوبارهٔ ساعت ۱۳:۰۰')}</strong></div>`,
    `<div class="exp-phone-record"><span>${t('Booking reference','شمارهٔ رزرو')}</span><strong><bdi>AX-218</bdi></strong></div>`,
    `<div class="exp-phone-record"><span>${t('Your appointment','نوبت شما')}</span><strong>${t('Tuesday at 13:00','سه‌شنبه، ساعت ۱۳:۰۰')}</strong></div>`,
  ];
  return `<div class="exp-phone-scene" data-exp-device-scene="${index}"${index ? ' hidden' : ''}>
    <div class="exp-phone-state"><p class="exp-phone-status"><span aria-hidden="true">${number}</span> ${e(label)}</p>
      <p class="exp-phone-network" data-exp-connection="${connection[0]}">${connection[1]}</p></div>
    <strong class="exp-phone-title">${e(title)}</strong>
    <p class="exp-phone-copy">${e(detail)}</p>
    ${samples[index]}
  </div>`;
}

export function mobileApps(ctx) {
  const {d, t, e, lang, toc, faq, related, cta} = ctx;
  const chapterNames = [
    ['journey',t('Booking walkthrough','مسیر رزرو نوبت')],
    ['platforms',t('Choose a platform','انتخاب پلتفرم')],
    ['launch',t('Launch priorities','اولویت‌های انتشار')],
    ['prepare',t('Before you build','قبل از ساخت')],
  ];
  const format = new Intl.NumberFormat(lang);
  const bookingSteps = [
    ...d.workflow.slice(0,2),
    [
      t('Reconnect','اتصال دوباره'),
      t('Check the time again when the connection returns.','با برگشت اینترنت، زمان انتخابی را دوباره بررسی کنید.'),
      t('Send the saved request and recheck availability. While the app waits for the server, keep the booking visibly pending.','درخواست ذخیره‌شده را بفرستید و آزاد بودن زمان را دوباره بررسی کنید. تا سرور جواب می‌دهد، وضعیت رزرو را در انتظار تأیید نشان بدهید.'),
      t('Checking availability','در حال بررسی ظرفیت'),
      t('Waiting for confirmation from the server','منتظر پاسخ سرور برای تأیید نوبت'),
    ],
    ...d.workflow.slice(2),
  ];
  return `<div class="exp-app exp-app--glow">
    <div class="av-store av-mobile-glow av-mobile-glow--reference" dir="${lang === 'fa' ? 'rtl' : 'ltr'}">
      ${renderMobileAppGlow({t, guide: ctx})}
    </div>
    <div class="exp-app-guide-reading">
      ${toc(chapterNames)}

    <section class="exp-block exp-journey" id="journey" aria-labelledby="journey-heading" data-exp-app-story>
      <header>
        <h2 id="journey-heading">${t('Follow a booking through a dropped connection','رزرو نوبت را هنگام قطع اتصال دنبال کنید')}</h2>
        <p>${t('Play the booking demo or choose each step. See what the app can save offline, then follow the request until the server confirms the appointment.','دموی رزرو را اجرا کنید یا مرحله‌ها را جداگانه ببینید. بررسی کنید اپ چه اطلاعاتی را آفلاین نگه می‌دارد و درخواست چه زمانی به تأیید سرور می‌رسد.')}</p>
      </header>
      <div class="exp-journey-grid">
        <figure class="exp-device-stage">
          <div class="exp-phone-mockup iphone-18-frame" id="booking-preview" role="region" tabindex="0" aria-label="${t('Interactive booking screen','صفحهٔ تعاملی رزرو')}">
            <div class="exp-phone-camera iphone-18-island" aria-hidden="true"></div>
            <div class="iphone-18-screen">
              ${bookingSteps.map((step, index)=>phoneScreen(ctx,step,index)).join('')}
              <span class="exp-phone-tap" data-exp-device-tap aria-hidden="true"></span>
            </div>
          </div>
          <div class="exp-booking-controls" data-exp-booking-controls hidden>
            <button type="button" class="entry-contact entry-contact--standalone exp-booking-icon" data-exp-device-prev aria-controls="booking-preview" aria-label="${t('Previous step','مرحلهٔ قبل')}" aria-disabled="true"><span aria-hidden="true">‹</span></button>
            <button type="button" class="entry-contact entry-contact--standalone guide-lens exp-booking-play" data-exp-device-play aria-controls="booking-preview" data-label-play="${t('Play booking demo','اجرای دموی رزرو')}" data-label-pause="${t('Pause demo','توقف دمو')}" data-label-resume="${t('Resume demo','ادامهٔ دمو')}" data-label-replay="${t('Replay demo','پخش دوباره')}">${t('Play booking demo','اجرای دموی رزرو')}</button>
            <button type="button" class="entry-contact entry-contact--standalone exp-booking-icon" data-exp-device-next aria-controls="booking-preview" aria-label="${t('Next step','مرحلهٔ بعد')}"><span aria-hidden="true">›</span></button>
            <div class="exp-booking-progress" role="group" aria-label="${t('Booking stages','مرحله‌های رزرو')}">
              ${bookingSteps.map(([label],index)=>`<button type="button" data-exp-progress-step="${index}" aria-controls="booking-preview" aria-label="${e(label)}"${index===0 ? ' aria-current="step"' : ''}><span aria-hidden="true"></span></button>`).join('')}
            </div>
            <span class="exp-booking-count" data-exp-booking-count aria-hidden="true">${format.format(1)} / ${format.format(bookingSteps.length)}</span>
          </div>
          <span class="exp-sr" role="status" data-exp-device-announcement></span>
          <figcaption>${t('Illustrative booking interface','نمونهٔ آموزشی رابط رزرو')}</figcaption>
        </figure>
        <ol class="exp-app-steps">
          ${bookingSteps.map(([label,title,body],index)=>`<li data-exp-app-step="${index}">
            <span class="exp-step-ordinal" aria-hidden="true">${format.format(index+1)}</span>
            <div>
              <h3>${e(title)}</h3>
              <p>${e(body)}</p>
              <button type="button" class="exp-step-link entry-contact entry-contact--standalone" data-exp-device-button="${index}" aria-controls="booking-preview" aria-pressed="${index===0}" hidden>${t('Show on phone','نمایش روی گوشی')}<span class="exp-sr"> ${e(label)}</span></button>
            </div>
          </li>`).join('')}
        </ol>
      </div>
      <div class="exp-mobile-decision">
        <h3>${t('Use the booking example to choose a platform','با همین نمونه پلتفرم را انتخاب کنید')}</h3>
        <dl class="exp-advice">${d.decision.rows.map(([prompt,answer]) => `<div><dt>${e(prompt)}</dt><dd>${e(answer)}</dd></div>`).join('')}</dl>
      </div>
    </section>

    ${prepare(ctx,t('What to bring to the first conversation','برای گفت‌وگوی اول چه اطلاعاتی آماده کنید'))}
    ${faq()}
    ${related()}
    ${cta()}
    </div>
  </div>`;
}

function billingOption(ctx, value, selected, title) {
  return `<label class="exp-billing-choice guide-lens">
    <input type="radio" name="exp-billing-period" value="${value}"${selected ? ' checked' : ''}>
    <span>${ctx.e(title)}</span>
  </label>`;
}

export function motion(ctx) {
  const {d, t, e, toc, faq, related, cta} = ctx;
  const chapterNames = [
    ['motion-studies',t('Motion in practice','موشن در عمل')],
    ['motion-principles',t('Motion decisions','تصمیم‌های موشن')],
    ['lab',t('Motion playground','محیط آزمایش موشن')],
    ['rules',t('When motion helps','موشن کجا کمک می‌کند')],
    ['scope',t('Scope the work','تعیین دامنهٔ کار')],
    ['prepare',t('Prepare the brief','آماده‌کردن شرح کار')],
  ];
  const monthly = t('Monthly billing','پرداخت ماهانه');
  const annual = t('Annual billing','پرداخت سالانه');
  return `<div class="exp-motion">
    ${motionJaneBHero(ctx)}
    ${motionJaneBStudies(ctx)}
    ${motionJaneBPrinciples(ctx)}

    <div class="exp-motion-overview">${toc(chapterNames)}<p>${e(d.summary)}</p></div>

    <section class="exp-block exp-motion-lab" id="lab" aria-labelledby="lab-heading" data-exp-motion-lab>
      <header><h2 id="lab-heading">${t('Change the billing period. Then change it back.','دورهٔ پرداخت را عوض کنید و برگردانید.')}</h2><p>${t('Rapid changes should always leave the selection, price and billed amount in agreement. Try the same switch with reduced motion.','حتی با تغییر سریع هم گزینهٔ انتخاب‌شده، قیمت و مبلغ قابل پرداخت باید با هم هماهنگ باشند. همان تغییر را با حرکت کمتر هم امتحان کنید.')}</p></header>
      <div class="exp-lab-shell">
        <div class="exp-lab-settings" data-exp-motion-settings hidden>
          <fieldset>
            <legend>${t('Billing period','دورهٔ پرداخت')}</legend>
            <div class="exp-billing-options">
              <span class="exp-billing-lens guide-lens" data-exp-billing-lens aria-hidden="true" hidden></span>
              ${billingOption(ctx,'monthly',true,monthly)}
              ${billingOption(ctx,'annual',false,annual)}
            </div>
          </fieldset>
          <label class="exp-reduce-control"><input type="checkbox" data-exp-reduce-motion> <span>${t('Reduce movement in this example','کاهش حرکت در این نمونه')}</span></label>
        </div>
        <div class="exp-price-stage">
          <div class="exp-price-display" data-exp-price-display hidden>
            <p data-exp-price-label>${e(monthly)}</p>
            <p class="exp-price-amount"><strong data-exp-price-value>${t('USD 24','۲۴ دلار')}</strong><span>${t('per month','در ماه')}</span></p>
            <p data-exp-price-detail>${t('USD 24 charged each month','هر ماه ۲۴ دلار پرداخت می‌شود.')}</p>
            <div class="exp-billing-rhythm" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
          </div>
          <dl class="exp-price-static" data-exp-price-static>
            <div data-exp-price-case="monthly"><dt>${e(monthly)}</dt><dd><strong data-exp-case-value>${t('USD 24','۲۴ دلار')}</strong> <span>${t('per month','در ماه')}</span></dd><dd data-exp-case-detail>${t('USD 24 charged each month','هر ماه ۲۴ دلار پرداخت می‌شود.')}</dd></div>
            <div data-exp-price-case="annual"><dt>${e(annual)}</dt><dd><strong data-exp-case-value>${t('USD 18','۱۸ دلار')}</strong> <span>${t('per month','در ماه')}</span></dd><dd data-exp-case-detail>${t('USD 216 charged once a year','سالی یک بار ۲۱۶ دلار پرداخت می‌شود.')}</dd></div>
          </dl>
          <p class="exp-lab-caption">${t('Example pricing','قیمت‌ها صرفاً برای نمونه‌اند.')}</p>
          <span class="exp-sr" role="status" data-exp-price-announcement></span>
        </div>
      </div>
      <dl class="exp-motion-dissection">
        ${d.workflow.map(([label,title,detail])=>`<div><dt>${e(label)}</dt><dd><strong>${e(title)}</strong><p>${e(detail)}</p></dd></div>`).join('')}
      </dl>
    </section>

    <section class="exp-block exp-motion-rules" id="rules" aria-labelledby="rules-heading">
      <header><h2 id="rules-heading">${e(d.decision.title)}</h2><p>${e(d.decision.lead)}</p></header>
      <dl class="exp-advice">${d.decision.rows.map(([prompt,answer])=>`<div><dt>${e(prompt)}</dt><dd>${e(answer)}</dd></div>`).join('')}</dl>
      <ul class="exp-notes">
        ${d.essentials.map(([label,title,body])=>`<li><p>${e(label)}</p><h3>${e(title)}</h3><div>${e(body)}</div></li>`).join('')}
      </ul>
    </section>

    <section class="exp-block exp-motion-scope" id="scope" aria-labelledby="scope-heading">
      <h2 id="scope-heading">${t('How much motion work do you need?','دامنهٔ کار موشن چقدر است؟')}</h2>
      ${d.types.map(({label,title,body,scope,next},index)=>`<details${index ? '' : ' open'}>
        <summary>${e(label)} <span aria-hidden="true">+</span></summary>
        <div class="exp-scope-content"><h3>${e(title)}</h3><p>${e(body)}</p>
          <dl><div><dt>${t('What this covers','دامنهٔ کار')}</dt><dd>${e(scope)}</dd></div><div><dt>${t('Next step','قدم بعدی')}</dt><dd>${e(next)}</dd></div></dl>
        </div>
      </details>`).join('')}
    </section>

    ${prepare(ctx,t('What to put in the motion brief','در شرح کار موشن چه چیزهایی بنویسید'))}
    ${faq()}
    ${related()}
    ${cta()}
  </div>`;
}
