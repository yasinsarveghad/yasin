const assetRoot = '/guides/assets/janeb';

function image(name, width, height, attributes = 'loading="lazy"') {
  return `<img src="${assetRoot}/${name}" width="${width}" height="${height}" alt="" decoding="async" ${attributes}>`;
}

export function motionJaneBHero({d, t, e, fa, byline, jump}) {
  const words = text => text.split(/\s+/u).map(word => `<span class="motion-janeb-word">${(fa ? [word] : Array.from(word)).map(unit => `<span data-janeb-glyph>${e(unit)}</span>`).join('')}</span>`).join(' ');
  const line = (text, i) => `<span class="motion-janeb-title-line" data-janeb-line="${i}" aria-hidden="true">${words(text)}</span>`;
  return `<header class="motion-janeb-hero" data-janeb-hero>
    <div class="motion-janeb-atmosphere" aria-hidden="true">
      <div class="motion-janeb-flower">${image('dandelion.svg', 148, 148, 'data-janeb-rotor')}</div>
      <div class="motion-janeb-flower">${image('dandelion.svg', 148, 148, 'data-janeb-rotor')}</div>
    </div>
    <div class="motion-janeb-heading">
      <h1 id="guide-title" aria-label="${e(d.hero.join(' '))}">${d.hero.map(line).join(' ')}</h1>
      <div class="motion-janeb-play">
        <div class="motion-janeb-toggle-slot">
          <span class="motion-janeb-fan-hint" aria-hidden="true">${t('Turn on the motion','موشن را روشن کنید')}${image('switch-arrow.svg', 120, 90)}</span>
          <button type="button" class="motion-janeb-fan guide-lens" data-janeb-fan role="switch" aria-checked="false" aria-label="${t('Motion preview','پیش‌نمایش موشن')}" hidden><span aria-hidden="true"><i></i><i></i></span></button>
        </div>
        <div class="motion-janeb-clip" aria-hidden="true">
          <video width="432" height="232" poster="${assetRoot}/hero-loop.webp" data-janeb-video data-src="${assetRoot}/hero-loop.mp4" preload="none" muted loop playsinline></video>
        </div>
      </div>
    </div>
    <div class="motion-janeb-author guide-lens">${byline()}</div>
    <p class="motion-janeb-lead">${e(d.lead)}</p>
    ${jump(t('Try the motion playground','موشن را امتحان کنید'),'#lab')}
  </header>`;
}

export function motionJaneBStudies({t, e}) {
  const studies = [
    ['aurora', t('Product reveal','معرفی محصول'), t('Guide the eye to one detail','توجه را به یک جزئیات ببرید'), t('Use a reveal to introduce the part that matters.','بخشی را که اهمیت دارد با یک حرکت کوتاه معرفی کنید.'), 'rules'],
    ['tidepool', t('UI motion','موشن رابط'), t('Show what a switch changes','نشان بدهید سوییچ چه چیزی را تغییر می‌دهد'), t('Keep the control in place while nearby content updates.','کنترل را در جای خودش نگه دارید و محتوای نزدیک آن را به‌روز کنید.'), 'lab'],
    ['nordlight', t('Art direction','هدایت بصری'), t('Keep a sequence visually connected','ارتباط بصری را در یک توالی حفظ کنید'), t('Repeat scale, direction and timing across related scenes.','برای نماهای مرتبط از مقیاس، جهت و زمان‌بندی هماهنگ استفاده کنید.'), 'scope'],
    ['loop', t('Loop design','طراحی لوپ'), t('Make an animation easy to interrupt','قطع و ادامهٔ حرکت را ساده کنید'), t('A repeated effect should stop when attention moves elsewhere.','حرکت تکرارشونده باید با خروج کاربر از آن بخش متوقف شود.'), 'rules'],
    ['prism', t('Selection','انتخاب'), t('Make the active choice unmistakable','انتخاب فعال را واضح کنید'), t('Keep the label and the result in sync on every tap.','برچسب و نتیجه را با هر لمس هماهنگ نگه دارید.'), 'lab'],
    ['fieldnotes', t('Handoff','تحویل'), t('Document the transition states','وضعیت‌های حرکت را مستند کنید'), t('Show where a transition starts, settles and reverses.','نقطهٔ شروع، پایان و برگشت حرکت را مشخص کنید.'), 'prepare'],
  ];
  return `<section class="motion-janeb-section motion-janeb-studies" id="motion-studies" aria-labelledby="motion-studies-title">
    <header class="motion-janeb-section-head">
      <span class="ys-section-tag" data-section-icon="work">${t('Selected studies','نمونه‌های منتخب')}</span>
      <h2 id="motion-studies-title">${t('Motion in practice','موشن در عمل')}</h2>
      <p>${t('These six studies show where motion can guide attention, clarify a choice or help someone follow a change.','این شش نمونه نشان می‌دهند موشن چطور توجه را هدایت می‌کند، انتخاب را روشن می‌کند یا دنبال کردن تغییر را آسان‌تر می‌کند.')}</p>
    </header>
    <div class="motion-janeb-projects">${studies.map(([name, category, title, copy, link]) => `<article>
      <a class="motion-janeb-project" href="#${link}">
        <div class="motion-janeb-project-media">
          <div class="motion-janeb-project-frame">
            ${image(name+'.webp',960,960,'loading="lazy" data-janeb-reveal="project"')}
            <span class="motion-janeb-project-category guide-lens">${e(category)}</span>
            <span class="motion-janeb-project-arrow guide-lens" aria-hidden="true">${t('↗','↖')}</span>
          </div>
        </div>
        <div class="motion-janeb-project-info"><h3>${e(title)}</h3><p>${e(copy)}</p></div>
      </a>
    </article>`).join('')}</div>
  </section>`;
}

export function motionJaneBPrinciples({t, e}) {
  const columns = [
    [
      ['purpose', t('Purpose','هدف'), t('Explain a change','تغییر را روشن کنید'), t('Move what helps the user understand the result.','چیزی را حرکت بدهید که درک نتیجه را برای کاربر ساده می‌کند.')],
      ['collaboration', t('Focus','فوکوس'), t('Keep the point of action','جای اقدام را ثابت نگه دارید'), t('Let the next tap or keystroke start from the same place.','بگذارید لمس یا کلید بعدی از همان نقطه عمل کند.')],
    ],
    [
      ['preview', '', t('Preview early','زود پیش‌نمایش بگیرید'), ''],
      ['first-frame', t('Timing','زمان‌بندی'), t('Show the first response promptly','اولین واکنش را سریع نشان بدهید'), t('Use duration to make the change legible.','زمان حرکت را طوری تنظیم کنید که تغییر خوانا باشد.')],
      ['delivery', '', t('Test interruption','وقفه را تست کنید'), ''],
    ],
    [
      ['scenes', t('Access','دسترسی'), t('Keep the meaning with less motion','معنا را با حرکت کمتر حفظ کنید'), t('Selection, focus and results should remain clear.','انتخاب، فوکوس و نتیجه همچنان باید روشن باشند.')],
      ['handoff', t('Handoff','تحویل'), t('Specify every state','همهٔ وضعیت‌ها را مشخص کنید'), t('Include what happens when it starts, reverses or ends.','رفتار را در شروع، برگشت و پایان تعریف کنید.')],
    ],
  ];
  return `<section class="motion-janeb-section motion-janeb-principles" id="motion-principles" aria-labelledby="motion-principles-title">
    <header class="motion-janeb-section-head">
      <span class="ys-section-tag" data-section-icon="process">${t('Motion decisions','تصمیم‌های موشن')}</span>
      <h2 id="motion-principles-title">${t('Why good motion feels clear','چرا موشن خوب واضح است؟')}</h2>
      <p>${t('Seven choices to make before shipping an interactive component.','هفت انتخاب که پیش از انتشار یک کامپوننت تعاملی باید انجام بدهید.')}</p>
    </header>
    <div class="motion-janeb-bento">${columns.map(column => `<div class="motion-janeb-column" data-janeb-reveal="column">
      ${column.map(([asset, tag, title, detail]) => `<article class="motion-janeb-benefit" data-janeb-benefit="${asset}">
        ${image(asset+'.webp',560,840)}<div class="motion-janeb-benefit-copy">
          ${tag ? `<span>${e(tag)}</span>` : ''}
          <h3>${e(title)}</h3>${detail ? `<p>${e(detail)}</p>` : ''}
        </div>
      </article>`).join('')}
    </div>`).join('')}</div>
  </section>`;
}
