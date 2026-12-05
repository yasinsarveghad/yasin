import { promptDiff } from './ai-promptdiff.mjs';
import { aoutive } from './aoutive.mjs';

function heading(id, title, lead, e) {
  return `<header><h2 id="${id}">${e(title)}</h2>${lead ? `<p>${e(lead)}</p>` : ''}</header>`;
}

function scopeDetails(item, {e, t}) {
  return `<dl class="sys-scope"><div><dt>${t('First version','نسخهٔ اول')}</dt><dd>${e(item.scope)}</dd></div><div><dt>${t('Next step','قدم بعد')}</dt><dd>${e(item.next)}</dd></div></dl>`;
}

function prepare(ctx, title) {
  const {d, e, faq} = ctx;
  return `<section id="prepare" class="guide-section sys-preparation" aria-labelledby="sys-prepare">
    ${heading('sys-prepare', title, '', e)}
    <ul class="guide-checklist">${d.prepare.map(([label, body]) => `<li><h3>${e(label)}</h3><p>${e(body)}</p></li>`).join('')}</ul>
    ${faq()}
  </section>`;
}

function mockMessage(label, body, e, kind) {
  return `<div class="sys-message sys-message--${kind}"><small>${e(label)}</small><p>${e(body)}</p></div>`;
}

function aiCases(ctx) {
  const {d, t, e} = ctx;
  const states = t(
    [
      ['Policy match','What’s your return window?', 'Our returns policy lists the standard window. Eligibility depends on your order date.', 'Send a sourced reply', 'The published returns policy contains the standard window. Link it in the answer and explain that order-specific eligibility depends on the order date.'],
      ['Missing detail','Can I return this jacket?', 'I can check that for you. What’s your order reference?', 'Ask for the order reference', 'A policy is available, but eligibility depends on the order. Ask for the missing reference in the same support channel.'],
      ['Needs review','Can I return this item outside the window?', 'I’ve passed your request to our returns team for review.', 'Prepare a handoff', 'Attach the order dates and the policy. A teammate decides whether an exception applies and replies to the customer.'],
    ],
    [
      ['پاسخ مستند','مهلت مرجوعی چقدر است؟','مهلت معمول در سیاست مرجوعی آمده است. شرایط خرید شما به تاریخ سفارش بستگی دارد.','پاسخ همراه با منبع','مهلت معمول در سیاست مرجوعی منتشر شده است. در پاسخ به همان سند ارجاع دهید و توضیح دهید که وضعیت هر خرید به تاریخ سفارش بستگی دارد.'],
      ['اطلاعات ناقص','می‌توانم این کاپشن را پس بدهم؟','بررسی می‌کنم. شمارهٔ سفارش‌تان چیست؟','درخواست شمارهٔ سفارش','سیاست روشن است و امکان مرجوعی به سفارش بستگی دارد. شمارهٔ سفارش را در همان کانال پشتیبانی بپرسید.'],
      ['نیازمند بازبینی','خارج از مهلت هم می‌توانم کالا را پس بدهم؟','درخواستتان را برای بررسی به تیم مرجوعی ارجاع دادم.','آماده‌سازی برای ارجاع','تاریخ‌های سفارش و سیاست مرجوعی را پیوست کنید تا مسئول پرونده دربارهٔ استثنا تصمیم بگیرد و به مشتری پاسخ بدهد.'],
    ],
  );
  return `<section class="guide-section sys-ai-lab" id="decision" aria-labelledby="sys-ai-decision">
    ${heading('sys-ai-decision', d.decision.title, d.decision.lead, e)}
    <div class="sys-ai-lab-board" data-sys-cases>
      <div class="sys-ai-controls connect-switch" data-sys-case-controls hidden aria-labelledby="sys-ai-decision">
        <span class="connect-lens" aria-hidden="true"></span>
        ${states.map(([label], index) => `<button type="button" id="sys-case-tab-${index}" data-sys-case="${index}" aria-controls="sys-case-${index}">${e(label)}</button>`).join('')}
      </div>
      <div class="sys-case-stack">
        ${states.map(([label, question, reply, next, rationale], index) => `<div class="sys-case sys-case--${index}" id="sys-case-${index}" data-sys-case-panel>
          <div class="sys-case-conversation">
            <h3 class="sys-case-label">${e(label)}</h3>
            ${mockMessage(t('Customer','مشتری'), question, e, 'customer')}
            ${mockMessage(t('Assistant','دستیار'), reply, e, 'assistant')}
          </div>
          <dl class="sys-case-inspector">
            <div><dt>${t('What the assistant knows','آنچه دستیار می‌داند')}</dt><dd>${e(d.decision.rows[index][0])}</dd></div>
            <div><dt>${t('Next action','قدم بعد')}</dt><dd><strong>${e(next)}</strong></dd></div>
            <div><dt>${t('Why','دلیل')}</dt><dd>${e(rationale)}</dd></div>
          </dl>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function aiMonitor(ctx, steps) {
  const {d, t, e} = ctx;
  const labels = t(
    {
      trace:'Run timeline', demo:'Sample run · RET-1042', label:'Execution monitor',
      result:'Record at this stage', source:'Evidence checked', paused:'Waiting for a teammate',
      pending:'The assistant prepared the handoff. The final review stays paused until a teammate makes the decision.',
      cleared:'A teammate finished the sample review. The handoff and decision are recorded.',
      approve:'Continue as the reviewer', reset:'Start over', approved:'Sample review recorded',
      evidence:[
        'Customer message · Jacket return',
        'Approved returns policy · Order reference RET-1042',
        'Order outside the standard window · Team permission required',
        'Reviewer decision · Summary and policy attached',
      ],
      states:['Question received','Source checked','Approval required','Review recorded'],
    },
    {
      trace:'مراحل اجرا', demo:'اجرای نمونه · RET-1042', label:'نمای بررسی اجرا',
      result:'آنچه در این مرحله ثبت می‌شود', source:'شواهد بررسی‌شده', paused:'در انتظار تصمیم تیم',
      pending:'دستیار اطلاعات ارجاع را آماده کرده است. تا زمانی که یکی از اعضای تیم تصمیم بگیرد، بازبینی نهایی متوقف می‌ماند.',
      cleared:'یکی از اعضای تیم بررسی نمونه را انجام داده است. ارجاع و تصمیم هر دو ثبت شده‌اند.',
      approve:'ادامه با نقش بازبین', reset:'شروع دوباره', approved:'تصمیم نمونه ثبت شد',
      evidence:[
        'پیام مشتری · درخواست مرجوعی کاپشن',
        'سیاست تأییدشدهٔ مرجوعی · شمارهٔ سفارش RET-1042',
        'سفارش خارج از مهلت معمول · نیازمند اجازهٔ تیم',
        'تصمیم بازبین · خلاصه و سیاست مرجوعی پیوست شدند',
      ],
      states:['سؤال دریافت شد','منبع بررسی شد','نیازمند تأیید','بازبینی ثبت شد'],
    },
  );
  return `<div class="sys-monitor guide-lens" data-sys-monitor>
    <div class="sys-monitor-bar">
      <div class="sys-monitor-title"><span aria-hidden="true">✦</span><div><strong>${e(labels.label)}</strong><small>${e(labels.demo)}</small></div></div>
      <button type="button" class="entry-contact entry-contact--standalone sys-monitor-reset" data-sys-monitor-reset hidden>${e(labels.reset)}</button>
    </div>
    <div class="sys-monitor-workspace">
      <nav class="sys-monitor-rail" data-sys-monitor-controls aria-label="${e(labels.trace)}" hidden>
        <ol>${d.workflow.map(([label],index)=>`<li><button type="button" data-sys-monitor-step="${index}" aria-controls="sys-ai-monitor-${index}"><span class="sys-monitor-num" aria-hidden="true">${steps.format(index+1)}</span><span>${e(label)}</span></button></li>`).join('')}</ol>
      </nav>
      <div class="sys-monitor-panels">
        ${d.workflow.map(([label,title,body,screen,detail],index)=>`<section class="sys-monitor-panel" id="sys-ai-monitor-${index}" data-sys-monitor-panel aria-labelledby="sys-ai-monitor-title-${index}">
          <div class="sys-monitor-panel-heading"><p class="guide-card-label">${e(label)}</p><span class="sys-monitor-state" data-monitor-level="${index===2 ? 'review' : 'normal'}"><span>${e(labels.states[index])}</span>${index===2 ? `<span>${e(labels.approved)}</span>` : ''}</span></div>
          <h3 id="sys-ai-monitor-title-${index}">${e(title)}</h3>
          <p>${e(body)}</p>
          <dl class="sys-monitor-record guide-lens">
            <div><dt>${e(labels.source)}</dt><dd>${e(labels.evidence[index])}</dd></div>
            <div><dt>${e(labels.result)}</dt><dd><strong>${e(screen)}</strong><span>${e(detail)}</span></dd></div>
          </dl>
          ${index===2 ? `<div class="sys-monitor-handoff">
            <div><strong>${e(labels.paused)}</strong><p>${e(labels.pending)}</p></div>
            <div><strong>${e(labels.approved)}</strong><p>${e(labels.cleared)}</p></div>
            <button type="button" class="entry-store market-glass-surface sys-monitor-approve" data-guide-glass data-sys-monitor-approve hidden>${ctx.demoButtonContent(labels.approve)}</button>
          </div>` : ''}
        </section>`).join('')}
      </div>
    </div>
    <p class="sys-monitor-live" data-sys-monitor-live role="status" data-approved-label="${e(labels.approved)}" data-paused-label="${e(labels.paused)}"></p>
  </div>`;
}

const crewAssets = '/guides/assets/ai-crew';

function crewPortrait(id) {
  return `<img src="${crewAssets}/${id}.webp" width="320" height="310" loading="lazy" decoding="async" alt="">`;
}

function aiCrew(ctx) {
  const {t, e} = ctx;
  const roles = [
    ['kai', 'Kai', 'کای',
      ['Intake', 'Receives', 'Collects the customer’s question and asks for the detail needed to begin.', ['Customer message', 'Order ID'], 'Passes the request to Nova.', 'Could you share your order reference?'],
      ['دریافت درخواست', 'پیام ورودی', 'سؤال مشتری را می‌گیرد و اطلاعات لازم برای شروع بررسی را می‌پرسد.', ['پیام مشتری', 'شماره سفارش'], 'درخواست را به نوا می‌سپارد.', 'شمارهٔ سفارشتان را می‌فرستید؟']],
    ['nova', 'Nova', 'نوا',
      ['Research', 'Read only', 'Finds the approved policy and the relevant order facts.', ['Policy', 'Order lookup'], 'Sends the evidence to Nim.', 'I found the current returns policy.'],
      ['جست‌وجو', 'فقط خواندن', 'سیاست تأییدشده و اطلاعات مرتبط با سفارش را پیدا می‌کند.', ['سیاست مرجوعی', 'جست‌وجوی سفارش'], 'اطلاعات را به نیم می‌دهد.', 'سیاست فعلی مرجوعی را پیدا کردم.']],
    ['nim', 'Nim', 'نیم',
      ['Drafting', 'Draft only', 'Writes a reply that explains what the policy says and what happens next.', ['Reply draft', 'Source link'], 'Sends the draft to Pip.', 'The reply is ready for a policy check.'],
      ['نوشتن پاسخ', 'پیش‌نویس', 'پاسخی آماده می‌کند که سیاست و قدم بعدی را روشن توضیح دهد.', ['پیش‌نویس پاسخ', 'لینک منبع'], 'پیش‌نویس را برای پیپ می‌فرستد.', 'پاسخ برای بررسی آماده است.']],
    ['pip', 'Pip', 'پیپ',
      ['Checking', 'Rules', 'Checks dates and eligibility, then flags anything outside the standard process.', ['Dates', 'Exceptions'], 'Flags the exception for Ori.', 'This order is outside the standard window.'],
      ['کنترل پاسخ', 'قواعد', 'تاریخ‌ها و شرایط را می‌سنجد و موارد خارج از روال را مشخص می‌کند.', ['تاریخ‌ها', 'استثناها'], 'مورد استثنایی را به اوری می‌دهد.', 'این سفارش خارج از مهلت معمول است.']],
    ['ori', 'Ori', 'اوری',
      ['Handoff', 'Team review', 'Gathers the evidence and draft for the teammate who makes the decision.', ['Review queue', 'Decision record'], 'Your team decides and replies.', 'The summary and policy are ready for review.'],
      ['ارجاع به تیم', 'بررسی انسانی', 'اطلاعات و پیش‌نویس را برای مسئول تصمیم‌گیری کنار هم می‌گذارد.', ['صف بررسی', 'ثبت تصمیم'], 'تیم شما تصمیم می‌گیرد و پاسخ می‌دهد.', 'خلاصه و سیاست برای بررسی آماده‌اند.']],
  ];
  return `<section class="guide-section ai-crew" id="crew" aria-labelledby="ai-crew-title">
    <header class="ai-crew-heading">
      <h2 id="ai-crew-title">${t('Meet the AI roles.','با نقش‌های دستیار آشنا شوید.')}</h2>
      <p>${t('Follow a sample support request through five roles. One assistant can cover several of them, with a clear limit on what each role can do.','مسیر یک درخواست پشتیبانی را در پنج نقش ببینید. یک دستیار می‌تواند چند نقش داشته باشد. برای هر نقش مشخص کنید چه کاری از آن برمی‌آید.')}</p>
    </header>
    <ul class="ai-crew-grid" role="list">${roles.map(([id,name,localized,en,fa]) => {
      const [role, state, body, skills, handoff, greeting] = t(en,fa);
      const displayName = t(name,localized);
      return `<li class="ai-crew-role" data-ai-crew-role="${id}">
        <div class="ai-crew-role-top"><span>${e(role)}</span><span class="ai-crew-state"><i aria-hidden="true"></i>${e(state)}</span></div>
        <div class="ai-crew-stage">
          ${crewPortrait(id)}
          <button type="button" class="ai-crew-mascot" data-ai-crew-greet aria-label="${e(t('Greet '+displayName,'سلام به '+displayName))}" aria-expanded="false" aria-controls="ai-crew-greeting-${id}" hidden></button>
          <div class="ai-crew-greeting guide-lens" id="ai-crew-greeting-${id}" hidden><span>${e(greeting)}</span></div>
          <div class="ai-crew-sparks" aria-hidden="true">${Array.from({length:7},(_,i) => `<i style="--spark-angle:${i * 51 - 167}deg;--spark-distance:${31 + i % 3 * 10}px;--spark-delay:${i % 3 * 26}ms">✦</i>`).join('')}</div>
        </div>
        <h3>${e(displayName)}</h3><p>${e(body)}</p>
        <ul class="ai-crew-skills" role="list">${skills.map(skill => `<li class="guide-lens">${e(skill)}</li>`).join('')}</ul>
        <p class="ai-crew-handoff">${e(handoff)}</p>
      </li>`;
    }).join('')}</ul>
  </section>`;
}

function aiCrewProcess(ctx, steps) {
  const {t, e, demoButtonContent} = ctx;
  const copy = t({
    title:'How it works', intro:'See a return request go from the customer’s first message to a decision your team can own.',
    stages:[
      ['Start with one request','A customer describes the problem. The assistant asks for the missing order reference.'],
      ['Check the facts together','The assistant looks up the approved policy, checks the order date, and prepares the evidence.'],
      ['Leave exceptions to your team','The team sees the request, policy and draft in one place before deciding what to send.'],
    ],
    tickets:[['Customer message','Can I return this jacket?'],['Order reference','RET-1042']],
    transcript:[['Kai','I have order RET-1042. Which return policy applies?'],['Nova','The standard window has passed. An exception needs a teammate.'],['Kai','I’ll send the order details and policy to the review queue.']],
    checklist:[['Order date','Checked'],['Return policy','Attached'],['Exception','Team review']],
    play:'Play example', pause:'Pause example', resume:'Resume example', replay:'Replay example', next:'Next line', transcriptLabel:'Read the conversation',
  },{
    title:'مسیر کار دستیار', intro:'ببینید یک درخواست مرجوعی چطور از اولین پیام مشتری به تصمیم تیم شما می‌رسد.',
    stages:[
      ['با یک درخواست شروع کنید','مشتری مشکل را توضیح می‌دهد. دستیار شمارهٔ سفارش را می‌پرسد تا بتواند بررسی را شروع کند.'],
      ['اطلاعات را بررسی کنید','دستیار سیاست تأییدشده و تاریخ سفارش را پیدا می‌کند و اطلاعات لازم برای تصمیم را آماده می‌کند.'],
      ['موارد استثنایی را به تیم بسپارید','تیم درخواست، سیاست و پیش‌نویس را یک‌جا می‌بیند و تصمیم می‌گیرد چه پاسخی بفرستد.'],
    ],
    tickets:[['پیام مشتری','می‌توانم این کاپشن را پس بدهم؟'],['شمارهٔ سفارش','RET-1042']],
    transcript:[['کای','شمارهٔ سفارش RET-1042 را داریم. سیاست مرجوعی برای این سفارش چیست؟'],['نوا','مهلت معمول گذشته است. تصمیم دربارهٔ استثنا با تیم است.'],['کای','جزئیات سفارش و سیاست را برای بررسی به تیم می‌فرستم.']],
    checklist:[['تاریخ سفارش','بررسی شد'],['سیاست مرجوعی','پیوست شد'],['استثنا','بررسی تیم']],
    play:'اجرای نمونه', pause:'مکث نمونه', resume:'ادامهٔ نمونه', replay:'اجرای دوبارهٔ نمونه', next:'جملهٔ بعد', transcriptLabel:'خواندن گفت‌وگو',
  });
  const ticketVisual = `<div class="ai-crew-well ai-crew-tickets">${copy.tickets.map(([label, value]) => `<div class="guide-lens"><small>${e(label)}</small><strong><bdi>${e(value)}</bdi></strong></div>`).join('')}</div>`;
  const chatVisual = `<div class="ai-crew-chat" data-ai-crew-chat>
    <div class="ai-crew-well ai-crew-conversation" data-ai-crew-scene data-speaker="kai">
      <p class="ai-crew-chat-bubble guide-lens"><strong data-ai-crew-speaker>${e(copy.transcript[0][0])}</strong><span data-ai-crew-line>${e(copy.transcript[0][1])}</span></p>
      <div class="ai-crew-chat-cast" aria-hidden="true"><div data-ai-crew-actor="kai">${crewPortrait('kai')}</div><div data-ai-crew-actor="nova">${crewPortrait('nova')}</div></div>
    </div>
    <div class="ai-crew-chat-actions">
      <button type="button" class="entry-contact entry-contact--standalone ai-crew-play" data-ai-crew-play data-play="${e(copy.play)}" data-pause="${e(copy.pause)}" data-resume="${e(copy.resume)}" data-replay="${e(copy.replay)}" data-next="${e(copy.next)}" hidden>${demoButtonContent(copy.play)}</button>
      <details class="ai-crew-transcript"><summary>${e(copy.transcriptLabel)}</summary>
        <ol>${copy.transcript.map(([speaker, line], index) => `<li data-ai-crew-transcript="${index === 1 ? 'nova' : 'kai'}"><strong>${e(speaker)}</strong><span>${e(line)}</span></li>`).join('')}</ol>
      </details>
    </div>
    <p class="ai-crew-live" role="status" data-ai-crew-live></p>
  </div>`;
  const reviewVisual = `<ul class="ai-crew-well ai-crew-review" role="list">${copy.checklist.map(([label, value], index) => `<li><strong>${e(label)}</strong><span class="guide-lens${index === 2 ? ' ai-crew-review-waiting' : ''}">${e(value)}</span></li>`).join('')}</ul>`;
  const visuals = [ticketVisual, chatVisual, reviewVisual];
  return `<section class="guide-section ai-crew-process" id="how-it-works" aria-labelledby="ai-crew-process-title">
    <header class="ai-crew-heading"><h2 id="ai-crew-process-title">${e(copy.title)}</h2><p>${e(copy.intro)}</p></header>
    <ol class="ai-crew-steps" role="list">${copy.stages.map(([title, detail], index) => `<li class="ai-crew-step">
      <span class="ai-crew-step-index">${steps.format(index+1)}</span><h3>${e(title)}</h3><p>${e(detail)}</p>${visuals[index]}
    </li>`).join('')}</ol>
  </section>`;
}

export function aiSystems(ctx) {
  const {d, lang, t, e, byline, toc, related, cta} = ctx;
  const steps = new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  const contents = [
    ['crew',t('Meet the AI roles','نقش‌های دستیار')],
    ['how-it-works',t('How it works','مسیر کار دستیار')],
    ['decision',t('Try the decision scenarios','حالت‌های تصمیم‌گیری')],
    ['essentials',t('Define the safeguards','مرزهای تصمیم و دسترسی')],
    ['example',t('Follow a support request','مسیر درخواست پشتیبانی')],
    ['choose',t('Choose an assistant type','انتخاب نوع دستیار')],
    ['prepare',t('Prepare the pilot','آمادگی برای آزمایش')],
  ];

  return `<div class="sys-ai">
    <header class="guide-hero sys-ai-hero">
      <div class="sys-ai-copy">
        <h1 id="guide-title">${e(d.hero[0])}<br><span>${e(d.hero[1])}</span></h1>
        <p class="guide-lead">${e(d.lead)}</p>
        ${byline()}
      </div>
      ${promptDiff(ctx)}
    </header>

    <div class="guide-overview sys-ai-overview"><p>${e(d.summary)}</p>${toc(contents)}</div>

    ${aiCrew(ctx)}
    ${aiCrewProcess(ctx, steps)}
    ${aiCases(ctx)}

    <section class="guide-section sys-ai-safeguards" id="essentials" aria-labelledby="sys-ai-safeguards">
      ${heading('sys-ai-safeguards',t('Set the rules before the first reply.','قبل از اولین پاسخ، قواعد را روشن کنید.'),t('Keep the task, sources and escalation rules visible to the people who maintain the assistant.','وظیفه، منابع و قواعد ارجاع را برای مسئولان نگهداری دستیار روشن کنید.'),e)}
      <div class="sys-ai-safety-grid">
        ${d.essentials.map(([label,title,body]) => `<div><p class="guide-card-label">${e(label)}</p><h3>${e(title)}</h3><p>${e(body)}</p></div>`).join('')}
      </div>
    </section>

    <section class="guide-section sys-ai-story" id="example" aria-labelledby="sys-ai-story">
      ${heading('sys-ai-story',t('One return request, from chat to review.','از گفت‌وگو تا بررسی یک درخواست مرجوعی.'),t('Notice which information the assistant can check and where the team takes over.','ببینید دستیار چه اطلاعاتی را بررسی می‌کند و رسیدگی در کدام مرحله به تیم می‌رسد.'),e)}
      ${aiMonitor(ctx, steps)}
    </section>

    <section class="guide-section sys-ai-models" id="choose" aria-labelledby="sys-ai-models">
      ${heading('sys-ai-models',t('How much responsibility should it have?','چه مسئولیتی به دستیار بدهیم؟'),t('Start with the amount of access the task calls for.','به‌اندازهٔ نیاز همان وظیفه دسترسی بدهید.'),e)}
      ${d.types.map((item, index) => `<details class="guide-lens" name="ai-scope"${index===0 ? ' open' : ''}>
        <summary><span>${e(item.label)}</span><strong>${e(item.title)}</strong></summary>
        <div class="sys-ai-model-body"><p>${e(item.body)}</p>${scopeDetails(item, ctx)}</div>
      </details>`).join('')}
    </section>

    ${prepare(ctx,t('What you need for the first pilot.','برای آزمایش نسخهٔ اول چه لازم دارید؟'))}
    ${related()}
    ${cta()}
  </div>`;
}

function autoRunDemo(ctx, steps) {
  const {d, t, e} = ctx;
  return `<section class="guide-section sys-auto-demo" id="aoutive-demo" aria-labelledby="aoutive-demo-title">
    ${heading('aoutive-demo-title', t('Try one return request','یک درخواست مرجوعی را امتحان کنید'), t('Play through the workflow, or pick a stage to see which record it reads or updates.','گردش‌کار را اجرا کنید یا مرحله‌ای را انتخاب کنید و ببینید کدام پرونده را می‌خواند یا به‌روز می‌کند.'), e)}
    <figure class="sys-auto-figure" data-sys-run>
      <div class="sys-auto-console-bar">
        <div><span class="sys-auto-status-dot" aria-hidden="true"></span><strong>${t('Return request workflow','گردش‌کار درخواست مرجوعی')}</strong></div>
        <button type="button" class="sys-auto-replay entry-store market-glass-surface" data-guide-glass data-sys-run-replay
          data-play="${t('Play example','اجرای نمونه')}" data-running="${t('Pause example','مکث نمونه')}" data-resume="${t('Continue example','ادامهٔ نمونه')}"
          data-replay="${t('Replay example','نمایش دوباره')}" data-next="${t('Next stage','مرحلهٔ بعد')}" hidden>${ctx.demoButtonContent(t('Play example','اجرای نمونه'))}</button>
      </div>
      <ol class="sys-auto-nodes" aria-label="${t('Stages of the returns workflow','مراحل گردش‌کار مرجوعی')}">
        ${d.workflow.map(([label,,,screen,detail], index) => `<li data-sys-run-step>
          <span class="sys-auto-port guide-lens" aria-hidden="true">${steps.format(index+1)}</span>
          <p>${e(label)}</p><strong>${e(screen)}</strong><small>${e(detail)}</small>
          <button type="button" class="sys-auto-stage-select" data-sys-run-select aria-label="${e(t('Show stage: ','نمایش مرحلهٔ ')+label)}" aria-controls="sys-auto-stage-${index}" hidden></button>
        </li>`).join('')}
      </ol>
      <div class="sys-auto-shared-result">
        ${d.workflow.map(([label,title,body,screen,detail],index) => `<section class="sys-auto-result" id="sys-auto-stage-${index}" data-sys-run-panel aria-labelledby="sys-auto-result-title-${index}"${index ? ' hidden' : ''}>
          <div class="sys-auto-result-copy"><p>${e(label)}</p><h2 id="sys-auto-result-title-${index}">${e(title)}</h2><p>${e(body)}</p></div>
          <dl class="sys-auto-result-inspector guide-lens"><div><dt>${t('Sample record','پروندهٔ نمونه')}</dt><dd>${e(screen)}</dd></div><div><dt>${t('Result of this stage','نتیجهٔ این مرحله')}</dt><dd>${e(detail)}</dd></div></dl>
        </section>`).join('')}
      </div>
      <figcaption><span>${t('Illustrative run','اجرای نمونه')}</span><span class="sys-auto-live" data-sys-run-status
        data-complete="${t('Example complete','نمونه کامل شد')}" role="status"></span></figcaption>
    </figure>
  </section>`;
}

function autoDecision(ctx) {
  const {d,t,e}=ctx;
  const [caption,...outcomes] = d.decision.visual;
  return `<section class="guide-section sys-auto-decisions" id="decision" aria-labelledby="sys-auto-decision">
    ${heading('sys-auto-decision',d.decision.title,d.decision.lead,e)}
    <div class="sys-auto-branches guide-lens">
      <div class="sys-branch-header"><p class="guide-card-label">${t('Exception console','کنسول استثناها')}</p><h3>${e(caption)}</h3></div>
      ${d.decision.rows.map(([input, next], index) => `<details name="auto-exceptions"${index===0 ? ' open' : ''}>
        <summary><span class="sys-branch-icon" data-level="${index}" aria-hidden="true">${['✓','↻','!'][index]}</span><span><small>${e(outcomes[index][0])}</small><strong>${e(input)}</strong></span></summary>
        <div class="sys-branch-result"><p>${e(next)}</p><p><strong>${t('Expected result','نتیجهٔ مورد انتظار')}</strong> ${e(outcomes[index][1])}</p></div>
      </details>`).join('')}
    </div>
  </section>`;
}

export function automation(ctx) {
  const {d, lang, t, e, toc, related, cta} = ctx;
  const steps = new Intl.NumberFormat(lang,{minimumIntegerDigits:2});
  const contents = [
    ['aoutive-workflow',t('Parts of a workflow','بخش‌های گردش‌کار')],
    ['aoutive-reliability',t('Make workflows reliable','گردش‌کار قابل‌اتکا')],
    ['aoutive-use-cases',t('See where it helps','کاربردها')],
    ['aoutive-demo',t('Try a workflow','اجرای نمونه')],
    ['example',t('Inspect a run','بررسی یک اجرا')],
    ['essentials',t('Set the rules','تعریف قواعد')],
    ['decision',t('Handle exceptions','رسیدگی به استثناها')],
    ['choose',t('Choose what to automate','انتخاب مرحلهٔ خودکار')],
    ['prepare',t('Prepare your workflow','آمادگی برای اتوماسیون')],
  ];

  return `<div class="sys-auto">
    ${aoutive(ctx)}
    ${autoRunDemo(ctx, steps)}

    <div class="guide-overview sys-auto-overview"><p>${e(d.summary)}</p>${toc(contents)}</div>

    <section class="guide-section sys-auto-log" id="example" aria-labelledby="sys-auto-example">
      ${heading('sys-auto-example',t('Inspect one return from start to finish.','یک مرجوعی را از ثبت تا نتیجه بررسی کنید.'),t('Expand a stage to see what the workflow does and where the team makes the decision.','هر مرحله را باز کنید و ببینید اتوماسیون چه می‌کند و تصمیم در کجا به تیم می‌رسد.'),e)}
      <ol class="sys-auto-events">
        ${d.workflow.map(([label,title,body,screen,detail], index) => `<li>
          <span class="sys-event-num" aria-hidden="true">${steps.format(index+1)}</span>
          <details class="sys-auto-event">
            <summary><span><small>${e(label)}</small><strong>${e(title)}</strong></span></summary>
            <div class="sys-event-body"><p>${e(body)}</p><dl><div><dt>${e(screen)}</dt><dd>${e(detail)}</dd></div></dl></div>
          </details>
        </li>`).join('')}
      </ol>
    </section>

    <section class="guide-section sys-auto-rules" id="essentials" aria-labelledby="sys-auto-rules">
      ${heading('sys-auto-rules',t('Make each handoff predictable.','هر انتقال را قابل‌پیگیری کنید.'),t('Use these checks for the same request as it moves between systems.','این موارد را برای یک درخواست، در مسیر انتقال بین ابزارها بررسی کنید.'),e)}
      <dl class="sys-auto-rulebook">
        ${d.essentials.map(([label,title,body]) => `<div><dt>${e(label)}</dt><dd><h3>${e(title)}</h3><p>${e(body)}</p></dd></div>`).join('')}
      </dl>
    </section>

    ${autoDecision(ctx)}

    <section id="choose" class="guide-section sys-auto-plans" aria-labelledby="sys-auto-plans">
      ${heading('sys-auto-plans',t('Which handoff should you automate first?','اول کدام مرحله را خودکار کنیم؟'),t('Pick a task that repeats and has a clear owner.','کاری را انتخاب کنید که تکرار می‌شود و مسئول مشخصی دارد.'),e)}
      <div class="sys-auto-plan-grid">${d.types.map(item=>`<div>
        <p class="guide-card-label">${e(item.label)}</p><h3>${e(item.title)}</h3><p>${e(item.body)}</p>${scopeDetails(item,ctx)}
      </div>`).join('')}</div>
    </section>

    ${prepare(ctx,t('Bring one real handoff.','یک فرایند واقعی بیاورید.'))}
    ${related()}
    ${cta()}
  </div>`;
}
