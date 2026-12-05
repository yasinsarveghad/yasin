const english = {
  eyebrow: 'AI chat demo',
  title: 'Show the conversation before sign-up.',
  studio: 'Studio assistant',
  disclaimer: 'Scripted example. This component does not call an AI service.',
  scenarios: [
    [
      'Help me write a launch message for our new collection.',
      'A collection made for the everyday.\n\nThoughtful materials. Useful details. A little more room for living.\n\n• Designed around real routines\n• Built with carefully chosen materials\n• Ready for the spaces you call home',
    ],
    ['Make it more concise.','Made for the way you live.\nThoughtful objects. Everyday purpose.'],
  ],
  recipes: [
    ['Add context','Write for a small design studio launching its first collection.'],
    ['Set the tone','Keep it calm, specific and human.'],
    ['Define the format','Use a headline and three short benefit bullets.'],
  ],
  basePrompt: 'Write a launch message.',
  basicAnswer: 'Discover our new collection. Beautiful products for your home.',
  detailedAnswer: 'Objects for the way you live.\n• Carefully chosen materials\n• Useful details, every day\n• Made to feel at home',
};

const persian = {
  eyebrow: 'دموی گفت‌وگو با هوش مصنوعی',
  title: 'پیش از ثبت‌نام، گفت‌وگو را ببینید.',
  studio: 'دستیار استودیو',
  disclaimer: 'این نمونه از پیش نوشته شده و به سرویس هوش مصنوعی وصل نیست.',
  scenarios: [
    [
      'کمکم کن برای معرفی مجموعهٔ جدیدمان یک پیام بنویسم.',
      'مجموعه‌ای برای زندگی روزمره.\n\nمواد اولیهٔ سنجیده، جزئیات کاربردی و کمی فضای بیشتر برای زندگی.\n\n• طراحی‌شده برای عادت‌های واقعی\n• ساخته‌شده با موادی که با دقت انتخاب شده‌اند\n• آماده برای فضایی که خانه می‌نامید',
    ],
    ['کوتاه‌ترش کن.','متناسب با شیوهٔ زندگی شما.\nمحصولاتی خوش‌ساخت برای استفادهٔ روزمره.'],
  ],
  recipes: [
    ['افزودن زمینه','برای یک استودیوی کوچک طراحی بنویس که اولین مجموعه‌اش را معرفی می‌کند.'],
    ['تعیین لحن','لحن آرام، مشخص و انسانی باشد.'],
    ['تعیین قالب','یک تیتر و سه نکتهٔ کوتاه دربارهٔ مزایا بنویس.'],
  ],
  basePrompt: 'یک پیام برای معرفی محصول بنویس.',
  basicAnswer: 'مجموعهٔ جدید ما را ببینید. محصولاتی زیبا برای خانهٔ شما.',
  detailedAnswer: 'اشیایی متناسب با شیوهٔ زندگی شما.\n• مواد اولیهٔ سنجیده\n• جزئیات کاربردی برای هر روز\n• با حس آشنای خانه',
};

function avatar() {
  return '<img class="promptdiff-avatar" src="/guides/assets/ai-crew/kai.webp" width="320" height="310" decoding="async" alt="">';
}

function icon(path) {
  return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${path}" fill="currentColor"/></svg>`;
}

export function promptDiff({t,e,lang}) {
  const copy = t(english,persian);
  const [[question,answer]] = copy.scenarios;
  const number = new Intl.NumberFormat(lang);
  const footer = [
    ['Replay response','پخش دوبارهٔ پاسخ'],['Pause','مکث'],['Continue','ادامه'],
    ['Next example','نمونهٔ بعد'],['Thinking','در حال آماده‌کردن پاسخ'],
  ].map(pair=>t(...pair));
  return `<section class="promptdiff" data-promptdiff aria-labelledby="promptdiff-title">
    <div class="promptdiff-heading">
      <div><span class="ys-section-tag" data-section-icon="message">${e(copy.eyebrow)}</span><h2 id="promptdiff-title">${e(copy.title)}</h2></div>
      <div class="connect-switch promptdiff-switch" data-pd-switch role="tablist" aria-label="${t('Demo mode','حالت دمو')}" hidden>
        <span class="connect-lens" aria-hidden="true"></span>
        <button type="button" role="tab" id="pd-tab-chat" aria-controls="pd-chat" aria-selected="true" data-pd-mode="chat">${t('Chat','گفت‌وگو')}</button>
        <button type="button" role="tab" id="pd-tab-builder" aria-controls="pd-builder" aria-selected="false" tabindex="-1" data-pd-mode="builder">${t('Builder','ساخت پرامپت')}</button>
      </div>
    </div>
    <div class="promptdiff-panels" data-pd-viewport>
    <div data-pd-panel="chat" id="pd-chat" class="promptdiff-panel">
      <div class="promptdiff-well promptdiff-chat" data-pd-thread>
        <div class="promptdiff-thread-size" aria-hidden="true"><p class="promptdiff-bubble promptdiff-question">${e(question)}</p><div class="promptdiff-bubble promptdiff-assistant"><div class="promptdiff-who"><span class="promptdiff-avatar"></span>${e(copy.studio)}</div><p>${e(answer)}</p></div></div>
        <div class="promptdiff-thread-flow">
          <p class="promptdiff-bubble promptdiff-question" data-pd-question>${e(question)}</p>
          <div class="promptdiff-bubble promptdiff-assistant" data-pd-reply>
            <div class="promptdiff-who">${avatar()}${e(copy.studio)}</div>
            <span class="promptdiff-thinking" data-pd-thinking role="img" aria-label="${e(footer[4])}" hidden><i></i><i></i><i></i></span>
            <p data-pd-content><span data-pd-answer>${e(answer)}</span><i class="promptdiff-caret" data-pd-caret aria-hidden="true" hidden></i></p>
          </div>
        </div>
      </div>
    </div>
    <div data-pd-panel="builder" id="pd-builder" class="promptdiff-panel promptdiff-builder" hidden>
      <div class="promptdiff-builder-fields">
        <p class="promptdiff-label" id="pd-ingredients-label">${t('Add ingredients to the prompt','جزئیات پرامپت را اضافه کنید')}</p>
        <div class="promptdiff-ingredients" role="group" aria-labelledby="pd-ingredients-label">${copy.recipes.map(([label],i)=>`<button type="button" class="promptdiff-pill guide-lens" aria-pressed="false" data-pd-ingredient="${i}"><i aria-hidden="true">+</i>${e(label)}</button>`).join('')}</div>
        <div class="promptdiff-well promptdiff-prompt" data-pd-prompt><p>${e(copy.basePrompt)}</p>${copy.recipes.map(([,fragment],i)=>`<p data-pd-fragment="${i}" hidden><mark>${e(fragment)}</mark></p>`).join('')}</div>
      </div>
      <div class="promptdiff-variation">
        <div class="promptdiff-who promptdiff-variation-header">${avatar()}<strong>${t('Example response','پاسخ نمونه')}</strong><span class="promptdiff-count guide-lens" data-pd-count><bdi>${number.format(0)} / ${number.format(copy.recipes.length)}</bdi></span></div>
        <p data-pd-variation>${e(copy.basicAnswer)}</p>
      </div>
    </div>
    </div>
    <footer class="promptdiff-footer">
      <small>${e(copy.disclaimer)}</small>
      <div class="promptdiff-controls" data-pd-controls hidden>
        <button type="button" class="promptdiff-icon guide-lens" data-pd-replay aria-label="${e(footer[0])}"><span aria-hidden="true">↺</span></button>
        <button type="button" class="promptdiff-icon guide-lens" data-pd-pause data-pause="${e(footer[1])}" data-continue="${e(footer[2])}" aria-label="${e(footer[1])}" aria-pressed="false"><span class="promptdiff-pause-icon">${icon('M3 2h3v12H3zM10 2h3v12h-3z')}</span><span class="promptdiff-resume-icon">${icon('M4 2v12l10-6z')}</span></button>
        <button type="button" class="promptdiff-next" data-pd-next>${e(footer[3])}<span aria-hidden="true">→</span></button>
      </div>
    </footer>
    <p class="promptdiff-sr" data-pd-live role="status" aria-atomic="true"></p>
    ${copy.scenarios.map(([prompt,response])=>`<template data-pd-example><span>${e(prompt)}</span><p>${e(response)}</p></template>`).join('')}
    <template data-pd-response="basic">${e(copy.basicAnswer)}</template><template data-pd-response="detailed">${e(copy.detailedAnswer)}</template>
  </section>`;
}
