const assets = '/guides/assets/aoutive/';
const caseSizes = [[920,521],[829,405],[541,529],[602,509],[658,477]];
const symbols = {
  form: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  link: '<path d="m10 13 4-4m-6 6-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m4 0 2-2a3 3 0 1 1 4 4l-4 4a3 3 0 0 1-4 0"/>',
  rules: '<path d="M5 5h14M5 12h14M5 19h14"/><circle cx="9" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="19" r="2"/>',
  record: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M9 6V4h6v2m-6 7 2 2 4-4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  retry: '<path d="M20 10a8 8 0 1 0 0 5m0-10v5h-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  queue: '<path d="M5 4h14M5 10h14M5 16h9m3 1 2 2 3-4"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
}

function art(name, width, height, priority = false) {
  const src = `${assets}${name}.svg`;
  return `<div class="aoutive-art" data-aoutive-svg="${src}" aria-hidden="true"><img src="${src}" width="${width}" height="${height}" alt="" decoding="async" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}></div>`;
}

function options(name, entries, label, e) {
  return `<ul class="aoutive-option-list" data-aoutive-tablist aria-label="${e(label)}">
    ${entries.map(([glyph,title,body],i) => `<li><a id="aoutive-${name}-tab-${i}" data-aoutive-tab="${i}" href="#aoutive-${name}-panel-${i}"${i === 0 ? ' data-aoutive-active' : ''}>
      <span class="aoutive-option-icon guide-lens">${icon(glyph)}</span><span class="aoutive-option-copy"><strong>${e(title)}</strong><small>${e(body)}</small></span>
    </a></li>`).join('')}
  </ul>`;
}

function reliabilityImage(index) {
  const url = `${assets}reliable-${index+1}.svg`;
  const dimensions = `width="${index===0 ? 738 : 737}" height="433" alt="" loading="lazy" decoding="async"`;
  return index === 0 ? `<img src="${url}" ${dimensions}>` : `<img data-aoutive-image="${url}" ${dimensions}><noscript><img src="${url}" ${dimensions}></noscript>`;
}

function workflow(ctx) {
  const {t,e} = ctx;
  const choices = t(
    [
      ['form','Start on an event','A completed return form opens the case.','Trigger: a new return request arrives.'],
      ['link','Connect the tools','Find the order once and keep its reference on the case.','Integration: look up an order by its ID.'],
      ['rules','Apply a rule','Route an unmatched case to the team that can resolve it.','Rule: if the order does not match, send the case to review.'],
      ['record','Record the outcome','Save the decision, send the instructions and log delivery.','Action: update the same case after approval.'],
    ],
    [
      ['form','با یک رویداد شروع کنید','ثبت فرم مرجوعی یک پرونده باز می‌کند.','رویداد آغاز: یک درخواست مرجوعی می‌رسد.'],
      ['link','ابزارها را به هم وصل کنید','سفارش را پیدا کنید و شناسه‌اش را در پرونده نگه دارید.','اتصال: سفارش با شمارهٔ آن پیدا می‌شود.'],
      ['rules','قاعدهٔ ارجاع بگذارید','مورد نامنطبق را به تیمی بسپارید که می‌تواند آن را حل کند.','قاعده: اگر سفارش منطبق نیست، پرونده به صف بررسی برود.'],
      ['record','نتیجه را ثبت کنید','تصمیم را نگه دارید، راهنما را بفرستید و نتیجهٔ ارسال را ثبت کنید.','اقدام: بعد از تأیید، همان پرونده به‌روز می‌شود.'],
    ],
  );
  return `<section class="aoutive-workflow aoutive-section" id="aoutive-workflow" data-aoutive-section="workflow" aria-labelledby="aoutive-workflow-title">
    <div class="aoutive-workflow-grid" data-aoutive-tabs="workflow" data-aoutive-selected="0">
      <div class="aoutive-workflow-copy">
        <header data-aoutive-reveal="24,0"><h2 id="aoutive-workflow-title">${t('What actually happens in an automation?','اتوماسیون دقیقاً چه کار می‌کند؟')}</h2><p>${t('A workflow starts when an event happens, follows rules you define and performs a specific action. Use the return request to see what each part does.','گردش‌کار با یک رویداد شروع می‌شود، طبق قاعده‌ای که تعیین می‌کنید پیش می‌رود و اقدام مشخصی انجام می‌دهد. در مثال مرجوعی نقش هر بخش را ببینید.')}</p></header>
        ${options('workflow',choices,t('Parts of an automation','بخش‌های اتوماسیون'),e)}
      </div>
      <figure class="aoutive-workflow-visual aoutive-surface" data-aoutive-reveal="48,0" data-aoutive-motion-region>
        ${art('stack',594,464)}
        <figcaption class="aoutive-workflow-caption guide-lens">${choices.map((item,i) => `<span id="aoutive-workflow-panel-${i}" data-aoutive-panel="${i}"${i===0 ? ' data-aoutive-active' : ''}>${e(item[3])}</span>`).join('')}</figcaption>
      </figure>
    </div>
  </section>`;
}

function reliability(ctx) {
  const {t,e} = ctx;
  const choices = t(
    [
      ['record','Use one case ID','Find the existing case before writing a new record.'],
      ['retry','Retry temporary failures','Retry a stalled lookup within a limit and keep the same case ID.'],
      ['link','Confirm the handoff','Show when the destination accepts the data or when delivery is still pending.'],
      ['lock','Keep decisions accountable','Give the approver just the evidence and access needed for the decision.'],
      ['queue','Give exceptions an owner','Send unresolved work to a queue with the failed step and next action.'],
    ],
    [
      ['record','یک شناسه برای هر پرونده','قبل از ساخت پروندهٔ تازه، درخواست موجود را پیدا کنید.'],
      ['retry','تلاش دوباره برای خطای موقت','عملیات ناموفق را با تعداد محدود و همان شناسه دوباره امتحان کنید.'],
      ['link','تأیید دریافت در مقصد','رسیدن داده به مقصد یا در انتظار ماندن آن را نشان بدهید.'],
      ['lock','مسئول مشخص برای هر تصمیم','فقط شواهد و دسترسی لازم را در اختیار تصمیم‌گیرنده بگذارید.'],
      ['queue','مسئول مشخص برای استثناها','مورد حل‌نشده را همراه مرحلهٔ خطادار و اقدام بعدی به صف بررسی بفرستید.'],
    ],
  );
  return `<section class="aoutive-reliability aoutive-section" id="aoutive-reliability" data-aoutive-section="reliability" aria-labelledby="aoutive-reliability-title">
    <header data-aoutive-reveal="24,0"><h2 id="aoutive-reliability-title">${t('Design for the usual case and the failures.','مسیر عادی و خطاها را با هم طراحی کنید.')}</h2><p>${t('A reliable workflow makes it clear what happened, what is waiting and who can pick it up. Select a safeguard to see where it fits.','در یک گردش‌کار قابل‌اتکا، نتیجه، موارد در انتظار و مسئول پیگیری روشن‌اند. هر گزینه را انتخاب کنید تا نقش آن را ببینید.')}</p></header>
    <div class="aoutive-reliability-grid" data-aoutive-tabs="reliability" data-aoutive-selected="0" data-aoutive-reveal="48,0">
      ${options('reliability',choices,t('Automation safeguards','سازوکارهای اتکاپذیری'),e)}
      <div class="aoutive-reliability-visual aoutive-surface">
        ${choices.map(([,title,body],i) => `<figure id="aoutive-reliability-panel-${i}" data-aoutive-panel="${i}"${i===0 ? ' data-aoutive-active' : ''}>
          ${reliabilityImage(i)}
          <figcaption class="guide-lens"><strong>${e(title)}</strong><span>${e(body)}</span></figcaption>
        </figure>`).join('')}
      </div>
    </div>
  </section>`;
}

function useCases(ctx) {
  const {t,e} = ctx;
  const cases = t(
    [
      ['form','Sales enquiries','When a new enquiry arrives, look for an existing contact and assign the enquiry by region. Ask the sales team to review a missing region.'],
      ['queue','Support requests','Route a request by topic and preserve its original message. Send uncertain matches to a shared queue.'],
      ['mail','Customer follow-up','Send a reminder when a customer opts in and a deadline is near. Skip the reminder if the customer has already acted.'],
      ['link','Data synchronisation','Send an approved status change to the next tool. Repeat an interrupted transfer against the same record.'],
      ['record','Invoice approvals','Match each invoice to its purchase order. Send price differences to a reviewer and retain their decision.'],
    ],
    [
      ['form','درخواست فروش','وقتی درخواست تازه می‌رسد، اول مخاطب موجود را پیدا کنید. درخواست را براساس منطقه به تیم فروش بدهید و موارد بدون منطقه را برای بررسی بفرستید.'],
      ['queue','درخواست پشتیبانی','درخواست را براساس موضوع ارجاع بدهید و پیام اول را نگه دارید. اگر موضوع روشن نیست، درخواست به صف مشترک برود.'],
      ['mail','پیگیری مشتری','وقتی موعد نزدیک است و مشتری اجازه داده، یادآوری بفرستید. اگر مشتری قبلاً اقدام کرده، همان پیام را دوباره نفرستید.'],
      ['link','هماهنگ‌سازی داده‌ها','وضعیت تأییدشده را به ابزار بعدی بفرستید. اگر انتقال قطع شد، همان پرونده را دوباره به‌روز کنید.'],
      ['record','تأیید فاکتور','هر فاکتور را با سفارش خریدش تطبیق دهید. اختلاف قیمت را به مسئول بازبینی بدهید و تصمیمش را ثبت کنید.'],
    ],
  );
  return `<section class="aoutive-cases aoutive-section" id="aoutive-use-cases" data-aoutive-section="use-cases" aria-labelledby="aoutive-cases-title">
    <header data-aoutive-reveal="24,0"><h2 id="aoutive-cases-title">${t('Where automation saves real work','اتوماسیون کدام کار را سبک‌تر می‌کند؟')}</h2><p>${t('Look for work that repeats, begins at a recognisable moment and always needs a result someone can check.','دنبال کاری بگردید که تکرار می‌شود، لحظهٔ آغاز مشخصی دارد و نتیجه‌اش قابل بررسی است.')}</p></header>
    <ul class="aoutive-case-grid">${cases.map(([glyph,title,body],i) => `<li class="aoutive-case" data-aoutive-reveal="26,${i % 3 * 100}">
      <div class="aoutive-case-copy"><span class="aoutive-option-icon guide-lens">${icon(glyph)}</span><h3>${e(title)}</h3><p>${e(body)}</p></div>
      <div class="aoutive-case-visual aoutive-surface" data-aoutive-motion-region>${art(`example-${i+1}`,...caseSizes[i])}</div>
    </li>`).join('')}</ul>
  </section>`;
}

export function aoutive(ctx) {
  const {d,t,e,action,jump,requestUrl,byline} = ctx;
  const roles = t([
    ['form','Forms'],['record','Order records'],['queue','Review queues'],['mail','Email'],['activity','Run history'],['retry','Retries'],
  ],[
    ['form','فرم‌ها'],['record','پروندهٔ سفارش'],['queue','صف بررسی'],['mail','ایمیل'],['activity','سابقهٔ اجرا'],['retry','تلاش دوباره'],
  ]);
  const rolesList = roles.map(([glyph,label]) => `<li>${icon(glyph)}<span>${e(label)}</span></li>`).join('');
  return `<div class="aoutive-intro" data-aoutive-intro>
    <header class="aoutive-hero" data-aoutive-section="hero">
      <h1 id="guide-title" data-aoutive-words="100,50">${e(d.hero[0])} <br><span>${e(d.hero[1])}</span></h1>
      <p class="aoutive-hero-lead" data-aoutive-words="300,15">${e(d.lead)}</p>
      <div class="aoutive-hero-actions">
        <div data-aoutive-enter="20,400">${action(t('Discuss an automation','گفت‌وگو دربارهٔ اتوماسیون'),requestUrl)}</div>
        <div data-aoutive-enter="20,500">${jump(t('Try a workflow','یک گردش‌کار را امتحان کنید'),'#aoutive-demo')}</div>
      </div>
      ${byline()}
      <figure class="aoutive-hero-visual aoutive-surface" data-aoutive-motion-region data-aoutive-start="1400">
        ${art('conveyor',1219,648,true)}
        <figcaption class="aoutive-hero-caption guide-lens">${t('An incoming request becomes a recorded action','از دریافت درخواست تا ثبت اقدام')}</figcaption>
      </figure>
    </header>
    <section class="aoutive-tools aoutive-section" data-aoutive-section="tools" aria-labelledby="aoutive-tools-title" data-aoutive-motion-region>
      <h2 id="aoutive-tools-title" data-aoutive-reveal="15,0">${t('What a workflow connects','گردش‌کار چه چیزهایی را به هم وصل می‌کند؟')}</h2>
      <div class="aoutive-ticker" data-aoutive-ticker><div class="aoutive-ticker-track"><ul data-aoutive-ticker-set>${rolesList}</ul><ul aria-hidden="true">${rolesList}</ul></div></div>
      <button type="button" class="aoutive-motion guide-lens" data-aoutive-motion data-pause="${t('Pause illustrations','توقف حرکت تصاویر')}" data-resume="${t('Resume illustrations','ادامهٔ حرکت تصاویر')}" hidden>${t('Pause illustrations','توقف حرکت تصاویر')}</button>
    </section>
    ${workflow(ctx)}
    ${reliability(ctx)}
    ${useCases(ctx)}
  </div>`;
}
