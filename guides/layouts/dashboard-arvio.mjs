const artwork = {
  hero: [1440,1024], metrics: [600,600], teams: [600,600], workflow: [600,600],
  'data-view': [1024,728], 'automation-view': [1024,728],
  'step-sources': [700,480], 'step-priority': [700,480], 'step-verify': [700,480],
  'interface-components': [1152,819], 'interface-styles': [1152,819], 'interface-layouts': [1152,819],
};

const icons = [
  '<path d="M4 19h16M7 16v-4m5 4V8m5 8V5"/>',
  '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-14a3 3 0 0 1 0 6m5 8v-2a4 4 0 0 0-3-4"/>',
  '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12v5m-2.5-2.5h5"/>',
  '<path d="M8 3v4m8-4v4M5 7h14m-12 0v3a5 5 0 0 0 10 0V7M12 15v6"/>',
  '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Zm8 9-8 4.5L4 12m16 4.5L12 21l-8-4.5"/>',
  '<path d="M12 22c4-2 7-5 7-10V5l-7-3-7 3v7c0 5 3 8 7 10Z"/><path d="m9 12 2 2 4-4"/>',
];
const icon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const check = icon('<path d="m5 12 4 4L19 6"/>');

function art(name, alt, e, deferred = false) {
  const [width,height] = artwork[name];
  const src = `/guides/assets/arvio/${name}.webp`;
  const priority = name === 'hero' ? 'fetchpriority="high"' : 'loading="lazy"';
  const image = attribute => `<img ${attribute}="${src}" width="${width}" height="${height}" alt="${e(alt)}" decoding="async" ${priority}>`;
  return deferred ? image('data-arvio-image') + '<noscript>' + image('src') + '</noscript>' : image('src');
}

function sectionTag(label, e, iconName = 'grid') {
  return `<span class="ys-section-tag" data-section-icon="${iconName}">${e(label)}</span>`;
}

function sectionHeader(title, description, label, e) {
  return `<header class="arvio-heading"><div>${label ? sectionTag(label,e) : ''}<h2>${e(title)}</h2></div>${description ? `<p>${e(description)}</p>` : ''}</header>`;
}

function heroSignals({t,e}) {
  const signals = t(['Schedules','Dispatch','Teams','Alerts','Reports'],['برنامه‌ها','اعزام','تیم‌ها','هشدارها','گزارش‌ها']);
  const group = `<ul class="arvio-signal-group">${signals.map((signal,i) => `<li>${icon(icons[i])}${e(signal)}</li>`).join('')}</ul>`;
  return `<div class="arvio-signals"><ul class="arvio-signal-list" aria-label="${t('Sources used in an operational dashboard','منابع داشبورد عملیاتی')}">${signals.map(signal => `<li>${e(signal)}</li>`).join('')}</ul><div class="arvio-signal-viewport" aria-hidden="true"><div class="arvio-signal-track">${group}${group}</div></div><button type="button" class="arvio-signal-pause guide-lens" aria-label="${t('Pause the sources strip','توقف نوار منابع')}" aria-pressed="false" data-arvio-pause hidden><i aria-hidden="true"></i></button></div>`;
}

function interfaceSelector(ctx, titles) {
  const {d,t,e} = ctx;
  const images = ['interface-components','interface-styles','interface-layouts'];
  const alts = t(['Illustrative overview with trends and indicators','Illustrative operations view with a prioritized inventory table','Illustrative administration view with records and status filters'],['نمونهٔ نمای کلی با روندها و شاخص‌ها','نمونهٔ نمای عملیات با جدول اولویت‌بندی‌شدهٔ موجودی','نمونهٔ نمای مدیریتی با رکوردها و فیلترهای وضعیت']);
  return `<fieldset class="arvio-interface-selector" data-arvio-tabs>
    <legend class="arvio-sr-only">${t('Choose a dashboard view','یک نمای داشبورد انتخاب کنید')}</legend>
    <div class="arvio-interface-options">
      ${d.types.map((type,i) => `<div class="arvio-option"><input id="arvio-option-${i}" type="radio" name="arvio-view" value="${i}" data-arvio-tab aria-controls="arvio-panel-${i}" aria-describedby="arvio-option-note-${i}"${i===0?' checked':''}>
        <label for="arvio-option-${i}"><span class="arvio-option-icon">${icon(icons[i])}</span><strong>${e(type.label)}</strong></label>
        <div class="arvio-option-note"><p id="arvio-option-note-${i}"><span>${e(type.scope)}</span></p></div>
      </div>`).join('')}
    </div>
    <div class="arvio-interface-visuals">
      ${images.map((image,i) => `<figure id="arvio-panel-${i}" class="arvio-interface-panel" data-arvio-panel="${i}">${art(image,alts[i],e,i !== 0)}<figcaption class="arvio-lens-caption guide-lens">${e(titles[i])}</figcaption></figure>`).join('')}
    </div>
  </fieldset>`;
}

function comparisonMatrix(ctx, rows) {
  const {t,e} = ctx;
  const group = t('Operational dashboard','داشبورد عملیاتی');
  const scattered = t('Separate tools','ابزارهای جدا');
  return `<div class="arvio-matrix-shell">
    <table class="arvio-matrix"><caption class="arvio-sr-only">${t('Compare a shared operational view with separate tools','مقایسهٔ نمای مشترک عملیات با ابزارهای جدا')}</caption>
      <thead><tr><th scope="col">${t('During a shift','در طول شیفت')}</th><th scope="col">${e(group)}</th><th scope="col">${e(scattered)}</th></tr></thead>
      <tbody>${rows.map(([criterion,shared,separate]) => `<tr><th scope="row">${e(criterion)}</th><td><span>${e(shared)}</span></td><td><span>${e(separate)}</span></td></tr>`).join('')}</tbody>
    </table>
  </div>`;
}

export function renderDashboardArvio(ctx, sampleBoard) {
  const {d,lang,t,e,action,jump,serviceUrl,requestUrl,toc,faq,related,cta,byline} = ctx;
  const number = new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  const [visualTitle,...visualRows] = d.decision.visual;
  const copy = t({
    overview: ['Bring the signals together.','Give the team a clear next step.'],
    features: [
      ['Shared view','See commitments and risks together.','Show the promised time, current status and person responsible in the same view. A shift lead can review the job and decide who needs to act.'],
      ['Exceptions','Bring the next action into the workflow.','Pass a job to the right owner with the promised time and latest update attached. Make failed refreshes and unresolved handoffs visible.'],
    ],
    inputs: ['Job schedule','Current status','Assigned team','Update history'],
    process: ['How it works','From a shift opening to a resolved case.','Follow an example from the first sign of delay to the next successful update.'],
    interface: ['Dashboard views','Give each role the view it needs.','Compare three ways to present operational data, then try the dispatch example below.'],
    views: ['Team overview','Operations queue','Admin panel'],
    benefit: ['Design decisions','What makes the dashboard reliable?'],
    compare: ['Compare approaches','A clear view changes the next action.','If your lead has to reconcile a schedule, a message thread and a report before assigning a job, bring the decision into one place.'],
    matrix: [['Priorities','In one view','Cross-check'],['Metric meaning','Defined','In several places'],['Old data','Flagged','Manual check'],['Ownership','Visible','Ask the team'],['Follow-up','From the record','Switch tools']],
    introAlt:['Illustration of the metrics summary','Illustration of a connected team','Illustration of task and alert handoffs'],
    howAlt:['Sample column chart','Sample progress gauge','Sample trend visualization'],
  },{
    overview: ['نشانه‌ها را کنار هم ببینید.','قدم بعدی تیم را روشن کنید.'],
    features: [
      ['نمای مشترک','تعهدها و ریسک‌ها را کنار هم ببینید.','بازهٔ وعده‌داده‌شده، وضعیت فعلی و مسئول کار را در یک نما نشان دهید. سرپرست شیفت می‌تواند وضعیت مأموریت را ببیند و مشخص کند چه کسی اقدام کند.'],
      ['موارد استثنایی','قدم بعدی را در همان مسیر کار قرار دهید.','مأموریت را همراه با زمان وعده‌داده‌شده و آخرین به‌روزرسانی به مسئول درست بسپارید. به‌روزرسانی ناموفق و ارجاع‌های بی‌پاسخ را مشخص کنید.'],
    ],
    inputs: ['برنامهٔ مأموریت','وضعیت فعلی','تیم مسئول','سابقهٔ به‌روزرسانی'],
    process: ['مسیر کار','از شروع شیفت تا حل یک مورد.','مسیر یک مأموریت نمونه را از اولین نشانهٔ تأخیر تا به‌روزرسانی بعدی دنبال کنید.'],
    interface: ['نماهای داشبورد','برای هر نقش، نمای مناسب همان کار.','سه روش نمایش داده‌های عملیاتی را مرور کنید و بعد نمونهٔ تعاملی اعزام را امتحان کنید.'],
    views: ['نمای تیم','صف عملیات','پنل مدیریت'],
    benefit: ['تصمیم‌های طراحی','چه چیزی داشبورد را قابل‌اتکا می‌کند؟'],
    compare: ['مقایسهٔ روش‌ها','نمای روشن، قدم بعدی را تغییر می‌دهد.','اگر سرپرست برای ارجاع یک مأموریت باید برنامه، گفت‌وگوها و گزارش را کنار هم بگذارد، اطلاعات لازم برای تصمیم را در یک نما جمع کنید.'],
    matrix: [['اولویت‌ها','در یک نما','تطبیق دستی'],['معنای شاخص','تعریف روشن','در چند جا'],['دادهٔ قدیمی','هشدار دارد','بررسی دستی'],['مسئول کار','مشخص است','پرس‌وجو'],['پیگیری','از همان رکورد','تعویض ابزار']],
    introAlt:['تصویر نمونهٔ خلاصهٔ شاخص‌ها','تصویر هماهنگی تیم','تصویر ارجاع کار و هشدار'],
    howAlt:['نمودار ستونی نمونه','نمای پیشرفت نمونه','نمای روند نمونه'],
  });
  const introImages = ['metrics','teams','workflow'];
  const stepImages = ['step-sources','step-priority','step-verify'];
  const benefits = [...d.essentials.map(([,title,body]) => [title,body]), ...d.prepare.slice(1)];
  const stops = [
    ['choose',t('Compare dashboard views','مقایسهٔ نماها')],
    ['essentials',t('Define sources and actions','تعریف منبع و اقدام')],
    ['example',t('Follow a dispatch case','پیگیری یک مأموریت')],
    ['dashboard-interface',t('Explore the interface','بررسی رابط داشبورد')],
    ['prepare',t('Plan a reliable dashboard','برنامهٔ داشبورد قابل‌اتکا')],
    ['decision',t('Compare approaches','مقایسهٔ روش‌ها')],
  ];
  return `<div class="arvio-guide" data-arvio-guide>
    <header class="arvio-hero">
      <div class="arvio-hero-copy">
        <h1 id="guide-title">${e(d.hero[0])} <br><span>${e(d.hero[1])}</span></h1>
        <p class="arvio-hero-lead">${e(d.lead)}</p>
        <div class="arvio-actions">${jump(t('Try the sample','امتحان نمونه'),'#dashboard-lab')}<a class="entry-contact entry-contact--standalone" href="${e(serviceUrl)}">${t('View the service','دیدن سرویس')}</a></div>
        ${byline()}
        ${heroSignals(ctx)}
      </div>
      <figure class="arvio-hero-media" data-arvio-hero-image>
        <div class="arvio-hero-frame"><div class="arvio-window-bar" aria-hidden="true"><i></i><i></i><i></i></div>${art('hero',t('Illustrative operations dashboard with charts, a map and key indicators','نمونهٔ داشبورد عملیات با نمودارها، نقشه و شاخص‌های اصلی'),e)}</div>
      </figure>
    </header>

    <section class="guide-section arvio-introduction" id="choose" data-arvio-section="introduction">
      <header class="arvio-heading arvio-heading--center" data-arvio-reveal><h2>${e(copy.overview[0])} <br><span>${e(copy.overview[1])}</span></h2><p>${e(d.summary)}</p></header>
      <div class="arvio-three arvio-overview-cards">
        ${d.types.map((type,i) => `<article class="arvio-overview-card" data-arvio-reveal style="--arvio-index:${i}"><div><h3>${e(type.label)}</h3><p>${e(type.body)}</p></div><figure>${art(introImages[i],copy.introAlt[i],e)}</figure></article>`).join('')}
      </div>
      <div class="arvio-toc">${toc(stops)}</div>
    </section>

    <section class="guide-section arvio-features" id="essentials" data-arvio-section="features" aria-label="${t('Data and workflow','داده و گردش‌کار')}">
      ${copy.features.map(([label,title,body],i) => `<div class="arvio-feature${i===1?' arvio-feature--reverse':''}" data-arvio-reveal>
        <figure class="arvio-visual-frame"><div>${art(i===0?'data-view':'automation-view',i===0?t('Illustrative dashboard with sales and forecast charts','نمونهٔ داشبورد با نمودار فروش و پیش‌بینی'):t('Illustrative dashboard with product records and inventory indicators','نمونهٔ داشبورد با فهرست محصولات و شاخص‌های موجودی'),e)}</div></figure>
        <div class="arvio-feature-copy">${sectionTag(label,e)}<h2>${e(title)}</h2><p>${e(body)}</p>${i===0?`<ul class="arvio-inputs" role="list">${copy.inputs.map(input => `<li>${check}${e(input)}</li>`).join('')}</ul>`:`${jump(t('Follow an example','دیدن یک نمونه'),'#example')}`}</div>
      </div>`).join('')}
    </section>

    <section class="guide-section arvio-process" id="example" data-arvio-section="process">
      ${sectionHeader(copy.process[1],copy.process[2],copy.process[0],e)}
      <ol class="arvio-three arvio-step-list" role="list">
        ${d.workflow.slice(0,3).map(([label,title,body],i) => `<li class="arvio-step" data-arvio-reveal style="--arvio-index:${i}"><span class="arvio-step-number guide-lens">${number.format(i+1)}<span>${e(label)}</span></span><div><h3>${e(title)}</h3><p>${e(body)}</p></div><figure>${art(stepImages[i],copy.howAlt[i],e)}</figure></li>`).join('')}
      </ol>
    </section>

    <section class="guide-section arvio-interface" id="dashboard-interface" data-arvio-section="interface">
      ${sectionHeader(copy.interface[1],copy.interface[2],copy.interface[0],e)}
      ${interfaceSelector(ctx,copy.views)}
      <div class="arvio-dispatch" id="arvio-dispatch">
        <h3>${t('Try a shift on the dispatch board.','یک شیفت را در داشبورد اعزام امتحان کنید.')}</h3><p>${t('Choose a queue to see its metrics. Open an action to see what the team could do next, or confirm the arrival for job D-24 in the demo.','صفی را انتخاب کنید تا شاخص‌هایش را ببینید. یکی از اقدام‌ها را باز کنید تا قدم بعدی تیم را ببینید یا رسیدن مأموریت D-24 را در نمونه تأیید کنید.')}</p>
        ${sampleBoard(ctx)}
        <p class="arvio-verify"><strong>${e(d.workflow[3][1])}</strong> ${e(d.workflow[3][2])}</p>
      </div>
    </section>

    <section class="guide-section arvio-benefits" id="prepare" data-arvio-section="benefits">
      ${sectionHeader(copy.benefit[1],d.prepare[0][1],copy.benefit[0],e)}
      <div class="arvio-three arvio-benefit-grid">
        ${benefits.map(([title,body],i) => `<article class="arvio-benefit" data-arvio-reveal style="--arvio-index:${i%3}"><span class="arvio-benefit-icon">${icon(icons[i])}</span><div><h3>${e(title)}</h3><p>${e(body)}</p></div></article>`).join('')}
      </div>
    </section>

    <section class="guide-section arvio-comparison" id="decision" data-arvio-section="comparison">
      <div class="arvio-comparison-grid" data-arvio-reveal>
        <header>${sectionTag(copy.compare[0],e,'book')}<h2>${e(copy.compare[1])}</h2><p>${e(copy.compare[2])}</p>${action(t('Discuss your dashboard','گفت‌وگو دربارهٔ داشبورد'),requestUrl)}</header>
        ${comparisonMatrix(ctx,copy.matrix)}
      </div>
      <details class="arvio-metric-notes"><summary>${e(d.decision.title)}</summary><div class="arvio-disclosure-body"><p>${e(d.decision.lead)}</p><dl>${d.decision.rows.map(([prompt,answer]) => `<div><dt>${e(prompt)}</dt><dd>${e(answer)}</dd></div>`).join('')}</dl><dl class="arvio-metric-visual guide-lens" aria-label="${e(visualTitle)}">${visualRows.map(([name,value]) => `<div><dt>${e(name)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl></div></details>
      ${faq()}
    </section>
  </div>
  ${related()}
  ${cta()}`;
}
