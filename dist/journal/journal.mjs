const main = document.querySelector('.journal-main');
const preference = matchMedia('(prefers-reduced-motion: reduce)');

if (main && 'IntersectionObserver' in window && !preference.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.reveal = 'visible';
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.08});

  for (const element of main.querySelectorAll('[data-reveal]')) {
    if (element.getBoundingClientRect().top >= innerHeight) element.dataset.reveal = 'pending';
    observer.observe(element);
  }
}

const currentPath = window.PortfolioRegional ? '/' + window.PortfolioRegional.path + '/' : location.pathname;
const activeTopic = [...document.querySelectorAll('.journal-topics a')].find(link =>
  link.pathname === location.pathname || link.pathname === currentPath);
activeTopic?.setAttribute('aria-current', 'page');

const actions = document.querySelectorAll('.journal-action.entry-store');
if (actions.length) {
  import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent, mountGlassAction}) => {
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
    for (const action of actions) {
      if (!action.hasAttribute('data-journal-glass-action') || action.querySelector('.entry-starfield')) continue;
      const label = action.textContent.trim();
      action.innerHTML = glassActionContent('', arrow);
      action.lastElementChild.textContent = label;
    }
    return Promise.all([...actions].map(mountGlassAction));
  }).catch(() => {});
}

// The approved home-only visual enhancement keeps the original anchor destinations and labels.
const topicNav = document.querySelector('.journal-page.journal-home .journal-topics');
const topicDetails = {
  all:{cloud:'nova',icon:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 12h8M8 15h5M2 7v13a2 2 0 0 0 2 2h14"/>'},
  'ai-systems':{cloud:'nim',icon:'<rect x="5" y="6" width="14" height="12" rx="4"/><path d="M9 11h.01M15 11h.01M9 15h6M12 2v4M3 10v4m18-4v4"/>'},
  automation:{cloud:'zen',icon:'<rect x="3" y="3" width="6" height="6" rx="1.6"/><rect x="15" y="15" width="6" height="6" rx="1.6"/><path d="M9 6h3a4 4 0 0 1 4 4v5M16 15l-3-3M16 15l3-3"/>'},
  'interface-design':{cloud:'sol',icon:'<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 8h18M9 8v11M12 12h6M12 15h4"/>'}
};
const topicDescriptions = {
  en:['Browse the complete library of notes and practical guides.','Build assistants that support people, decisions and real work.','Connect tools, simplify handoffs and make processes flow.','Design clear experiences that make the next step obvious.'],
  fa:['همه یادداشت‌ها و راهنماهای کاربردی را مرور کنید.','دستیارهایی بسازید که در کار واقعی و تصمیم‌گیری به افراد کمک کنند.','ابزارها را به هم متصل کنید و جریان کار را ساده‌تر کنید.','تجربه‌های روشنی طراحی کنید که قدم بعدی را مشخص کنند.'],
  ar:['تصفّح جميع الملاحظات والأدلة العملية.','طوّر مساعدين يدعمون الأشخاص والقرارات والعمل الفعلي.','اربط الأدوات وبسّط عمليات التسليم وحسّن سير العمل.','صمّم تجارب واضحة تجعل الخطوة التالية بديهية.'],
  de:['Alle Notizen und Praxisleitfäden entdecken.','Assistenten entwickeln, die Menschen, Entscheidungen und echte Arbeit unterstützen.','Tools verbinden, Übergaben vereinfachen und Abläufe verbessern.','Klare Erlebnisse gestalten, die den nächsten Schritt verständlich machen.'],
  es:['Explora todas las notas y guías prácticas.','Crea asistentes que apoyen a las personas, las decisiones y el trabajo real.','Conecta herramientas, simplifica traspasos y agiliza procesos.','Diseña experiencias claras que hagan evidente el siguiente paso.'],
  'zh-cn':['浏览全部笔记和实用指南。','构建支持人员、决策和实际工作的助手。','连接工具，简化交接，让流程更加顺畅。','设计清晰的体验，让下一步一目了然。'],
  'zh-tw':['瀏覽全部筆記和實用指南。','打造支援人員、決策與實際工作的助理。','連接工具、簡化交接，讓流程更加順暢。','設計清晰的體驗，讓下一步一目了然。']
};
if (topicNav && !topicNav.classList.contains('ys-topic-cards')) {
  const locale = (main?.lang || document.documentElement.lang || 'en').toLowerCase();
  const descriptions = topicDescriptions[locale] || topicDescriptions[locale.split('-')[0]] || topicDescriptions.en;
  const keys = Object.keys(topicDetails);
  const links = [...topicNav.querySelectorAll(':scope > a')];
  // Preserve the plain fallback if a future CMS configuration changes the section.
  if (links.length === keys.length && links.every(link => Object.hasOwn(topicDetails, link.dataset.cmsCategory || 'all'))) {
    for (const link of links) {
      const key = link.dataset.cmsCategory || 'all', detail = topicDetails[key];
      const label = link.textContent.trim();
      link.className = 'ys-topic';
      link.dataset.topic = key;
      link.innerHTML = `<span class="ys-topic-visual" aria-hidden="true"><span class="ys-topic-art"><img src="/design-system/cloud-companions/assets/${detail.cloud}.webp" alt="" width="116" height="88" loading="lazy" decoding="async"><span class="ys-topic-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${detail.icon}</svg></span></span></span><span class="ys-topic-copy"><span class="ys-topic-head"><span class="ys-topic-title"></span><span class="ys-topic-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15 15 5M5 5h10v10"/></svg></span></span><span class="ys-topic-info"></span></span>`;
      const title = link.querySelector('.ys-topic-title'), copy = link.querySelector('.ys-topic-info');
      title.textContent = label; copy.textContent = descriptions[keys.indexOf(key)];
      title.id = 'journal-topic-' + key + '-title'; copy.id = 'journal-topic-' + key + '-description';
      link.setAttribute('aria-labelledby', title.id); link.setAttribute('aria-describedby', copy.id);
    }
    topicNav.classList.add('ys-topic-cards');
    // Entrance runs once on viewport entry; cards always remain available without JS, and never hide in advance.
    if ('IntersectionObserver' in window && !preference.matches && typeof Element.prototype.animate === 'function') {
      const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (!preference.matches && !target.matches(':focus-within')) {
            const index = links.indexOf(target);
            target.animate([{opacity:.45, transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
              {duration:460, delay:Math.min(index,3)*65, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'});
          }
        }
      }, {threshold:.18});
      for (const link of links) observer.observe(link);
    }
  }
}

// A persistent reading outline for desktop articles, independent of authored component blocks.
function mountStickyArticleOutline(){
 const host=document.querySelector('.journal-post .journal-prose');if(!host||host.querySelector('.ys-sticky-article-toc'))return;
 const headings=[...host.querySelectorAll('h2,h3')].filter(el=>!el.closest('nav,details')&&(!el.closest('.ys-article-block')||el.closest('.ys-block-text')||el===el.closest('.ys-article-block').querySelector('h2,h3'))&&el.textContent.trim());
 const items=headings.length?headings:[host];
 const title={fa:'در این مقاله',ar:'في هذا المقال',de:'In diesem Artikel',es:'En este artículo',zh:'本文目录'}[document.documentElement.lang.split('-')[0]]||'In this article';
 const aside=document.createElement('aside');aside.className='ys-sticky-article-toc';const nav=document.createElement('nav');nav.setAttribute('aria-label',title);
 const label=document.createElement('strong');label.textContent=title;nav.append(label);const list=document.createElement('ol');const links=[];
 items.forEach((el,index)=>{if(!el.id){let id='ys-reading-section-'+(index+1);while(document.getElementById(id))id+='-x';el.id=id;}const li=document.createElement('li');const a=document.createElement('a');a.textContent=headings.length?el.textContent.trim():title;a.href='#'+encodeURIComponent(el.id);if(el.tagName==='H3')li.className='ys-toc-subheading';li.append(a);list.append(li);links.push(a);});
 nav.append(list);aside.append(nav);host.prepend(aside);host.classList.add('has-ys-sticky-outline');
 let pending=false;function setActive(){pending=false;let index=0;items.forEach((item,i)=>{if(item.getBoundingClientRect().top<=150)index=i;});links.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}
 function onScroll(){if(!pending){pending=true;requestAnimationFrame(setActive);}}setActive();window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('pagehide',()=>window.removeEventListener('scroll',onScroll),{once:true});
}
mountStickyArticleOutline();
