'use strict';
const expertise=[
 ['AI systems','Turn a business need into a clear AI use case, an assistant, or a connected set of intelligent tools.','Use-case discovery · Assistant design · AI workflows'],
 ['Workflow automation','Connect the tools your team uses and design reliable handoffs between repetitive tasks.','Process mapping · API integration · Human review'],
 ['Websites & interfaces','Design and build clear, responsive websites with thoughtful interactions and purposeful automation.','Website design · Responsive interfaces · Connected forms'],
 ['Business systems strategy','Map the way a business works before deciding what to automate, build, or connect.','Business analysis · System architecture · Project planning']
];
function serviceRows(){return `<section class="service-list">${expertise.map((x,i)=>`<article class="service-row"><span>0${i+1}</span><h2>${x[0]}</h2><div><p>${x[1]}</p><small class="service-detail">${x[2]}</small></div><button data-route="contact" aria-label="Discuss ${x[0]}">↗</button></article>`).join('')}</section>`}
function focusRibbon(){return `<div class="focus-ribbon" aria-label="Core specialties"><span>AI systems</span><span>Workflow automation</span><span>Web experiences</span><span>Business architecture</span></div>`}
function processSteps(){return `<section class="profile-section"><div class="section-intro"><span class="eyebrow">HOW I APPROACH THE WORK</span><h2>Clarity before complexity.</h2></div><div class="process-grid">${[['Understand','Start with the people, the process, and the outcome that matters.'],['Design','Shape a focused system with clear boundaries and useful human checkpoints.'],['Build & refine','Connect the parts, test the real journey, and refine the experience.']].map((x,i)=>`<article><span>0${i+1}</span><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join('')}</div></section>`}
function profileHome(){return hero('YASIN SARVEGHAD / AI SPECIALIST','Intelligent systems.<br><span>Simple experiences.</span>','I design AI workflows, business automations, and websites that bring complex ideas into everyday use.')+`<div class="hero-actions"><button class="contact-button" data-route="contact">Discuss your project <span>↗</span></button><button class="simple-link" data-route="services">Explore my expertise <span>↗</span></button></div>`+focusRibbon()+`<section class="profile-intro"><div><span class="eyebrow">A PRACTICAL APPROACH TO AI</span><h2>From a business problem<br> to a system that makes sense.</h2></div><div><p>I’m Yasin Sarveghad, an AI specialist, automation designer, and website builder. My work connects business thinking with carefully designed digital experiences.</p><p>As the founder of YS AI Syndicate, I explore how AI tools and connected systems can support the way a business operates.</p><button class="simple-link" data-route="about">More about me <span>↗</span></button></div></section>`+serviceRows()+processSteps()+contactStrip()}
function profileAbout(){
  const fa=document.documentElement.lang==='fa';
  const t=(en,per)=>fa?per:en;
  const photos='/kaviyan-concept/tecreate-assets/';
  const title=(label,heading)=>`<header class="ob-section-title"><span class="ob-plus" aria-hidden="true">+</span><p class="ob-kicker">${label}</p><h2>${heading}</h2></header>`;
  const practice=[
    ['01','YS AI Syndicate',t('Founder & systems design','بنیان‌گذار و طراح سیستم'),t('Developing an initiative around AI-powered business infrastructure, with a focus on system architecture and project planning.','توسعهٔ یک ابتکار برای زیرساخت کسب‌وکار مبتنی بر هوش مصنوعی، با تمرکز بر معماری سیستم و برنامه‌ریزی پروژه.')],
    ['02',t('Automation','اتوماسیون'),t('Workflows & integrations','گردش‌کارها و یکپارچه‌سازی'),t('Mapping processes and connecting tools through APIs, with clear handoffs and review points.','ترسیم فرایندها و اتصال ابزارها از طریق API، با نقاط مشخص برای تحویل کار و بازبینی.')],
    ['03',t('Web experiences','تجربه‌های وب'),t('Interface design & build','طراحی و ساخت رابط کاربری'),t('Designing responsive websites and interfaces where the information and next action are easy to find.','طراحی وب‌سایت‌ها و رابط‌های واکنش‌گرا که اطلاعات و قدم بعدی در آن‌ها به‌راحتی پیدا می‌شود.')]
  ];
  return `<article class="obsidian-about" dir="${fa?'rtl':'ltr'}">
    <section class="ob-hero">
      <img src="${photos}about-gray-blazer.webp" fetchpriority="high" alt="${t('Yasin Sarveghad in a gray blazer','یاسین سروقد با کت خاکستری')}">
      <div class="ob-hero-copy"><p class="ob-kicker">${t('Yasin Sarveghad','یاسین سروقد')}</p>
        <h1>${t('About','درباره من')}<sup aria-hidden="true">+</sup></h1>
        <p>${t('AI systems, automation and interface design.','سیستم‌های هوش مصنوعی، اتوماسیون و طراحی رابط کاربری.')}</p>
      </div>
    </section>
    <dl class="ob-facts ob-reveal">
      <div><dt>${t('Focus','تمرکز')}</dt><dd>${t('AI & automation','هوش مصنوعی و اتوماسیون')}</dd></div>
      <div><dt>${t('Initiative','ابتکار')}</dt><dd dir="ltr">YS AI Syndicate</dd></div>
      <div><dt>${t('Approach','روش کار')}</dt><dd>${t('Learn by building','یادگیری با ساختن')}</dd></div>
    </dl>
    <section class="ob-split ob-reveal">
      ${title(t('What drives me','انگیزهٔ من'),t('The mission','مأموریت'))}
      <p class="ob-mission">${t('I start with how a business actually works. Then I design the tools, workflows and interfaces that help people spend less time on repetitive steps and make better decisions about what comes next.','از نحوهٔ واقعی کار یک کسب‌وکار شروع می‌کنم. بعد ابزارها، گردش‌کارها و رابط‌هایی می‌سازم که وقت کمتری برای کارهای تکراری بگیرند و تصمیم‌گیری دربارهٔ قدم بعدی را آسان‌تر کنند.')}</p>
    </section>
    <div class="ob-gallery ob-reveal" aria-label="${t('Portrait gallery','گالری پرتره')}">
      <figure><img src="${photos}about-navy-profile.webp" width="706" height="941" loading="lazy" decoding="async" alt="${t('Side portrait of Yasin in a navy blazer','پرترهٔ نیم‌رخ یاسین با کت سرمه‌ای')}"></figure>
      <figure><img src="${photos}about-brown-hoodie.webp" width="850" height="1510" loading="lazy" decoding="async" alt="${t('Yasin seated in a brown hoodie and cap','یاسین نشسته با هودی قهوه‌ای و کلاه')}"></figure>
      <figure><img src="${photos}about-mint-profile.webp" width="850" height="1275" loading="lazy" decoding="async" alt="${t('Side portrait of Yasin in a mint shirt','پرترهٔ نیم‌رخ یاسین با پیراهن سبز روشن')}"></figure>
    </div>
    <section class="ob-split ob-reveal">
      ${title(t('Experience','تجربه'),t('Practice','حوزه‌های کاری'))}
      <div class="ob-practice">${practice.map(([number,name,role,desc])=>`<article class="ob-reveal"><span>${number}</span><div><p class="ob-kicker">${name}</p><h3>${role}</h3><p>${desc}</p></div></article>`).join('')}</div>
    </section>
    <section class="ob-split ob-reveal">
      <div>${title(t('Story behind','داستان من'),t('A little more about me','کمی بیشتر درباره من'))}
      <button class="ob-action" data-route="work">${t('View selected work','مشاهده نمونه‌کارها')} <span aria-hidden="true">↗</span></button></div>
      <div class="ob-story">
        <p>${t('I’m Yasin Sarveghad, an AI specialist, automation designer and website builder. At YS AI Syndicate, I explore how AI and connected tools can support day-to-day business operations.','من یاسین سروقد هستم، متخصص هوش مصنوعی، طراح اتوماسیون و سازندهٔ وب‌سایت. در YS AI Syndicate بررسی می‌کنم که هوش مصنوعی و ابزارهای متصل چطور می‌توانند به کار روزمرهٔ کسب‌وکارها کمک کنند.')}</p>
        <p>${t('I’ve learned by building, testing and refining ideas. Working through the details of APIs and eCommerce workflows taught me to understand each handoff before deciding what to automate.','با ساختن، آزمودن و اصلاح ایده‌ها یاد گرفته‌ام. کار با APIها و گردش‌کارهای فروش آنلاین به من یاد داد قبل از تصمیم‌گیری دربارهٔ اتوماسیون، بفهمم هر مرحله چطور به مرحلهٔ بعد وصل می‌شود.')}</p>
        <p>${t('Beyond building products, I’m interested in education and practical uses of technology. I enjoy helping early-stage innovators turn an idea into something they can test.','در کنار ساخت محصول، به آموزش و کاربردهای عملی فناوری علاقه دارم. دوست دارم به افرادی که تازه شروع کرده‌اند کمک کنم ایده‌شان را به چیزی قابل‌آزمایش تبدیل کنند.')}</p>
      </div>
    </section>
    <section class="ob-contact ob-reveal">
      ${title(t('Contact','تماس'),t('Let’s build something useful.','با هم چیزی کاربردی بسازیم.'))}
      <div class="ob-split">
        <p>${t('Tell me what you’re building and what you want to improve. You can review and download a draft before sharing it.','بگویید چه می‌سازید و چه چیزی باید بهتر شود. می‌توانید پیش‌نویس درخواست را قبل از اشتراک‌گذاری بررسی و دانلود کنید.')}</p>
        <form class="contact-form ob-form">
          <label>${t('Name','نام')}<input name="name" autocomplete="name" required maxlength="100"></label>
          <label>${t('Email','ایمیل')}<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
          <label>${t('Message','پیام')}<textarea name="message" required maxlength="5000" rows="5"></textarea></label>
          <button class="ob-action" type="submit">${t('Review project brief','بررسی پیش‌نویس پروژه')} <span aria-hidden="true">↗</span></button>
          <small>${t('The draft stays in your browser. Nothing is sent.','پیش‌نویس در مرورگر شما می‌ماند و چیزی ارسال نمی‌شود.')}</small>
          <section id="brief-preview" class="brief-preview" hidden aria-live="polite" tabindex="-1"><h3>${t('Your project brief','پیش‌نویس پروژه')}</h3><pre></pre><button type="button" class="ob-action" data-download-brief>${t('Download brief','دانلود پیش‌نویس')} ↓</button></section>
        </form>
      </div>
    </section>
  </article>`;
}
function profileServices(){return hero('EXPERTISE / WAYS TO WORK TOGETHER','Less manual work.<br><span>More possibility.</span>','Focused support across AI, automation, and web design — shaped around the process you want to improve.')+serviceRows()+processSteps()+`<section class="scope-note"><span class="eyebrow">START WITH THE RIGHT QUESTION</span><h2>What should work better?</h2><p>A repetitive task, disconnected tools, a new website, or an AI idea. A clear starting point helps define the right scope.</p></section>`+contactStrip()}
function profileWork(){
  const fa=document.documentElement.lang==='fa';
  const t=(en,per)=>fa?per:en;
  return `<div class="minimal-work" dir="${t('ltr','rtl')}">
    <aside class="minimal-work-profile" aria-labelledby="work-profile-name">
      <div class="minimal-work-identity">
        <img src="/sidefolio/dist/assets/yasin-sarveghad.webp" alt="" width="54" height="54">
        <span class="minimal-work-status">${t('Independent designer','طراح مستقل')}</span>
      </div>
      <h1 id="work-profile-name">${t('Yasin Sarveghad','یاسین سروقد')}</h1>
      <p>${t('AI systems, automation and interface design.','سیستم‌های هوش مصنوعی، اتوماسیون و طراحی رابط کاربری.')}</p>
      <div class="minimal-work-focus">
        <span>${t('CURRENT FOCUS','تمرکز فعلی')}</span>
        <strong>${t('AI systems and connected workflows','سیستم‌های هوش مصنوعی و گردش‌کارهای متصل')}</strong>
      </div>
    </aside>
    <div class="minimal-work-main">
      ${WorkFolders.render()}
      <section class="minimal-work-contact" aria-labelledby="work-contact-title">
        <h2 id="work-contact-title">${t('Got a project that should work more simply?','پروژه‌ای داری که باید ساده‌تر کار کند؟')}</h2>
        <div>
          <a class="entry-store market-glass-surface" href="#/services">${t('Start a service','یک سرویس را شروع کنید')}</a>
          <a class="entry-contact" href="#/contact">${t('Get a free consultation','دریافت مشاوره رایگان')}</a>
        </div>
      </section>
    </div>
  </div>`;
}
function profileNotes(){return hero('PERSPECTIVES / AI & SYSTEMS','Think clearly.<br><span>Build deliberately.</span>','The principles behind my approach to AI, automation, and digital experiences.')+`<section class="journal-list">${[['AI FOR BUSINESS','Start with the process.','A useful AI system begins with a defined need: what should improve, who will use it, and where human judgment belongs.'],['AUTOMATION DESIGN','Connect with intention.','Mapping inputs, handoffs, and exceptions helps turn a collection of tools into a coherent workflow.'],['WEB EXPERIENCES','Make the next step clear.','A website should help people understand the offer and take a useful next step. Design and automation should support that journey.']].map(x=>`<article class="journal-row"><span>${x[0]}</span><div><h2>${x[1]}</h2><p>${x[2]}</p></div></article>`).join('')}</section>`+contactStrip()}
function profileContact(){return `<section class="hero connect-hero"><h1>What would you<br><span>like to improve?</span></h1><p>Tell me what you’d like to build or improve.</p></section><section class="contact-layout"><div class="contact-note"><div class="enquiry-profile"><img src="${assets}yasin-sarveghad.webp" alt="Yasin Sarveghad"><div>Yasin Sarveghad<small>AI specialist & automation designer</small></div></div></div><div data-connect-card></div></section>`}
