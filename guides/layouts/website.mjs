import {websiteMarquee} from './website-marquee.mjs';
import {websiteTools} from './website-tools.mjs';

export function website(ctx) {
  const {d, lang, t, e, serviceUrl, requestUrl, action, image, byline, related, relatedProducts, faq} = ctx;
  const contents = [...d.contents];
  contents.splice(contents.length - 1, 0, ['decision',t('Launch checklist','چک‌لیست انتشار')]);
  contents.splice(contents.findIndex(([id]) => id === 'example'), 0, ['tools',t('Tools & Stacks','ابزارها و استک‌ها')]);
  contents.push(['related-products',t('Related products','محصولات مرتبط')]);
  const hero = t(['Business websites','built for 2027.'], ['وب‌سایت کسب‌وکار','در سال ۲۰۲۷.']);
  const pair = ([title, description]) => `<li><h3>${e(title)}</h3><p>${e(description)}</p></li>`;
  const storySessions = [
    {source:t('Website','وب‌سایت'), path:'/services/websites', lead:t('Custom design, development and launch support.','طراحی اختصاصی، توسعه و همراهی تا انتشار.')},
    {source:t('Website','وب‌سایت'), path:'/enquiry', fields:[[t('Email','ایمیل'),'hello@example.com'],[t('Project brief','شرح پروژه'),t('A clearer website for our services','یک سایت واضح‌تر برای معرفی خدمات‌مان')]]},
    {source:t('Client workspace','فضای کاری تیم'), path:'ENQ-024', fields:[[t('Status','وضعیت'),t('Received','دریافت شد')],[t('Owner','مسئول'),t('Web project team','تیم پروژهٔ وب')]]},
    {source:t('Client workspace','فضای کاری تیم'), path:'ENQ-024', fields:[[t('Next action','قدم بعد'),t('Confirm the launch scope','تأیید محدودهٔ انتشار')],[t('Review','بازبینی'),t('Pending team review','منتظر بازبینی تیم')]]},
  ];
  const renderStoryFrame = (i) => {
    const [, , , title, detail] = d.workflow[i];
    const session = storySessions[i];
    return `
      <div class="guide-story-window" data-guide-story-frame="${i}">
        <div class="guide-story-bar"><strong>${e(session.source)}</strong><small class="guide-lens" dir="ltr">${e(session.path)}</small></div>
        <div class="guide-story-screen">
          ${i === 0 ? image('web-platform','','class="guide-story-cover"') : ''}
          <div class="guide-story-content">
            <strong>${e(title)}</strong>
            ${session.lead ? `<p>${e(session.lead)}</p>` : `<dl>${session.fields.map(([label,value])=>`<div class="guide-lens"><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>`}
            <span class="guide-lens">${e(detail)}</span>
          </div>
        </div>
      </div>`;
  };
  const previews = [
    `<div class="guide-mini-phone"><small>${e(d.artMobile)}</small><strong>${e(d.mobilePreview[0])}</strong><span>${e(d.mobilePreview[2])}</span></div>`,
    `<dl class="guide-metric-list" dir="ltr">${d.metrics.map(([key, value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`,
    `<div class="guide-search-preview"><small dir="ltr">${e(d.searchSample[0])}</small><strong>${e(d.searchSample[1])}</strong><span>${e(d.searchSample[2])}</span></div>`,
    `<div class="guide-form-preview"><span>${e(d.accessSample[0])}</span><span class="guide-focus-demo">${e(d.accessSample[1])}</span><strong>${e(d.accessSample[2])}</strong></div>`,
  ];
  const decision = d.decision;
  const [visualTitle, ...visualRows] = decision.visual;
  const count = new Intl.NumberFormat(lang);
  const readyText = decision.readiness?.[0]
    .replace('{count}',count.format(0))
    .replace('{total}',count.format(visualRows.length));
  const decisionVisual = `
    <fieldset class="guide-ready-check">
      <legend>${e(visualTitle)}</legend>
      ${visualRows.map(label=>`<label class="guide-lens"><input type="checkbox"><span>${e(label)}</span></label>`).join('')}
    </fieldset>
    <div class="guide-ready-meter" hidden>
      <output data-guide-readiness aria-live="polite" data-ready-some="${e(decision.readiness[0])}" data-ready-all="${e(decision.readiness[1])}">${e(readyText)}</output>
      <progress value="0" max="${visualRows.length}" aria-label="${e(visualTitle)}"></progress>
    </div>`;
  return `
    <header class="guide-hero">
      <h1 id="guide-title">${e(hero[0])}<br><span>${e(hero[1])}</span></h1>
      <p class="guide-lead">${e(d.lead)}</p>
      ${byline()}
      ${websiteMarquee(ctx)}
    </header>

    <div class="guide-overview">
      <p>${e(d.summary)}</p>
      <nav aria-label="${e(d.jump)}">
        <details class="guide-toc guide-lens" open>
          <summary>${e(d.jump)}<span aria-hidden="true">⌄</span></summary>
          <ul>${contents.map(([id,label])=>`<li><a href="#${id}">${e(label)}</a></li>`).join('')}</ul>
        </details>
      </nav>
    </div>

    <section class="guide-section" id="essentials" aria-labelledby="guide-essentials">
      <header><h2 id="guide-essentials">${e(d.essentialsHeading)}</h2><p>${e(d.essentialsLead)}</p></header>
      <div class="guide-bento">
        ${d.essentials.map(([label,title,body],i)=>`
          <div class="guide-bento-card" data-card="${i}">
            <div class="guide-bento-copy"><p class="guide-card-label">${e(label)}</p><h3>${e(title)}</h3><p>${e(body)}</p>${i===1 ? `<a class="guide-reference" href="https://developers.google.com/search/docs/appearance/core-web-vitals">${e(d.reference)}: Core Web Vitals</a>` : ''}</div>
            <div class="guide-bento-visual"${i===1 ? '' : ' aria-hidden="true"'}>${previews[i]}</div>
          </div>`).join('')}
      </div>
    </section>

    <section class="guide-section" id="choose" aria-labelledby="guide-choose">
      <header><h2 id="guide-choose">${e(d.chooseHeading)}</h2><p>${e(d.chooseLead)}</p></header>
      <div data-guide-compare>
        <div class="connect-switch" data-guide-tabs hidden><span class="connect-lens" aria-hidden="true"></span>
          ${d.types.map(type=>`<button type="button" id="type-${type.id}" data-guide-type="${type.id}">${e(type.label)}</button>`).join('')}
        </div>
        ${d.types.map(type=>`
          <section class="guide-type" id="panel-${type.id}" data-guide-panel="${type.id}">
            <div class="guide-type-copy"><p class="guide-card-label">${e(type.label)}</p><h3>${e(type.title)}</h3><p>${e(type.body)}</p>
              <dl><div><dt>${e(type.deliver)}</dt><dd>${e(type.scope)}</dd></div><div><dt>${e(type.later)}</dt><dd>${e(type.next)}</dd></div></dl>
            </div>
            <div class="guide-type-media">${image(type.image,type.alt)}</div>
          </section>`).join('')}
      </div>
    </section>

    ${websiteTools(ctx)}

    <section class="guide-section" id="example" aria-labelledby="guide-example">
      <header><h2 id="guide-example">${e(d.exampleHeading)}</h2><p>${e(d.exampleLead)}</p></header>
      <div class="guide-story" data-guide-story>
        <div class="guide-story-stage" aria-hidden="true">
          <div class="guide-story-deck">
            ${d.workflow.map((_,i)=>`<div class="guide-story-scene" data-guide-scene="${i}"${i ? ' hidden' : ''}>${renderStoryFrame(i)}</div>`).join('')}
          </div>
          <div class="guide-story-status"><span data-guide-story-label>${e(d.workflow[0][0])}</span><small>${t('Customer journey','مسیر مشتری')}</small></div>
          <div class="guide-story-progress"><span data-guide-story-progress></span></div>
        </div>
        <ol class="guide-story-steps">
          ${d.workflow.map(([label,title,body],i)=>`<li id="step-${i+1}" data-guide-step="${i}"><div class="guide-story-step-copy"><p class="guide-card-label">${e(label)}</p><h3>${e(title)}</h3><p>${e(body)}</p></div><div class="guide-story-inline" aria-hidden="true">${renderStoryFrame(i)}</div></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="guide-section guide-decision" id="decision" aria-labelledby="guide-decision">
      <header><h2 id="guide-decision">${e(decision.title)}</h2><p>${e(decision.lead)}</p></header>
      <div class="guide-decision-board">
        <div class="guide-decision-visual">${decisionVisual}</div>
        <dl class="guide-decision-list">${decision.rows.map(([label, explanation])=>`<div><dt>${e(label)}</dt><dd>${e(explanation)}</dd></div>`).join('')}</dl>
      </div>
    </section>

    <section class="guide-section guide-prepare" id="prepare" aria-labelledby="guide-prepare">
      <header><h2 id="guide-prepare">${e(d.prepareHeading)}</h2></header>
      <ul class="guide-checklist">${d.prepare.map(pair).join('')}</ul>
    </section>

    ${faq()}

    ${related()}

    ${relatedProducts()}

    <section class="guide-cta" aria-labelledby="guide-cta-title">
      <div><h2 id="guide-cta-title">${e(d.ctaHeading ?? t('Let’s scope your project.', 'محدودهٔ پروژه را مشخص کنیم.'))}</h2><p>${e(d.ctaLead)}</p></div>
      <div class="guide-cta-actions">${action(d.cta,requestUrl)}<a class="entry-contact entry-contact--standalone guide-back" href="${serviceUrl}">${e(d.secondary)}</a></div>
    </section>
`;
}
