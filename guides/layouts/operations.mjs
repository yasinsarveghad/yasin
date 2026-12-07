import {renderZenvix} from './zenvix.mjs';

function sectionHeader(ctx, id, label, title, lead) {
  const {e} = ctx;
  return `<header class="ops-section-head">
    <span class="ys-section-tag" data-section-icon="book">${e(label)}</span>
    <h2 id="${id}-title">${e(title)}</h2>
    ${lead ? `<p class="ops-muted">${e(lead)}</p>` : ''}
  </header>`;
}

function preparation(ctx, label, title) {
  const {e, d} = ctx;
  return `<section class="ops-section ops-preparation" id="prepare" aria-labelledby="prepare-title">
    ${sectionHeader(ctx, 'prepare', label, title)}
    <ul class="ops-preparation-list">
      ${d.prepare.map(([subject, description]) => `<li><h3>${e(subject)}</h3><p class="ops-muted">${e(description)}</p></li>`).join('')}
    </ul>
  </section>`;
}

function stagePicker(ctx, {id, label, stages}) {
  const {e, lang} = ctx;
  const number = new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  return `<fieldset class="ops-case-selector" data-ops-stage-selector="${id}">
    <legend class="ops-case-sr">${e(label)}</legend>
    <div class="ops-case-controls">
      ${stages.map(({label: stageLabel}, index) => `<label class="ops-case-choice guide-lens">
        <input type="radio" name="ops-${id}-stage" value="${index}" aria-controls="ops-${id}-panel-${index}"${index ? '' : ' checked'}>
        <span class="ops-case-index" aria-hidden="true">${number.format(index+1)}</span>
        <span>${e(stageLabel)}</span>
      </label>`).join('')}
    </div>
    <div class="ops-case-panels">
      ${stages.map(({label: stageLabel,title,body,detail,evidence}, index) => `<section
        class="ops-case-panel" id="ops-${id}-panel-${index}" data-ops-stage-panel="${index}"
        aria-labelledby="ops-${id}-heading-${index}">
        <div class="ops-case-copy">
          <p class="ops-kicker">${e(stageLabel)}</p>
          <h3 id="ops-${id}-heading-${index}">${e(title)}</h3><p class="ops-muted">${e(body)}</p>
          ${detail ? `<div class="ops-case-detail guide-lens"><strong>${e(detail.title)}</strong><p>${e(detail.body)}</p></div>` : ''}
        </div>
        <dl class="ops-case-fields guide-lens">${evidence.map(([key,value])=>`<div><dt>${e(key)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
      </section>`).join('')}
    </div>
  </fieldset>`;
}

function softwareBlueprint(ctx) {
  const {d, t} = ctx;
  const stages = d.workflow.map(([label,title,body,state,output], index) => {
    const {owner, next, exception} = d.repair[index];
    return {
      label, title, body, detail: exception,
      evidence: [
        [t('Owner','مسئول'),owner], [t('Case status','وضعیت پرونده'),state],
        [t('Recorded in the job','ثبت‌شده در پرونده'),output], [t('Next action','اقدام بعدی'),next],
      ],
    };
  });
  return `<section class="ops-section ops-blueprint" id="example" aria-labelledby="example-title">
    ${sectionHeader(ctx, 'example', t('Workflow example','نمونهٔ فرایند'), t('Follow one repair job.','یک پروندهٔ تعمیر را دنبال کنید.'), t('Choose a stage to see who owns it and what happens next. The first two stages show how the team handles incomplete details and a failed transfer.','یک مرحله را انتخاب کنید تا مسئول و اقدام بعدی را ببینید. دو مرحلهٔ اول نشان می‌دهند تیم با اطلاعات ناقص و انتقال ناموفق چه می‌کند.'))}
    <div class="ops-blueprint-table">
      <div class="ops-case-bar">
        <span><i aria-hidden="true"></i>${t('Repair case','پروندهٔ تعمیر')}</span>
        <bdi>RP-024</bdi><small>${t('Example record','پروندهٔ نمونه')}</small>
      </div>
      ${stagePicker(ctx, {id:'repair', label:t('Repair stages','مراحل پروندهٔ تعمیر'), stages})}
    </div>
  </section>`;
}

function softwareApproaches(ctx) {
  const {d, e, t} = ctx;
  const {title: pilotTitle, lead: pilotLead, items: pilotItems} = d.pilot;
  return `<section class="ops-section ops-software-approaches" id="choose" aria-labelledby="choose-title">
    ${sectionHeader(ctx, 'choose', t('Scope decision','انتخاب محدوده'), d.decision.title, d.decision.lead)}
    <div class="ops-approach-grid">
      ${d.types.map(({label,title,body,scope,next}, index) => `<article class="ops-approach">
        <p class="ops-pill">${e(label)}</p>
        <h3>${e(title)}</h3><p class="ops-muted">${e(body)}</p>
        <dl><div><dt>${t('Initial scope','محدودهٔ شروع')}</dt><dd>${e(scope)}</dd></div><div><dt>${t('When to expand','زمان گسترش')}</dt><dd>${e(next)}</dd></div></dl>
        <div class="ops-approach-fit"><strong>${e(d.decision.rows[index][0])}</strong><p>${e(d.decision.rows[index][1])}</p></div>
      </article>`).join('')}
    </div>
    <section class="flowlink-pilot" aria-labelledby="flowlink-pilot-title">
      <div class="flowlink-pilot-heading"><h3 id="flowlink-pilot-title">${e(pilotTitle)}</h3><p class="ops-muted">${e(pilotLead)}</p></div>
      <dl>${pilotItems.map(([label, body]) => `<div><dt>${e(label)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl>
    </section>
  </section>`;
}

export function software(ctx) {
  const {d, e, t, serviceUrl, jump, byline, toc, faq, related, cta} = ctx;
  const assets = '/guides/assets/flowlink/';
  const topics = t(
    ['Requests','Roles','Approvals','Files','Integrations','History','Access','Rollout'],
    ['درخواست‌ها','نقش‌ها','تأییدها','فایل‌ها','اتصال ابزارها','تاریخچه','دسترسی','راه‌اندازی'],
  );
  const topicList = topics.map(topic => `<li>${e(topic)}</li>`).join('');
  const features = [...d.essentials, t(
    ['Integrations','Keep the repair record as the source of truth.','Send just the fields the next tool needs. Show whether it received the data and give the person handling a failed transfer a clear next action.'],
    ['اتصال ابزارها','پروندهٔ تعمیر را مرجع اصلی نگه دارید.','فقط اطلاعات لازم را به ابزار بعدی بفرستید. نتیجهٔ انتقال را نشان بدهید و مشخص کنید مسئول ارسال ناموفق چه کاری باید انجام بدهد.'],
  )];
  const media = [
    ['messages',400,204], ['calls',400,212], ['files',304,308], ['tasks',284,212], ['devices',300,298],
  ];
  return `<div class="ops-guide ops-software flowlink-guide" data-flowlink-guide>
    <header class="flowlink-hero">
      <div class="flowlink-hero-gradient" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="flowlink-hero-copy">
        <h1 id="guide-title" data-flowlink-enter="200">${t('Custom software for the way your team works.','نرم‌افزار اختصاصی برای شیوهٔ کار تیم‌تان.')}</h1>
        <p class="flowlink-hero-lead" data-flowlink-enter="400">${e(d.lead)}</p>
        <div class="flowlink-hero-actions" data-flowlink-enter="600">
          ${jump(t('See the workflow','دیدن نمونهٔ گردش‌کار'),'#example')}
          <a class="entry-contact entry-contact--standalone guide-back" href="${e(serviceUrl)}">${t('View the service','دیدن جزئیات سرویس')}</a>
        </div>
        <div class="flowlink-hero-mark flowlink-hero-mark--start" data-flowlink-hero-mark data-flowlink-enter="400" aria-hidden="true"><i></i><span class="guide-lens">${t('Intake','پذیرش')}</span></div>
        <div class="flowlink-hero-mark flowlink-hero-mark--end" data-flowlink-hero-mark data-flowlink-enter="400" aria-hidden="true"><i></i><span class="guide-lens">${t('Approval','تأیید')}</span></div>
      </div>
      <figure class="flowlink-hero-preview" data-flowlink-enter="600">
        <div class="flowlink-hero-screen">
          <img src="${assets}workspace-960.webp" srcset="${assets}workspace-480.webp 480w, ${assets}workspace-960.webp 960w, ${assets}workspace-1600.webp 1600w" sizes="(max-width: 619px) calc(100vw - 54px), (max-width: 809px) 563px, (max-width: 989px) calc(100vw - 60px), (max-width: 1199px) 926px, (max-width: 1359px) calc(100vw - 64px), 1292px" width="960" height="600" alt="${t('An example workspace with an inbox, file list and a shared conversation.','نمونهٔ فضای کاری با صندوق پیام، فهرست فایل‌ها و یک گفت‌وگوی مشترک.')}" decoding="async" fetchpriority="high">
        </div>
        <figcaption class="ops-case-sr">${t('A workspace example for keeping requests and conversations together.','نمونه‌ای از فضای کاری که درخواست‌ها و گفت‌وگوها را یک‌جا نگه می‌دارد.')}</figcaption>
      </figure>
    </header>
    <section class="flowlink-topics" aria-label="${t('Topics in this guide','موضوعات این راهنما')}">
      <div class="flowlink-ticker" data-flowlink-ticker data-flowlink-reveal="0">
        <div class="flowlink-ticker-track">
          <ul class="flowlink-topic-set">${topicList}</ul>
          <ul class="flowlink-topic-set flowlink-topic-set--repeat" aria-hidden="true">${topicList}</ul>
        </div>
      </div>
      <button type="button" class="flowlink-motion guide-lens" data-flowlink-motion data-pause="${t('Pause motion','توقف حرکت')}" data-resume="${t('Resume motion','ادامهٔ حرکت')}" hidden>${t('Pause motion','توقف حرکت')}</button>
    </section>
    <section class="flowlink-features" id="essentials" aria-labelledby="essentials-title">
      <header class="flowlink-features-head">
        <div>
          <span class="ys-section-tag" data-section-icon="process" data-flowlink-reveal="0">${t('The essentials','اصول طراحی')}</span>
          <h2 id="essentials-title" data-flowlink-reveal="200">${t('Put the process on paper first.','اول فرایند را روی کاغذ مشخص کنید.')}</h2>
        </div>
        <p class="ops-muted" data-flowlink-reveal="400" data-flowlink-reveal-inline>${e(d.summary)}</p>
      </header>
      <ul class="flowlink-feature-grid">
        ${features.map(([label,title,body],index) => {
          const [asset,width,height] = media[index];
          return `<li class="flowlink-feature" data-flowlink-reveal="${(index + 1) * 200}">
          <div class="flowlink-feature-media" aria-hidden="true">
            <img src="${assets}${asset}.webp" alt="" width="${width}" height="${height}" loading="lazy" decoding="async">
            <video data-flowlink-video="${assets}${asset}.webm" width="${width}" height="${height}" muted playsinline loop preload="none" tabindex="-1"></video>
          </div>
          <div class="flowlink-feature-copy"><p class="ops-kicker">${e(label)}</p><h3>${e(title)}</h3><p class="ops-muted">${e(body)}</p></div>
        </li>`;
        }).join('')}
      </ul>
    </section>
    <div class="flowlink-reading">
      ${byline()}
      ${toc([['essentials',t('Define the process','تعریف فرایند')],['example',t('Repair workflow','فرایند تعمیر')],['choose',t('Choose what to build','انتخاب راهکار')],['prepare',t('Prepare for a pilot','آمادگی برای اجرای آزمایشی')]])}
      ${softwareBlueprint(ctx)}
      <div id="decision">${softwareApproaches(ctx)}</div>
      ${faq()}
      ${related()}
      ${preparation(ctx, t('Your project brief','شرح پروژهٔ شما'), t('Four questions to answer before sending a request','چهار سؤال پیش از ثبت درخواست'))}
      ${cta()}
    </div>
  </div>`;
}

function supportSelector(ctx) {
  const {d,e,t} = ctx;
  return `<section class="ops-section ops-triage" id="choose" aria-labelledby="choose-title">
    ${sectionHeader(ctx, 'choose', t('First check','بررسی اولیه'), t('What is going wrong?','چه مشکلی پیش آمده؟'), t('Choose the symptom you can observe, then find the earliest point that behaves differently.','نشانه‌ای را که می‌بینید انتخاب کنید و بعد اولین مرحله‌ای را پیدا کنید که رفتارش متفاوت است.'))}
    <fieldset class="ops-triage-field">
      <legend>${t('Choose an issue to troubleshoot','یک مشکل را برای بررسی انتخاب کنید')}</legend>
      <div class="ops-triage-choices">
        ${d.types.map(({label},index) => `<label class="ops-triage-choice">
          <input type="radio" name="support-issue" value="${index}" aria-controls="ops-triage-${index}"${index ? '' : ' checked'}>
          <span>${e(label)}</span>
        </label>`).join('')}
      </div>
      <div class="ops-triage-panels">
        ${d.types.map(({label,title,body,scope,next},index) => `<section id="ops-triage-${index}" class="ops-triage-panel" data-ops-case="${index}" aria-labelledby="ops-triage-heading-${index}">
          <div class="ops-triage-main"><p class="ops-kicker">${e(label)}</p><h3 id="ops-triage-heading-${index}">${e(title)}</h3><p class="ops-muted">${e(body)}</p></div>
          <dl class="ops-triage-result guide-lens"><div><dt>${t('What the repair covers','محدودهٔ اصلاح')}</dt><dd>${e(scope)}</dd></div><div><dt>${t('What to check next','بررسی بعدی')}</dt><dd>${e(next)}</dd></div></dl>
        </section>`).join('')}
      </div>
    </fieldset>
  </section>`;
}

function supportTimeline(ctx) {
  const {d,t} = ctx;
  const [symptom,cause,repair,verification] = d.workflow;
  const stages = [
    {
      label:t('Symptom','نشانه'),title:symptom[1],body:symptom[2], evidence:[
        [t('Form state','وضعیت فرم'),t('“Sent” displayed','«ارسال شد» نمایش داده شد')],
        [t('Destination','مقصد'),symptom[4]],
      ],
    },
    {
      label:t('Cause','علت'),title:cause[1],body:cause[2],
      detail:{title:repair[1],body:repair[2]}, evidence:[
        [t('Finding','یافته'),cause[3]],
        [t('Evidence','شواهد'),cause[4]],
        [t('Repair state','وضعیت اصلاح'),repair[4]],
      ],
    },
    {
      label:t('Verify','تأیید'),title:verification[1],body:verification[2], evidence:[
        [t('Valid request','درخواست معتبر'),t('One record in the destination','یک پرونده در مقصد ثبت شد')],
        [t('Missing field','فیلد ناقص'),t('The form explains the correction','فرم راه اصلاح را نشان می‌دهد')],
        [t('Destination unavailable','قطعی مقصد'),t('The team can retry the request','تیم می‌تواند دوباره تلاش کند')],
      ],
    },
  ];
  return `<section class="ops-section ops-incident" id="example" aria-labelledby="example-title">
    ${sectionHeader(ctx,'example',t('Incident walkthrough','نمونهٔ عیب‌یابی'),t('A form said “sent.” The request wasn’t there.','فرم پیام «ارسال شد» داد، ولی درخواستی ثبت نشد.'),t('Keep the same test reference from first report to final verification.','همان شناسهٔ آزمایشی را از گزارش اول تا تأیید نهایی دنبال کنید.'))}
    <div class="ops-incident-layout ops-incident-case">
      <div class="ops-incident-reference guide-lens">
        <div><p class="ops-kicker">${t('Illustrative incident','نمونهٔ پرونده')}</p><h3>${t('Contact form delivery','ارسال فرم تماس')}</h3></div>
        <dl><div><dt>${t('Test reference','شناسهٔ آزمایشی')}</dt><dd><bdi>TEST-021</bdi></dd></div></dl>
      </div>
      ${stagePicker(ctx,{id:'incident',label:t('Incident investigation stages','مراحل بررسی خطا'),stages})}
    </div>
  </section>`;
}

function supportRelease(ctx) {
  const {d,e,t} = ctx;
  const [example, ...outcomes] = d.decision.visual;
  return `<section class="ops-section ops-retest" id="decision" aria-labelledby="decision-title">
    <div>
      ${sectionHeader(ctx, 'decision', t('Release decision','تصمیم انتشار'), d.decision.title, d.decision.lead)}
      <dl class="ops-retest-rules">${d.decision.rows.map(([condition,instruction])=>`<div><dt>${e(condition)}</dt><dd class="ops-muted">${e(instruction)}</dd></div>`).join('')}</dl>
    </div>
    <fieldset class="ops-retest-field guide-lens">
      <legend>${e(example)}</legend>
      ${outcomes.map(([condition, outcome]) => `<label><input type="checkbox"><span><strong>${e(condition)}</strong><small>${e(outcome)}</small></span></label>`).join('')}
    </fieldset>
  </section>`;
}

export function technicalSupport(ctx) {
  const {d,e,t,toc,faq,related,cta} = ctx;
  return `<div class="ops-guide ops-support">
    ${renderZenvix(ctx)}
    <div class="ops-support-toc">${toc([['choose',t('Choose a symptom','انتخاب نشانه')],['example',t('Trace one incident','پیگیری یک خطا')],['essentials',t('Repair principles','اصول رفع مشکل')],['decision',t('Retest before release','تست دوباره پیش از انتشار')],['prepare',t('Gather the evidence','آماده‌کردن شواهد')]])}</div>
    ${supportSelector(ctx)}
    ${supportTimeline(ctx)}
    <section class="ops-section ops-support-basics" id="essentials" aria-labelledby="essentials-title">
      ${sectionHeader(ctx, 'essentials', t('Diagnostic practice','روش عیب‌یابی'), t('Make the repair repeatable.','عیب‌یابی را تکرارپذیر کنید.'))}
      <div class="ops-support-basics-grid">${d.essentials.map(([label,title,body]) => `<div class="ops-basic"><p class="ops-kicker">${e(label)}</p><h3>${e(title)}</h3><p class="ops-muted">${e(body)}</p></div>`).join('')}</div>
    </section>
    ${supportRelease(ctx)}
    ${preparation(ctx, t('Fix brief','شرح مشکل'), t('What to share when you request a fix.','برای درخواست بررسی چه چیزهایی بفرستید؟'))}
    ${faq()}
    ${related()}
    ${cta()}
  </div>`;
}
