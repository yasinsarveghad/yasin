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
function profileHome(){return hero('YASIN SARVEGHAD / AI SPECIALIST','Intelligent systems.<br><span>Simple experiences.</span>','I design AI workflows, business automations, and websites that bring complex ideas into everyday use.')+`<div class="hero-actions"><button class="contact-button" data-route="contact">Discuss your project <span>↗</span></button><button class="simple-link" data-route="services">Explore my expertise <span>↗</span></button></div>`+focusRibbon()+`<section class="profile-intro"><div><span class="eyebrow">A PRACTICAL APPROACH TO AI</span><h2>From a business problem<br> to a system that makes sense.</h2></div><div><p>I’m Yasin Sarveghad, an AI specialist, automation designer, and website builder. My work connects business thinking with carefully designed digital experiences.</p><p>AI and connected tools can help your team follow through after a customer takes the next step.</p><button class="simple-link" data-route="about">More about me <span>↗</span></button></div></section>`+serviceRows()+processSteps()+contactStrip()}
const profileDirection=()=>window.PortfolioRegional?.dir??(document.documentElement.lang==='fa'?'rtl':'ltr');
function profileAbout(){
  const fa=document.documentElement.lang==='fa';
  const t=(en,per)=>fa?per:en;
  const photos='/kaviyan-concept/tecreate-assets/';
  const title=(label,heading)=>`<header class="ob-section-title"><span class="ob-plus" aria-hidden="true">+</span><p class="ob-kicker">${label}</p><h2>${heading}</h2></header>`;
  const practice=[
    ['01',t('AI systems','سیستم‌های هوش مصنوعی'),t('Applied AI & assistant development','هوش مصنوعی کاربردی و توسعهٔ دستیار'),t('Find a task that benefits from AI, connect the right sources and tools, and decide where the team needs to stay involved.','یک کاربرد مفید برای هوش مصنوعی پیدا می‌کنیم، منابع و ابزارهای مناسب را وصل می‌کنیم و مشخص می‌کنیم تیم کجا باید در تصمیم‌گیری بماند.')],
    ['02',t('Automation','اتوماسیون'),t('Workflows & integrations','گردش‌کارها و یکپارچه‌سازی'),t('Mapping processes and connecting tools through APIs, with clear handoffs and review points.','ترسیم فرایندها و اتصال ابزارها از طریق API، با نقاط مشخص برای تحویل کار و بازبینی.')],
    ['03',t('Web experiences','تجربه‌های وب'),t('Interface design & build','طراحی و ساخت رابط کاربری'),t('Designing responsive websites and interfaces where the information and next action are easy to find.','طراحی وب‌سایت‌ها و رابط‌های واکنش‌گرا که اطلاعات و قدم بعدی در آن‌ها به‌راحتی پیدا می‌شود.')]
  ];
  return `<article class="obsidian-about" dir="${profileDirection()}">
    <section class="ob-hero">
      <img src="${photos}about-gray-blazer.webp" fetchpriority="high" alt="${t('Yasin Sarveghad in a gray blazer','یاسین سروقد با کت خاکستری')}">
      <div class="ob-hero-copy"><p class="ob-kicker">${t('Yasin Sarveghad','یاسین سروقد')}</p>
        <h1>${t('About','دربارهٔ یاسین')}<sup aria-hidden="true">+</sup></h1>
        <p>${t('Designer and developer of digital products and AI systems.','طراح و توسعه‌دهندهٔ محصولات دیجیتال و سیستم‌های هوش مصنوعی.')}</p>
      </div>
    </section>
    <dl class="ob-facts ob-reveal">
      <div><dt>${t('Focus','تمرکز')}</dt><dd>${t('AI & automation','هوش مصنوعی و اتوماسیون')}</dd></div>
      <div><dt>${t('Practice','حوزهٔ کاری')}</dt><dd>${t('Digital product development','توسعهٔ محصول دیجیتال')}</dd></div>
      <div><dt>${t('Approach','روش کار')}</dt><dd>${t('Design around real work','طراحی بر اساس کار واقعی')}</dd></div>
    </dl>
    <section class="ob-split ob-reveal">
      ${title(t('Approach','روش کار'),t('From first click to follow-up','از اولین برخورد تا پیگیری'))}
      <p class="ob-mission">${t('When a customer lands on your site, it should be easy to find the right option and know what to do next. When they send a request, your team should have the information it needs to follow up. Yasin designs and develops that whole journey.','وقتی مشتری وارد سایت‌تان می‌شود، باید راحت بفهمد چه چیزی به دردش می‌خورد و قدم بعدی چیست. وقتی درخواستش را می‌فرستد، تیم‌تان باید بتواند با اطلاعات کافی پیگیری را شروع کند. کار یاسین سروقد طراحی و توسعهٔ همین مسیر است.')}</p>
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
      <div>${title(t('Applied AI','هوش مصنوعی کاربردی'),t('From the customer experience to the system behind it','از تجربهٔ مشتری تا سیستمی که پشت آن کار می‌کند'))}
      <button class="ob-story-action entry-store market-glass-surface" type="button" data-route="work">${t('Explore my work','دیدن نمونه‌کارها')}</button></div>
      <div class="ob-story">
        <p>${t('Yasin helps you choose where AI can make a real difference for your business. An assistant can use your approved information to answer common questions and pass more complex requests to your team with a conversation summary.','ارزش تخصص یاسین در هوش مصنوعی این است که کمک می‌کند کاربرد درستش را برای کسب‌وکارتان پیدا کنید. مثلاً یک دستیار می‌تواند از روی اطلاعات معتبر شما به سؤال‌های پرتکرار جواب بدهد و درخواست‌های پیچیده‌تر را با خلاصهٔ گفت‌وگو به تیم برساند.')}</p>
        <p>${t('Customers get answers sooner. Your team can pick up where the conversation left off and stay in control of decisions that need human judgment.','مشتری جوابش را زودتر می‌گیرد و تیم برای پیگیری، گفت‌وگو را از اول شروع نمی‌کند. تصمیم‌هایی که به بررسی انسانی نیاز دارند هم در اختیار تیم می‌مانند.')}</p>
      </div>
    </section>
    <section class="ob-contact ob-reveal">
      ${title(t('Contact','تماس'),t('Let’s build something useful.','با هم چیزی کاربردی بسازیم.'))}
      <div class="ob-split">
        <p>${t('Tell me what you’re building and what you want to improve. Choose quick contact or tell me more about your project.','بگویید چه می‌سازید و چه چیزی باید بهتر شود. برای یک پیام کوتاه یا مشاورهٔ پروژه، گزینهٔ مناسب را انتخاب کنید.')}</p>
        <div data-connect-card></div>
      </div>
    </section>
  </article>`;
}
async function mountAboutStoryAction(action){
  const {glassActionContent,mountGlassAction}=await import('/concept-02/glass-action.mjs?v=1');
  if(!action.isConnected)return;
  const folder='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>';
  action.innerHTML=glassActionContent(action.textContent,folder);
  return mountGlassAction(action);
}
function profileServices(){return hero('EXPERTISE / WAYS TO WORK TOGETHER','Less manual work.<br><span>More possibility.</span>','Focused support across AI, automation, and web design — shaped around the process you want to improve.')+serviceRows()+processSteps()+`<section class="scope-note"><span class="eyebrow">START WITH THE RIGHT QUESTION</span><h2>What should work better?</h2><p>A repetitive task, disconnected tools, a new website, or an AI idea. A clear starting point helps define the right scope.</p></section>`+contactStrip()}
function profileWork(){
  const fa=document.documentElement.lang==='fa';
  const t=(en,per)=>fa?per:en;
  return `<div class="minimal-work" dir="${profileDirection()}">
    <aside class="minimal-work-profile" aria-labelledby="work-profile-name">
      <div class="minimal-work-identity">
        <img src="/sidefolio/dist/assets/yasin-sarveghad.webp" alt="" width="54" height="54">
        <span class="minimal-work-status">${t('Independent designer & developer','طراح و توسعه‌دهندهٔ مستقل')}</span>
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
function profileContact(){
  const fa=document.documentElement.lang==='fa';
  const t=(en,per)=>fa?per:en;
  const name=t('Yasin Sarveghad','یاسین سروقد');
  return `<section class="hero connect-hero" dir="${profileDirection()}">
    <h1>${t('What would you<br><span>like to improve?</span>','چه چیزی را<br><span>می‌خواهید بهتر کنید؟</span>')}</h1>
    <p>${t('Share what you want to build or where the work gets stuck. One example is enough to get started.','بگویید چه چیزی می‌خواهید بسازید یا کار کجا گیر می‌کند. برای شروع یک مثال کافی است.')}</p>
  </section><section class="contact-layout"><div class="contact-note"><div class="enquiry-profile">
    <img src="${assets}yasin-sarveghad.webp" alt=""><div>${name}<small>${t('Design & development','طراحی و توسعه')}</small></div>
  </div></div><div data-connect-card></div></section>`;
}
