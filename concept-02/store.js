/* Reference-led store. All order actions remain browser-local previews. */
(()=>{'use strict';
const root='/concept-02/',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const standalone = location.pathname.startsWith('/templates');
const storeUrl = id => standalone ? '/templates/' + (id ? id + '/' : '') : '#/store' + (id ? '/' + id : '');
const categoryDescriptions = {
  'E-Commerce': ['Storefront and product layouts', 'چیدمان فروشگاه و صفحهٔ محصول'],
  Service: ['Service and portfolio layouts', 'چیدمان خدمات و نمونه‌کار'],
  SaaS: ['Software and landing page layouts', 'چیدمان نرم‌افزار و صفحهٔ فرود'],
};
const fa=()=>document.documentElement.lang==='fa',t=(en,per)=>fa()?per:en;
const raw=[['aspectly-pro','Aspectly Pro',19,'Framer','E-Commerce'],['shoply-pro','Shoply Pro',19,'Webflow','E-Commerce'],['coachly','Coachly',19,'Framer','Service'],['mindspring','MindSpring',59,'Framer','SaaS'],['eldaro','Eldaro',59,'Figma','Service'],['storlypro-premium','StorlyPro Premium',59,'Framer','E-Commerce'],['avelio-premium','Avelio Premium',19,'Webflow','Service'],['avelio','Avelio',59,'Framer','SaaS'],['yogast','Yogast',59,'Framer','Service'],['coachlypro','CoachlyPro',59,'Figma','Service'],['storlypro','Storlypro',19,'Webflow','E-Commerce'],['marketlypro','MarketlyPro',0,'Framer','SaaS']];
const catalog=raw.map(([id,name,price,platform,category],i)=>({id,name,price,platform,category,type:i===11?'Single page':'Multipage',image:root+'store-assets/'+id+'.png'}));
let host,observer,query='',platform='',category='',type='',faq='General';
const catalogPageSize = 6;
let catalogLimit = catalogPageSize;
let stopSpotlight, loadMoreTimer;
const spotlightPicks = [
  { id: 'shoply-pro', label: ['Featured', 'منتخب'], icon: '<path d="m3 4 8 .1L21 14l-7 7L4 11z"/><circle cx="8" cy="8" r="1"/>' },
  { id: 'aspectly-pro', label: ['For storefronts', 'ویژهٔ فروشگاه'], icon: '<path d="M4 9h16l-2-5H6zM5 9v11h14V9m-10 11v-6h6v6"/>' },
  { id: 'marketlypro', label: ['Recommended', 'پیشنهاد شده'], icon: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><path d="M12 6c0 3-3 6-6 6 3 0 6 3 6 6 0-3 3-6 6-6-3 0-6-3-6-6Z"/>' },
  { id: 'mindspring', label: ['Trend', 'ترند'], icon: '<path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>' },
].map(pick => ({ ...pick, product: catalog.find(product => product.id === pick.id) }));
const spotlightWallpapers = [
  ['light-wide', 'dark-wide'],
  ['violet-wide', 'mint-wide'],
  ['crimson-wide', 'frost-wide'],
  ['neon-wide', 'rose-wide'],
].map(pair => pair.map(name => root + 'store-assets/catalog-banner-' + name + '.webp'));
const price=p=>p.price?'$'+p.price:t('Free','رایگان');
const arrow='<span aria-hidden="true">↗</span>';
const filterIcons = {
  platform: '<rect x="3" y="4" width="13" height="11" rx="2"/><path d="M6 19h7"/><rect x="17" y="8" width="4" height="11" rx="1"/>',
  category: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  type: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m0-10h12"/>',
};
function action(label,attrs='',secondary=false){return `<button class="ys-action ${secondary?'ys-secondary':''}" ${attrs}><span class="ys-action-label"><span>${label}</span><span aria-hidden="true">${label}</span></span>${arrow}</button>`;}
function card(p, i = 0, hidden = false) {
  const href = storeUrl(p.id);
  const categoryLabel = t(p.category, {'E-Commerce':'فروشگاه', Service:'خدمات', SaaS:'نرم‌افزار'}[p.category]);
  const preview = '<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25 25 7M11 7h14v14"/></svg>';
  return `<article class="market-card ys-reveal"${hidden ? ' hidden' : ''} style="--reveal-delay:${i % 4 * 50}ms">
    <a href="${href}" class="market-card-link" aria-label="${esc(t('View ', 'مشاهدهٔ ') + p.name)}">
      <div class="market-photo">
        <img src="${p.image}" alt="" width="800" height="1200" ${i < 4 ? '' : 'loading="lazy"'} decoding="async">
        ${standalone ? '' : `<span class="market-photo-hint" aria-hidden="true">${preview}</span>`}
      </div>
      ${standalone ? `<span class="market-card-category">${esc(categoryLabel)}</span>` : ''}
      <div class="market-card-body">
        <div class="market-card-top"><h2><span class="market-title-motion"><bdi>${p.name}</bdi></span></h2><span class="market-price market-card-glass"><bdi>${price(p)}</bdi></span></div>
        <p>${t(...categoryDescriptions[p.category])}</p>
      </div>
    </a>
    ${standalone ? `<a href="${href}#choose-license" class="market-card-buy" aria-label="${esc((p.price?t('Buy','خرید'):t('View','مشاهده'))+' · '+t('Get started','شروع کار')+' · '+p.name)}"><span class="market-buy-lens" aria-hidden="true"></span><span class="market-buy-default">${p.price?t('Buy','خرید'):t('View','مشاهده')}</span><span class="market-buy-hover">${t('Get started','شروع کار')}</span></a>` : ''}
  </article>`;
}
function icon(name) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[name]}</svg>`;
}
function nativeSelect(label,key,items){return `<label class="market-select"><svg class="filter-symbol" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[key]}</svg><span class="sr-only">${label}</span><select data-market-filter="${key}"><option value="">${label}</option>${items.map(x=>`<option value="${x}">${fa()?({'Free':'رایگان','Service':'خدمات','SaaS':'نرم‌افزار','E-Commerce':'فروشگاه','Multipage':'چندصفحه‌ای','Single page':'تک‌صفحه‌ای'}[x]||x):x}</option>`).join('')}</select><span aria-hidden="true">⌄</span></label>`;}
function select(label, key, items) {
  if (!standalone) return nativeSelect(label, key, items);
  const local = value => fa() ? ({
    Free: 'رایگان', Service: 'خدمات', SaaS: 'نرم‌افزار', 'E-Commerce': 'فروشگاه',
    Multipage: 'چندصفحه‌ای', 'Single page': 'تک‌صفحه‌ای',
  }[value] || value) : value;
  return `<details class="market-filter" data-glass-filter="${key}">
    <summary class="market-filter-trigger market-glass-surface" aria-controls="market-filter-${key}">
      <svg class="filter-symbol" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${filterIcons[key]}</svg>
      <span class="sr-only">${label}: </span><span data-filter-label>${label}</span><span class="market-filter-chevron" aria-hidden="true">⌄</span>
    </summary>
    <div class="market-filter-panel market-glass-surface" id="market-filter-${key}" role="group" aria-label="${label}">
      ${['', ...items].map(value => `<button type="button" data-filter-option="${value}" aria-pressed="false">
        <span>${value ? local(value) : label}</span><span aria-hidden="true">✓</span>
      </button>`).join('')}
    </div>
  </details>`;
}
const search=()=>`<label class="market-search filter-search market-glass-surface"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span class="sr-only">${t('Search templates','جست‌وجوی قالب‌ها')}</span><input type="search" data-market-search placeholder="${t('Try searching SaaS, startup, business…','جست‌وجوی قالب، فروشگاه، کسب‌وکار…')}" value="${esc(query)}" autocomplete="off"></label>`;
function collections() {
  const sets = [
    ['Framer', [4, 2, 5, 8], [5, 7, 6, 0]],
    ['Figma', [8, 3], []],
    ['Webflow', [7, 4, 2, 1], [8, 7, 6, 3]],
  ];
  const tile = index => `<img src="${catalog[index].image}" alt="" width="800" height="1200" loading="lazy" decoding="async">`;
  return `<section class="market-collections" aria-label="${t('Explore collections', 'مجموعه‌ها')}">
    ${sets.map(([name, first, second]) => `<article class="collection-feature ys-reveal">
      <div class="collection-copy">
        <h2>${t(`Explore ${name} Templates`, `قالب‌های ${name} را ببینید`)}</h2>
        <p>${t(`Browse the ${name} collection and find a starting point for your next website.`, `مجموعهٔ ${name} را مرور کنید و برای وب‌سایت بعدی خود قالبی پیدا کنید.`)}</p>
        ${standalone ? `<button type="button" class="entry-store market-glass-surface market-collection-action" data-collection="${name}">${t(`Explore ${name}`,`قالب‌های ${name}`)}</button>`
          : action(t('Explore templates', 'مشاهدهٔ قالب‌ها'), `data-collection="${name}"`)}
      </div>
      <div class="collection-art ${second.length ? '' : 'collection-still'}" aria-hidden="true" dir="ltr">
        ${!standalone || second.length ? [first, second.length ? second : first].map((row, i) => {
          const reel = `<div class="collection-reel reel-${i}">${[...row, ...row].map(tile).join('')}</div>`;
          return standalone ? `<div class="collection-rail">${reel}</div>` : reel;
        }).join('') : first.map(tile).join('')}
      </div>
    </article>`).join('')}
  </section>`;
}
const faqItems=()=>[
[t('What is in this collection?','این مجموعه چیست؟'),t('This is a preview catalog inspired by the Marketly reference. Products, prices and license choices demonstrate the store experience; they are not yet a live offer.','این کاتالوگ نمونه برای نمایش تجربه فروشگاه، با الهام از مرجع Marketly است. محصولات، قیمت‌ها و مجوزها فعلاً نمونه هستند و پیشنهاد فروش فعال نیستند.')],
[t('What is included with a template?','همراه هر قالب چه چیزی دریافت می‌کنم؟'),t('Each product page shows its preview, platform, layouts and sample license options. Final downloadable files will be connected when the store is ready to sell.','در صفحه هر محصول پیش‌نمایش، پلتفرم، چیدمان و مجوزهای نمونه را می‌بینید. فایل قابل دانلود هنگام فعال‌شدن فروشگاه متصل می‌شود.')],
[t('Can I use it for a client project?','برای پروژه مشتری هم می‌توانم استفاده کنم؟'),t('Choose a personal or studio license in the order preview. The final usage terms must be confirmed before a real purchase.','در پیش‌نمایش سفارش، مجوز شخصی یا استودیو را انتخاب کنید. شرایط استفاده نهایی باید قبل از خرید واقعی تأیید شود.')],
[t('Can I customize the design?','می‌توانم طراحی را تغییر بدهم؟'),t('The collection is organized around editable layouts, typography and reusable components. Check the platform on each product before choosing.','این مجموعه بر پایه چیدمان قابل ویرایش، تایپوگرافی و کامپوننت‌های قابل استفاده مجدد است. قبل از انتخاب، پلتفرم هر محصول را بررسی کنید.')],
[t('How does ordering work?','ثبت سفارش چطور انجام می‌شود؟'),t('You can prepare and save an order draft on this browser. Nothing is sent, no payment is taken, and no order is confirmed with Yasin.','فعلاً می‌توانید پیش‌نویس سفارش را در همین مرورگر آماده و ذخیره کنید. اطلاعات ارسال نمی‌شود، پرداختی انجام نمی‌شود و سفارشی برای یاسین ثبت نمی‌شود.')],
[t('Can I ask for help choosing?','برای انتخاب می‌توانم کمک بگیرم؟'),t('Open the companion in the corner for a guided local demo, or use the contact page to prepare a project inquiry.','دستیار گوشه صفحه را برای راهنمای نمونه باز کنید، یا در صفحه تماس متن درخواست پروژه را آماده کنید.')]
];
function faqMarkup(){return `<section class="market-faq ys-reveal"><header><h2>${t('Frequently Asked Questions','پرسش‌های متداول')}</h2><p>${t('A little clarity before you start.','قبل از شروع، کمی شفاف‌تر ببینید.')}</p></header><div><div class="${standalone ? 'market-faq-switch connect-switch' : 'faq-tabs'}" role="tablist" aria-label="${t('Question category','دسته پرسش‌ها')}">${standalone ? '<span class="connect-lens" aria-hidden="true"></span>' : ''}${['General','Framer','Webflow','Figma'].map((x,i)=>`<button type="button" role="tab" id="faq-tab-${i}" aria-controls="market-faq-panel" aria-selected="${faq===x}" tabindex="${faq===x?0:-1}" data-faq-tab="${x}">${x==='General'?t('General','عمومی'):x}</button>`).join('')}</div><div id="market-faq-panel" role="tabpanel" aria-labelledby="faq-tab-${['General','Framer','Webflow','Figma'].indexOf(faq)}">${standalone ? '' : faqRows(faqEntries())}</div></div></section>`;}
function faqEntries(){let items=faqItems();if(faq!=='General')items=[[t(`Why choose ${faq}?`,`چرا ${faq}؟`),t(`${faq} products have their platform clearly listed on the product page. Filter the catalog to see this collection, and check the editable files before ordering.`,`پلتفرم ${faq} در صفحه محصول مشخص شده است. برای دیدن این مجموعه، از فیلتر پلتفرم استفاده کنید و قبل از سفارش فایل قابل ویرایش را بررسی کنید.`)],...items.slice(1,5)];return items;}
function faqRows(items){return items.map(([q,a],i)=>`<details class="market-question" name="market-questions" ${i===0?'open':''}><summary><span class="market-question-number">${i+1}.</span>${q}<b aria-hidden="true">+</b></summary><div><p>${a}</p></div></details>`).join('');}
function spotlightRow({label, icon, product}) {
  return `<span class="market-spotlight-row"><svg viewBox="0 0 24 24">${icon}</svg><span>${t(...label)} · <strong><bdi>${esc(product.name)}</bdi></strong></span></span>`;
}
function spotlightMarkup() {
  const { id, product } = spotlightPicks[0];
  return `<a class="market-spotlight" href="${storeUrl(id)}" aria-label="${esc(t('View product: ', 'مشاهدهٔ محصول: ') + product.name)}">
    <span class="market-spotlight-glass" aria-hidden="true"></span>
    <span class="market-spotlight-window" aria-hidden="true">${spotlightRow(spotlightPicks[0])}</span>
    <span class="market-spotlight-action" aria-hidden="true">${t('View product', 'مشاهدهٔ محصول')}</span>
    <svg class="market-spotlight-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>
  </a>`;
}
function spotlightWallpaper(index) {
  const [light, dark] = spotlightWallpapers[index];
  return `<span ${index === 0 ? 'data-current' : ''} style="--spotlight-light-image:url('${light}');--spotlight-dark-image:url('${dark}')"></span>`;
}
function mountSpotlightOptics(link, options) {
  const glass = link.querySelector('.market-spotlight-glass');
  const hero = link.parentElement;
  const padding = 12;
  const sample = document.createElement('span');
  sample.className = 'market-spotlight-sample';
  sample.style.setProperty('--sample-padding', `${padding}px`);
  const art = hero.querySelector('.market-hero-art').cloneNode(true);
  sample.append(art);
  glass.innerHTML = `<svg class="market-spotlight-optics" aria-hidden="true" width="0" height="0">
    <defs><filter id="market-spotlight-refraction" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage preserveAspectRatio="none" result="capsule-map"/>
      <feDisplacementMap in="SourceGraphic" in2="capsule-map" scale="16" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs>
  </svg>`;
  glass.prepend(sample);
  const map = glass.querySelector('feImage');
  let previousSize;

  function alignSample() {
    sample.style.setProperty('--sample-left', `${padding - link.offsetLeft}px`);
    sample.style.setProperty('--sample-top', `${padding - link.offsetTop}px`);
    sample.style.setProperty('--sample-width', `${hero.clientWidth}px`);
    sample.style.setProperty('--sample-height', `${hero.clientHeight}px`);
    const {offsetWidth: width, offsetHeight: height} = link;
    if (!width || !height || previousSize === `${width}x${height}`) return;
    previousSize = `${width}x${height}`;

    // Encode the capsule's edge normals as horizontal and vertical displacement.
    const canvas = document.createElement('canvas');
    canvas.width = width + padding * 2;
    canvas.height = height + padding * 2;
    const context = canvas.getContext('2d');
    if (!context) return;
    const pixels = context.createImageData(canvas.width, canvas.height);
    const radius = height / 2;
    const bevel = 11;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const localX = x + .5 - padding;
        const dx = localX - Math.max(radius, Math.min(width - radius, localX));
        const dy = y + .5 - padding - radius;
        const length = Math.hypot(dx, dy);
        const depth = radius - length;
        const bevelProgress = Math.max(0, Math.min(1, depth / bevel));
        // Ease the displacement to zero at the inner face so image contours join smoothly.
        const bend = 1 - bevelProgress ** 2 * (3 - 2 * bevelProgress);
        const pixel = (y * canvas.width + x) * 4;
        pixels.data[pixel] = 128 + 88 * bend * dx / (length || 1);
        pixels.data[pixel + 1] = 128 + 88 * bend * dy / (length || 1);
        pixels.data[pixel + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    map.setAttribute('href', canvas.toDataURL());
    glass.dataset.refracting = '';
  }

  const resize = new ResizeObserver(alignSample);
  resize.observe(hero);
  resize.observe(link);
  alignSample();
  options.signal.addEventListener('abort', () => resize.disconnect(), {once: true});
  return art.children;
}

function startSpotlight(link) {
  const viewport = link.querySelector('.market-spotlight-window');
  const wallpapers = link.parentElement.querySelector('.market-hero-art').children;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const options = {signal: events.signal};
  const sampledWallpapers = mountSpotlightOptics(link, options);
  let index = 0;
  let timer;
  let outgoing;
  let animations = [];
  let backgroundFade;
  let sampleFade;
  const ready = new Set();
  const pending = new Set();
  if (!reducedMotion.matches) preloadWallpapers();

  function preloadWallpapers() {
    for (const url of spotlightWallpapers.flat()) {
      if (ready.has(url) || pending.has(url)) continue;
      pending.add(url);
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = url;
      image.decode().then(() => ready.add(url), () => {}).finally(() => pending.delete(url));
    }
  }
  const settle = () => {
    animations.forEach(animation => animation.cancel());
    animations = [];
    outgoing?.remove();
    outgoing = null;
  };
  const restart = () => {
    clearTimeout(timer);
    if (!link.isConnected || link.dataset.hovered || link.hasAttribute('data-pressed') || link === document.activeElement ||
        document.hidden || reducedMotion.matches) return;
    timer = setTimeout(advance, 5200);
  };
  function advance() {
    const next = (index + 1) % spotlightPicks.length;
    const dark = document.documentElement.dataset.theme === 'dark' || document.body.classList.contains('dark');
    if (!ready.has(spotlightWallpapers[next][Number(dark)])) {
      preloadWallpapers();
      timer = setTimeout(advance, 160);
      return;
    }
    settle();
    const previous = wallpapers[index];
    const samplePrevious = sampledWallpapers[index];
    index = next;
    const pick = spotlightPicks[index];
    const incoming = wallpapers[index];
    const sampleIncoming = sampledWallpapers[index];
    incoming.dataset.incoming = sampleIncoming.dataset.incoming = '';
    const timing = {duration: 220, easing: 'cubic-bezier(.22,.68,.32,1)'};
    backgroundFade = incoming.animate([{opacity: 0}, {opacity: 1}], {...timing, fill: 'both'});
    sampleFade = sampleIncoming.animate([{opacity: 0}, {opacity: 1}], {...timing, fill: 'both'});
    backgroundFade.onfinish = () => {
      incoming.dataset.current = sampleIncoming.dataset.current = '';
      delete samplePrevious.dataset.current;
      delete sampleIncoming.dataset.incoming;
      sampleFade.cancel();
      delete previous.dataset.current;
      delete incoming.dataset.incoming;
      backgroundFade.cancel();
      backgroundFade = null;
    };
    outgoing = viewport.firstElementChild;
    viewport.insertAdjacentHTML('beforeend', spotlightRow(pick));
    link.href = storeUrl(pick.id);
    link.setAttribute('aria-label', t('View product: ', 'مشاهدهٔ محصول: ') + pick.product.name);
    const exit = outgoing.animate([{transform:'translateY(0)', opacity:1}, {transform:'translateY(-62%)', opacity:0}], timing);
    const enter = viewport.lastElementChild.animate([{transform:'translateY(62%)', opacity:0}, {transform:'translateY(0)', opacity:1}], timing);
    const startTime = document.timeline.currentTime;
    if (startTime !== null) {
      backgroundFade.startTime = sampleFade.startTime = exit.startTime = enter.startTime = startTime;
    }
    animations = [exit, enter];
    exit.onfinish = () => {
      outgoing?.remove();
      outgoing = null;
      animations = [];
    };
    restart();
  }
  const pause = () => {
    clearTimeout(timer);
  };
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    link.dataset.hovered = 'true';
    pause();
  }, options);
  link.addEventListener('pointerleave', () => {
    delete link.dataset.hovered;
    restart();
  }, options);
  link.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    link.dataset.pressed = '';
    pause();
  }, options);
  const release = () => {
    if (!('pressed' in link.dataset)) return;
    delete link.dataset.pressed;
    restart();
  };
  for (const type of ['pointerup', 'pointercancel', 'blur']) {
    window.addEventListener(type, release, options);
  }
  link.addEventListener('focus', pause, options);
  link.addEventListener('blur', restart, options);
  document.addEventListener('visibilitychange', restart, options);
  reducedMotion.addEventListener('change', () => {
    pause();
    if (reducedMotion.matches) {
      settle();
      backgroundFade?.finish();
    }
    else preloadWallpapers();
    restart();
  }, options);
  restart();
  return () => { pause(); settle(); backgroundFade?.cancel(); sampleFade?.cancel(); events.abort(); };
}
const projectCategories = [
  {
    key: 'website',
    target: 'market-catalog',
    label: ['Website templates', 'قالب‌های وب‌سایت'],
    description: ['Ready-to-customize Framer, Webflow, and Figma layouts for storefronts, service sites, and software launches.', 'قالب‌های آمادهٔ شخصی‌سازی در Framer، Webflow و Figma برای فروشگاه‌ها، سایت‌های خدماتی و معرفی نرم‌افزار.'],
    advice: ['Start with Aspectly Pro for a Framer storefront, Shoply Pro for a Webflow shop, Coachly for a service site, or MindSpring for a software launch.', 'برای فروشگاه Framer از Aspectly Pro، برای فروشگاه Webflow از Shoply Pro، برای سایت خدماتی از Coachly و برای معرفی نرم‌افزار از MindSpring شروع کن.'],
    next: ['Are you building a storefront, a service site, or a software landing page? Which platform do you prefer?', 'فروشگاه می‌سازی، سایت خدماتی یا صفحهٔ معرفی نرم‌افزار؟ پلتفرم دلخواهت چیه؟'],
  },
  {
    key: 'agent',
    target: 'products-ai-agents',
    label: ['AI agents', 'ایجنت‌های هوش مصنوعی'],
    description: ['Assistants that answer from your own knowledge, guide customers, or help your team complete tasks inside tools you already use.', 'دستیارهایی که از اطلاعات خودت جواب می‌دن، مشتری‌ها رو راهنمایی می‌کنن یا به تیم کمک می‌کنن کارها رو در ابزارهای فعلی انجام بده.'],
    advice: ['For repeated questions, start with a knowledge-based assistant. If it needs to change records or contact customers, start with human approval for those actions.', 'برای سؤال‌های تکراری، با دستیاری متصل به منابع دانشت شروع کن. اگر باید رکوردی را تغییر بده یا به مشتری پیام بده، اول تأیید انسانی برای این کارها در نظر بگیر.'],
    next: ['What is the first task the assistant should handle, and where will people use it?', 'اولین کاری که دستیار باید انجام بده چیه و مخاطب کجا ازش استفاده می‌کنه؟'],
  },
  {
    key: 'automation',
    target: 'products-automation',
    label: ['Workflow automation', 'اتوماسیون گردش‌کار'],
    description: ['Connect forms, CRMs, and other tools so repeatable work moves from its trigger to the right outcome, with clear handling for exceptions.', 'فرم‌ها، CRM و ابزارهای دیگه رو به هم وصل کن تا کارهای تکراری از نقطهٔ شروع تا نتیجه پیش برن و موارد استثنا مسیر مشخصی داشته باشن.'],
    advice: ['Begin with fixed rules in a tool such as n8n for repeatable steps. Add AI only where a step genuinely needs to interpret or classify information.', 'برای کارهای قابل‌پیش‌بینی با قواعد ثابت در ابزاری مثل n8n شروع کن. هوش مصنوعی رو برای مرحله‌ای اضافه کن که واقعاً به تفسیر یا دسته‌بندی نیاز داره.'],
    next: ['What starts the process today, which tools does it touch, and what should be ready at the end?', 'چه چیزی فرایند رو شروع می‌کنه، کدوم ابزارها درگیرن و آخرش چه خروجی‌ای باید آماده باشه؟'],
  },
  {
    key: 'platform',
    target: 'products-platforms',
    label: ['Platforms & web apps', 'پلتفرم و وب‌اپلیکیشن'],
    description: ['Design a digital product or build a web app around its core workflow, from a prototype to a working first release.', 'یک محصول دیجیتال طراحی کن یا وب‌اپت رو حول مسیر اصلی کاربر بساز، از نمونهٔ تعاملی تا اولین نسخهٔ قابل‌استفاده.'],
    advice: ['Choose an interactive prototype if you still need to test the workflow. Choose an MVP when the main task is clear and users need to do it with real data.', 'اگه هنوز باید مسیر کاربر رو امتحان کنی، نمونهٔ تعاملی انتخاب کن. اگه کار اصلی مشخصه و کاربران باید با دادهٔ واقعی انجامش بدن، نسخهٔ اولیهٔ قابل‌استفاده انتخاب بهتریه.'],
    next: ['Who is the main user, and what is the one task the first version must support?', 'کاربر اصلی کیه و مهم‌ترین کاری که نسخهٔ اول باید ممکن کنه چیه؟'],
  },
];
const cloudImage = key => `<img src="${root}store-assets/category-cloud-${key}.webp" alt="" width="600" height="440" loading="lazy" decoding="async">`;

function projectPathsMarkup() {
  return `<nav class="market-project-paths" id="project-categories" aria-labelledby="market-paths-title">
    <h2 id="market-paths-title">${t('Product categories','دسته‌بندی محصولات')}</h2>
    <div class="market-project-paths-grid">
      ${projectCategories.map(({key,target,label}) => `<a class="market-project-path" data-product-category="${key}" href="#${target}">
        <span class="market-category-mascot">${cloudImage(key)}</span>
        <span class="market-category-label">${t(...label)}</span>
      </a>`).join('')}
    </div>
  </nav>`;
}

function categoryCardMarkup({key, target, label, description}) {
  const id = key === 'website' ? 'products-website-intro' : target;
  return `<section class="market-category-destination" id="${id}" data-category-card="${key}" aria-labelledby="${id}-title" tabindex="-1" hidden>
      <div>
        <h2 id="${id}-title">${t(...label)}</h2>
        <p>${t(...description)}</p>
        <button type="button" class="entry-store market-glass-surface market-category-kai" data-ask-kai-category="${key}" aria-haspopup="dialog">${t('Ask Kai for advice','مشاوره از کای')}</button>
      </div>
      ${cloudImage(key)}
    </section>`;
}

function mountProjectCategories(store) {
  const nav = store.querySelector('.market-project-paths');
  const links = [...nav.querySelectorAll('[data-product-category]')];
  const panels = [...store.querySelectorAll('.market-category-destination')];
  const events = new AbortController();
  const options = {signal: events.signal};
  let activatedLink;
  let moveFrame;

  function stopMove() { cancelAnimationFrame(moveFrame); }
  function moveTo(destination) {
    stopMove();
    destination.focus({preventScroll:true});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      destination.scrollIntoView({behavior:'instant'});
      return;
    }
    const from = window.scrollY;
    const offset = parseFloat(getComputedStyle(destination).scrollMarginTop) || 0;
    const to = from + destination.getBoundingClientRect().top - offset;
    const started = performance.now();
    function step(now) {
      const progress = Math.min((now - started) / 300, 1);
      window.scrollTo({top:from + (to - from) * (1 - (1 - progress) ** 3), behavior:'instant'});
      if (progress < 1) moveFrame = requestAnimationFrame(step);
    }
    moveFrame = requestAnimationFrame(step);
  }

  function syncSelection() {
    const current = links.find(link => link.hash === location.hash);
    if (activatedLink !== current) activatedLink = undefined;
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
      link.toggleAttribute('data-activated', link === activatedLink);
    }
    for (const panel of panels) panel.hidden = current?.dataset.productCategory !== panel.dataset.categoryCard;
    return current && store.querySelector(current.hash);
  }

  nav.addEventListener('click', event => {
    const link = event.target.closest('[data-product-category]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    activatedLink = link;
    moveTo(syncSelection());
  }, options);
  store.addEventListener('click', event => {
    const button = event.target.closest('[data-ask-kai-category]');
    if (!button) return;
    const {key,label,description,advice,next} = projectCategories.find(item => item.key === button.dataset.askKaiCategory);
    window.YasinCompanion?.openCategory({key,name:t(...label),description:t(...description),advice:t(...advice),next:t(...next)}, button);
  }, options);
  window.addEventListener('wheel', stopMove, {passive:true, ...options});
  window.addEventListener('touchstart', stopMove, {passive:true, ...options});
  window.addEventListener('hashchange', () => {
    stopMove();
    syncSelection()?.scrollIntoView({behavior:'instant'});
  }, options);
  const initial = syncSelection();
  const frame = initial && requestAnimationFrame(() => {
    if (initial.isConnected && location.hash === '#' + initial.id) initial.scrollIntoView({behavior:'instant'});
  });
  return () => {
    events.abort();
    stopMove();
    if (frame) cancelAnimationFrame(frame);
  };
}

function catalogMarkup() {
  return `<div class="ys-market" dir="${fa() ? 'rtl' : 'ltr'}">
    <section class="market-hero" aria-labelledby="market-hero-title">
      <span class="market-hero-art" aria-hidden="true">${spotlightWallpapers.map((_, index) => spotlightWallpaper(index)).join('')}</span>
      <h1 id="market-hero-title">${t('Yasin’s Template Store', 'فروشگاه قالب‌های یاسین')}</h1>
      <p>${t('Explore website templates for your next project in Framer, Webflow, or Figma.', 'قالب وب‌سایت پروژهٔ بعدی‌ات را برای Framer، Webflow یا Figma پیدا کن.')}</p>
      ${spotlightMarkup()}
    </section>
    ${standalone ? projectPathsMarkup() + projectCategories.slice(1).map(categoryCardMarkup).join('') : ''}
    <section class="market-catalog" id="market-catalog"${standalone ? ' tabindex="-1" aria-labelledby="market-catalog-title"' : ''}>
      ${standalone ? categoryCardMarkup(projectCategories[0]) + `<h2 id="market-catalog-title">${t('Website templates','قالب‌های وب‌سایت')}</h2>` : ''}
      <div class="market-filters">
        ${search()}
        ${select(t('Platform', 'پلتفرم'), 'platform', ['Framer', 'Webflow', 'Figma'])}
        ${select(t('Category', 'دسته‌بندی'), 'category', ['Service', 'SaaS', 'E-Commerce', 'Free'])}
        ${select(t('Type', 'نوع'), 'type', ['Multipage', 'Single page'])}
      </div>
      <div class="market-results-bar">
        <span role="status" id="market-count"></span>
        <button type="button" data-market-reset>${t('Reset filters', 'پاک‌کردن فیلترها')}</button>
      </div>
      <div class="market-grid" id="market-grid">
        ${catalog.map((item, index) => card(item, index, true)).join('')}
        <div class="market-empty" hidden>
          <h2>${t('No matching templates', 'قالبی پیدا نشد')}</h2>
          <p>${t('Try a different search or clear the filters.', 'عبارت دیگری را امتحان کنید یا فیلترها را پاک کنید.')}</p>
          ${action(t('Clear filters', 'پاک‌کردن فیلترها'), 'data-market-reset', true)}
        </div>
      </div>
      <div class="market-catalog-action" hidden>${standalone ? `<div class="minimal-work-contact"><button class="entry-contact market-load-more" type="button" data-market-more aria-controls="market-grid"><span>${t('Load more','نمایش قالب‌های بیشتر')}</span></button></div>`
        : action(t('Load more','نمایش قالب‌های بیشتر'),'type="button" data-market-more aria-controls="market-grid"')}</div>
    </section>
    ${collections()}${faqMarkup()}
  </div>`;
}
const detailAssets = ['gallery-1', 'gallery-2', 'gallery-3', 'study-1', 'study-2']
  .map(name => root + 'store-assets/detail-' + name + '.png');

const productContent = {
  'E-Commerce': {
    intro: ['A storefront design for showing what you sell, grouping products into collections, and giving shoppers a clear route from discovery to the product page.', 'طرحی فروشگاهی برای معرفی محصولات، دسته‌بندی آن‌ها در مجموعه‌ها و هدایت بازدیدکننده از مرور فروشگاه تا صفحهٔ محصول.'],
    pages: [['Storefront homepage', 'صفحهٔ اصلی فروشگاه'], ['Collection and catalog', 'مجموعه‌ها و کاتالوگ'], ['Product detail', 'جزئیات محصول']],
    audience: [['Independent brands', 'برندهای مستقل', 'Give products a visual identity across the storefront.', 'برای محصولات در سراسر فروشگاه هویت بصری یکپارچه بسازید.'], ['Digital sellers', 'فروشندگان محصولات دیجیتال', 'Show product details and guide shoppers toward a decision.', 'جزئیات محصول را نشان دهید و انتخاب را آسان‌تر کنید.']],
  },
  Service: {
    intro: ['A service website design for explaining your offer, presenting selected work, and making the next step clear to a potential client.', 'طرح وب‌سایت خدماتی برای توضیح پیشنهاد شما، نمایش نمونه‌کارها و روشن کردن قدم بعدی برای مشتری.'],
    pages: [['Service homepage', 'صفحهٔ اصلی خدمات'], ['Service presentation', 'معرفی خدمات'], ['Work and contact', 'نمونه‌کار و تماس']],
    audience: [['Independent professionals', 'متخصصان مستقل', 'Explain what you do and show examples of your work.', 'تخصص و نمونه‌کارهای خود را معرفی کنید.'], ['Studios and consultancies', 'استودیوها و مشاوران', 'Help prospective clients understand the offer before they get in touch.', 'پیشنهاد خود را پیش از تماس مشتری روشن کنید.']],
  },
  SaaS: {
    intro: ['A software website design for explaining a product, showing how it works, and introducing the next step to new visitors.', 'طرح وب‌سایت نرم‌افزار برای معرفی محصول، نمایش نحوهٔ کار و روشن کردن قدم بعدی برای بازدیدکنندهٔ تازه.'],
    pages: [['Product introduction', 'معرفی محصول'], ['Feature sections', 'بخش‌های امکانات'], ['Calls to action and contact', 'دعوت به اقدام و تماس']],
    audience: [['Early-stage teams', 'تیم‌های نوپا', 'Explain the product and the problem it addresses.', 'محصول و مسئله‌ای را که حل می‌کند توضیح دهید.'], ['Software makers', 'سازندگان نرم‌افزار', 'Give demos and core features a consistent structure.', 'دمو و قابلیت‌های اصلی را در ساختاری یکپارچه نمایش دهید.']],
  },
};

function productFrames(p) {
  return [p.image, ...detailAssets].map((src, i) => ({
    src,
    label: i === 0 ? p.name : t(`Visual study ${i}`, `مطالعهٔ تصویری ${i}`),
  }));
}

function productMarkup(id) {
  const p = catalog.find(item => item.id === id);
  if (!p) return `<section class="market-notfound"><h1>${t('That template is not here.', 'این قالب پیدا نشد.')}</h1><a href="${storeUrl()}">${t('Back to the collection', 'بازگشت به فروشگاه')} ↗</a></section>`;

  if (standalone && window.AspectlyCheckout) {
    return window.AspectlyCheckout.product(p, productFrames(p), productContent[p.category]);
  }

  const content = productContent[p.category];
  const format = p.type === 'Single page' ? t('Single page', 'تک‌صفحه‌ای') : t('Multipage', 'چندصفحه‌ای');
  const features = [
    [t('Visual hierarchy', 'سلسله‌مراتب بصری'), t('Clear emphasis on the content visitors need first.', 'محتوای مهم برای بازدیدکننده اول دیده می‌شود.')],
    [t('Responsive layout', 'چیدمان واکنش‌گرا'), t('A composition planned for desktop, tablet, and phone.', 'چیدمانی برای دسکتاپ، تبلت و موبایل.')],
    [t('Adaptable styling', 'استایل قابل تنظیم'), t('A visual starting point for your own typography, colors, and images.', 'نقطهٔ شروعی برای تایپوگرافی، رنگ و تصاویر برند شما.')],
    [t('Content structure', 'ساختار محتوا'), t(...categoryDescriptions[p.category])],
    [t('Interaction details', 'جزئیات تعامل'), t('Hover states and transitions give visitors feedback as they browse.', 'هاور و گذارها هنگام مرور به کاربر بازخورد می‌دهند.')],
    [t('Clear next steps', 'قدم بعدی روشن'), t('Action areas are easy to find within the layout.', 'محل اقدام بعدی به‌راحتی پیدا می‌شود.')],
  ];
  const pageExamples = [
    ...content.pages,
    ['Navigation and footer', 'ناوبری و فوتر'],
    ['Call-to-action blocks', 'بلوک‌های دعوت به اقدام'],
    ['About and contact sections', 'بخش‌های درباره و تماس'],
    ['Frequently asked questions', 'پرسش‌های متداول'],
    ['Responsive variations', 'چیدمان برای اندازه‌های مختلف'],
  ];
  const audience = [
    ...content.audience,
    ['Design teams', 'تیم‌های طراحی', 'Compare composition and typography before adapting the design.', 'پیش از تطبیق طرح، ترکیب‌بندی و تایپوگرافی را مقایسه کنید.'],
    ['Client projects', 'پروژه‌های مشتری', 'Use the preview to discuss visual direction and page structure.', 'از پیش‌نمایش برای گفت‌وگو دربارهٔ سبک بصری و ساختار صفحه استفاده کنید.'],
  ];
  const info = [
    ['platform', t('Platform', 'پلتفرم'), p.platform],
    ['category', t('Category', 'دسته‌بندی'), t(...categoryDescriptions[p.category])],
    ['type', t('Layout', 'چیدمان'), format],
    ['platform', t('Screen sizes', 'اندازه‌های صفحه'), t('Responsive', 'واکنش‌گرا')],
    ['category', t('Design preview', 'پیش‌نمایش طراحی'), t('Gallery', 'گالری')],
    ['type', t('License options', 'گزینه‌های مجوز'), t('Personal / Studio', 'شخصی / استودیو')],
    ['type', t('Checkout', 'پرداخت'), t('Order preview', 'پیش‌نمایش سفارش')],
  ];
  const frames = productFrames(p);
  const photo = i => `<button class="market-detail-photo${i ? ' ys-reveal' : ''}" type="button" data-gallery="${p.id}" data-frame="${i}"
      aria-haspopup="dialog" aria-label="${esc(t('Enlarge ', 'بزرگ‌نمایی ') + frames[i].label)}">
      <img src="${frames[i].src}" alt="" width="800" height="1200" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">
      <span class="market-detail-photo-icon" aria-hidden="true">↗</span>
    </button>`;
  const offer = (license, label, hint) => `<button class="market-offer" type="button" data-order="${p.id}" data-license="${license}" aria-haspopup="dialog">
    <span class="market-offer-icon" aria-hidden="true">${icon(license === 'studio' ? 'category' : 'type')}</span>
    <span><strong>${label}</strong><small>${hint}</small></span>
    <bdi>${p.price && license === 'studio' ? '$' + (p.price + 40) : price(p)}</bdi>
  </button>`;
  const related = catalog.filter(item => item !== p).slice(0, 4);

  return `<div class="ys-market market-detail" dir="${fa() ? 'rtl' : 'ltr'}">
    <div class="market-detail-layout">
      <article class="market-description" aria-labelledby="market-product-name">
        <p class="market-detail-intro">${t(...content.intro)}</p>
        ${photo(0)}
        <section class="market-detail-section">
          <h2><bdi>${p.name}</bdi> ${t('— Design overview', '— معرفی طراحی')}</h2>
          <p>${t('Explore the visual direction and the layout patterns shown in the preview.', 'فضای بصری و الگوهای چیدمان را در پیش‌نمایش بررسی کنید.')}</p>
          <ul class="market-feature-list">${features.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ul>
        </section>
        <div class="market-detail-gallery">${[1, 2, 3].map(photo).join('')}</div>
        <section class="market-detail-section">
          <h2>${t('What’s included', 'محتویات قالب')}</h2>
          <h3>${t('Layout examples', 'نمونه‌های چیدمان')}</h3>
          <ul class="market-detail-list">${pageExamples.map(([en, fa]) => `<li>${t(en, fa)}</li>`).join('')}</ul>
          <p>${t('The gallery shows visual examples. Downloadable files are not part of this preview.', 'گالری نمونه‌های تصویری را نشان می‌دهد. فایل قابل دانلود در این پیش‌نمایش ارائه نمی‌شود.')}</p>
        </section>
        <section class="market-detail-section">
          <h2>${t('Perfect for', 'مناسب برای')}</h2>
          <ul class="market-feature-list">${audience.map(([en, fa, copy, copyFa]) => `<li><h3>${t(en, fa)}</h3><p>${t(copy, copyFa)}</p></li>`).join('')}</ul>
        </section>
        <div class="market-detail-gallery market-detail-gallery-pair">${[4, 5].map(photo).join('')}</div>
        <section class="market-detail-section">
          <h2>${t(`Why ${p.name}?`, `چرا ${p.name}؟`)}</h2>
          <p>${t('Use the design preview to see how your own content might fit the layout before preparing an order draft.', 'پیش از آماده‌کردن پیش‌نویس سفارش، در گالری ببینید محتوای شما چگونه در این چیدمان قرار می‌گیرد.')}</p>
        </section>
      </article>
      <aside class="market-purchase" aria-label="${t('Product and order information', 'اطلاعات محصول و سفارش')}">
        <section class="purchase-card">
          <h1 id="market-product-name"><bdi>${p.name}</bdi></h1>
          <p>${t(...categoryDescriptions[p.category])} · <bdi>${p.platform}</bdi></p>
          <button class="market-preview-button" type="button" data-gallery="${p.id}" aria-haspopup="dialog">${t('Live Preview', 'پیش‌نمایش طراحی')}</button>
          <div class="market-offers">
            ${offer('personal', t('Personal', 'شخصی'), t('One project', 'یک پروژه'))}
            ${offer('studio', t('Studio', 'استودیو'), t('Multiple projects', 'چند پروژه'))}
          </div>
          <small class="market-preview-note">${t('Sample licenses · Order draft only', 'مجوزهای نمونه · پیش‌نویس سفارش')}</small>
        </section>
        <section class="market-information">
          <h2>${t('Additional Information', 'اطلاعات تکمیلی')}</h2>
          <dl>${info.map(([symbol, label, value]) => `<div><dt>${icon(symbol)}${label}</dt><dd><bdi>${value}</bdi></dd></div>`).join('')}</dl>
        </section>
        <section class="market-help">
          <h2>${t('Find your next template.', 'قالب بعدی‌تان را پیدا کنید.')}</h2>
          <p>${t('Explore more layouts for storefronts, services, and software.', 'چیدمان‌های بیشتری برای فروشگاه، خدمات و محصولات نرم‌افزاری ببینید.')}</p>
          <a class="market-browse-action" href="${storeUrl()}">${t('Explore templates', 'مشاهدهٔ قالب‌ها')}${arrow}</a>
        </section>
      </aside>
    </div>
    <section class="market-related">
      <div><h2>${t('Relevant Templates', 'قالب‌های مرتبط')}</h2><a href="${storeUrl()}">${t('View All+', 'مشاهدهٔ همه +')}</a></div>
      <div class="market-grid">${related.map(card).join('')}</div>
    </section>
    ${standalone ? '' : footer()}
  </div>`;
}
function observe(){observer?.disconnect();observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.04});host.querySelectorAll('.ys-reveal:not(.is-visible)').forEach(el=>observer.observe(el));}
function results(resetLimit = true) {
  if (resetLimit) catalogLimit = catalogPageSize;
  const grid = host?.querySelector('#market-grid');
  if (!grid) return;
  const values = {platform, category, type};
  host.querySelectorAll('[data-glass-filter]').forEach(filter => {
    const value = values[filter.dataset.glassFilter];
    filter.querySelectorAll('[data-filter-option]').forEach(option => {
      const selected = option.dataset.filterOption === value;
      option.setAttribute('aria-pressed', selected);
      if (selected) filter.querySelector('[data-filter-label]').textContent = option.firstElementChild.textContent;
    });
  });
  const term = query.trim().toLowerCase();
  let count = 0;
  let firstNewCard;
  grid.querySelectorAll('.market-card').forEach((card, index) => {
    const item = catalog[index];
    const searchable = `${item.name} ${item.category} ${item.platform} ${item.type} ${categoryDescriptions[item.category].join(' ')}`;
    const matches = (!platform || item.platform === platform)
      && (!category || (category === 'Free' ? item.price === 0 : item.category === category))
      && (!type || item.type === type) && searchable.toLowerCase().includes(term);
    if (matches) count++;
    const visible = matches && count <= catalogLimit;
    if (visible && card.hidden && !firstNewCard) firstNewCard = card;
    card.hidden = !visible;
  });
  grid.querySelector('.market-empty').hidden = count !== 0;
  const visibleCount = Math.min(count, catalogLimit);
  const format = new Intl.NumberFormat(fa() ? 'fa' : 'en');
  host.querySelector('#market-count').textContent = visibleCount < count
    ? t(`${visibleCount} of ${count} templates`, `${format.format(visibleCount)} از ${format.format(count)} قالب`)
    : t(`${count} templates`, `${format.format(count)} قالب`);
  host.querySelector('.market-catalog-action').hidden = visibleCount >= count;
  host.querySelector('.market-results-bar [data-market-reset]').hidden = !(term || platform || category || type);
  return firstNewCard;
}
function reset(){query=platform=category=type='';host.querySelectorAll('[data-market-search]').forEach(x=>x.value='');host.querySelectorAll('[data-market-filter]').forEach(x=>x.value='');results();}
let modal,returnFocus;
function closeModal(){if(modal?.open)modal.close();}
function ensureModal(){if(modal)return;modal=document.createElement('dialog');modal.className='market-modal';modal.setAttribute('aria-label',t('Product and order preview','پیش‌نمایش محصول و سفارش'));document.body.append(modal);modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-market-close]'))closeModal();
  const step=e.target.closest('[data-gallery-step]');
  if(step)moveGallery(Number(step.dataset.galleryStep));});modal.addEventListener('keydown',e=>{
  if(!modal.querySelector('.market-detail-lightbox')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  moveGallery(e.key==='ArrowRight'?(fa()?-1:1):(fa()?1:-1));
});modal.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});modal.addEventListener('submit',e=>{if(!e.target.matches('.market-order-form'))return;e.preventDefault();const form=e.target;const draft={product:form.dataset.product,license:form.dataset.license,name:form.elements.namedItem('orderName').value.trim(),email:form.elements.namedItem('orderEmail').value.trim(),note:form.elements.namedItem('orderNote').value.trim(),createdAt:new Date().toISOString()};try{localStorage.setItem('yasin-order-draft',JSON.stringify(draft));modal.innerHTML=`<button class="market-modal-close" data-market-close aria-label="${t('Close','بستن')}">×</button><div class="order-success"><span>✓</span><h2>${t('Draft saved.','پیش‌نویس ذخیره شد.')}</h2><p>${t('Your order draft is saved in this browser. It has not been sent to Yasin. No payment was taken.','پیش‌نویس در همین مرورگر ذخیره شد. برای یاسین ارسال نشده و پرداختی انجام نشده است.')}</p>${action(t('Continue exploring','ادامه مشاهده'),'data-market-close',true)}</div>`;modal.querySelector('button').focus()}catch{form.querySelector('[role="status"]').textContent=t('Browser storage is unavailable. Your draft was not saved.','ذخیره‌سازی مرورگر در دسترس نیست. پیش‌نویس ذخیره نشد.')}});}
function showModal(html,trigger){ensureModal();returnFocus=trigger;modal.innerHTML=`<button class="market-modal-close" data-market-close aria-label="${t('Close','بستن')}">×</button>`+html;modal.showModal();}
function order(id,trigger){const p=catalog.find(x=>x.id===id);if(!p)return;const license=trigger.dataset.license==='studio'?'studio':'personal';const amount=p.price?(p.price+(license==='studio'?40:0)):0;showModal(`<form class="market-order-form" data-product="${p.id}" data-license="${license}" dir="${fa()?'rtl':'ltr'}"><span class="market-kicker">${t('ORDER PREVIEW','پیش‌نمایش سفارش')}</span><h2>${t('Make it yours.','برای شما.')}</h2><div class="order-product"><img src="${p.image}" alt="" width="800" height="1200"><div><strong>${p.name}</strong><small>${p.platform} · ${license==='studio'?t('Studio','استودیو'):t('Personal','شخصی')}</small></div><b>${amount?'$'+amount:t('Free','رایگان')}</b></div><p class="order-disclosure">${t('Demo only. Save a draft on this device. Nothing is sent and no payment is processed.','نسخه نمونه؛ پیش‌نویس فقط در این دستگاه ذخیره می‌شود. اطلاعات ارسال و پرداخت پردازش نمی‌شود.')}</p><label>${t('Your name','نام شما')}<input name="orderName" autocomplete="name" required maxlength="100"></label><label>${t('Email address','ایمیل')}<input name="orderEmail" type="email" autocomplete="email" required maxlength="180" dir="ltr"></label><label>${t('A note, if you like','توضیحات، در صورت نیاز')}<textarea name="orderNote" rows="3" maxlength="1200"></textarea></label>${action(t('Save order draft','ذخیره پیش‌نویس'),'type="submit"')}<p role="status"></p></form>`,trigger);try{const draft=JSON.parse(localStorage.getItem('yasin-order-draft')||'null');if(draft?.product===id){modal.querySelector('[name="orderName"]').value=draft.name||'';modal.querySelector('[name="orderEmail"]').value=draft.email||'';modal.querySelector('[name="orderNote"]').value=draft.note||'';}}catch{}}
function closeGlassFilters(event) {
  const active = event.target.closest('.market-filter');
  host?.querySelectorAll('.market-filter[open]').forEach(filter => {
    if (filter !== active) filter.open = false;
  });
}
function renderFaqPanel() {
  const panel = host.querySelector('#market-faq-panel');
  if (!panel) return;
  const entries = faqEntries();
  if (standalone && window.ConceptFAQ) {
    panel.replaceChildren(window.ConceptFAQ.create(entries, {
      id: 'market-faq',
      firstOpen: true,
      exclusive: true,
    }));
  } else {
    panel.innerHTML = faqRows(entries);
  }
}
function handleClick(e){const b=e.target.closest('button');if(!b)return;
if (b.hasAttribute('data-filter-option')) {
  const filter = b.closest('[data-glass-filter]');
  updateFilter(filter.dataset.glassFilter, b.dataset.filterOption);
  filter.open = false;
  filter.querySelector('summary').focus({preventScroll: true});
  return;
}
if (b.hasAttribute('data-market-more')) {
  if (b.hasAttribute('aria-busy')) return;
  const reveal = () => {
    b.removeAttribute('aria-busy');
    const restoreFocus = document.activeElement === b;
    catalogLimit += catalogPageSize;
    const firstNewCard = results(false);
    if (restoreFocus) firstNewCard?.querySelector('a').focus({preventScroll:true});
  };
  if (!standalone || matchMedia('(prefers-reduced-motion: reduce)').matches) reveal();
  else {
    b.setAttribute('aria-busy','true');
    loadMoreTimer = setTimeout(reveal,240);
  }
  return;
}
if (b.hasAttribute('data-market-reset')) {
  reset();
  host.querySelector('.filter-search input').focus({ preventScroll: true });
  return;
}
if(b.dataset.collection){query=category=type='';platform=b.dataset.collection;host.querySelectorAll('[data-market-search]').forEach(x=>x.value='');host.querySelectorAll('[data-market-filter]').forEach(x=>x.value=x.dataset.marketFilter==='platform'?platform:'');results();host.querySelector('#market-catalog').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}if(b.dataset.faqTab && faq!==b.dataset.faqTab){const previous=faqLens?.bounds();faq=b.dataset.faqTab;host.querySelectorAll('[data-faq-tab]').forEach((x,i)=>{const yes=x===b;x.setAttribute('aria-selected',yes);x.tabIndex=yes?0:-1;if(yes)host.querySelector('#market-faq-panel').setAttribute('aria-labelledby','faq-tab-'+i)});renderFaqPanel();faqLens?.position(previous)}if (b.dataset.gallery) openGallery(b);
  if (b.dataset.order) order(b.dataset.order, b);
}

let galleryFrames = [], galleryIndex = 0;
function openGallery(trigger) {
  const product = catalog.find(item => item.id === trigger.dataset.gallery);
  galleryFrames = productFrames(product);
  galleryIndex = Number(trigger.dataset.frame ?? 0);
  showModal(`<div class="market-lightbox market-detail-lightbox" dir="${fa() ? 'rtl' : 'ltr'}">
    <h2><bdi>${product.name}</bdi></h2>
    <img width="800" height="1200" alt="">
    <div class="market-gallery-controls">
      <button type="button" data-gallery-step="-1" aria-label="${t('Previous image', 'تصویر قبلی')}">‹</button>
      <span role="status"></span>
      <button type="button" data-gallery-step="1" aria-label="${t('Next image', 'تصویر بعدی')}">›</button>
    </div>
  </div>`, trigger);
  moveGallery(0);
}

function moveGallery(step) {
  const gallery = modal.querySelector('.market-detail-lightbox');
  if (!gallery) return;
  galleryIndex = (galleryIndex + step + galleryFrames.length) % galleryFrames.length;
  const frame = galleryFrames[galleryIndex];
  const image = gallery.querySelector('img');
  image.src = frame.src;
  image.alt = frame.label;
  gallery.querySelector('[role="status"]').textContent = `${galleryIndex + 1} / ${galleryFrames.length} · ${frame.label}`;
}

let clearStoreLenses = [];
let stopProjectCategories;
let faqLens;
function mount(el,id,initialCategory=''){unmount();host=el;if(initialCategory)category=initialCategory;host.innerHTML=id?productMarkup(id):catalogMarkup();
  if (standalone) {
    if (!id) stopProjectCategories = mountProjectCategories(el);
    const controls = [...el.querySelectorAll('.market-card-glass, .market-glass-surface')];
    import('/concept-02/glass-action.mjs?v=1').then(({glassActionContent}) => {
      if (host !== el) return;
      const paths = {
        Framer:'M5 3h14v6h-7l7 6H5v-6h7L5 3Zm0 12h7v6L5 15Z',
        Figma:'M12 12a3 3 0 1 1 3 3 3 3 0 0 1-3-3Zm-3 9a3 3 0 0 0 3-3v-3H9a3 3 0 0 0 0 6Zm0-6h3V9H9a3 3 0 0 0 0 6Zm3-6h3a3 3 0 0 0 0-6h-3v6ZM9 9h3V3H9a3 3 0 0 0 0 6Z',
        Webflow:'m3 6 3 12h3l3-7 2 7h3l4-12h-4l-2 7-2-7h-3l-3 7-1-7Z',
      };
      el.querySelectorAll('.market-collection-action').forEach(button => {
        const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[button.dataset.collection]}"/></svg>`;
        button.innerHTML = glassActionContent(button.textContent,icon);
      });
      const kaiIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.2-3.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 11.5h.01m4 0h.01m4 0h.01" stroke-width="2.25"/></svg>';
      el.querySelectorAll('[data-ask-kai-category]').forEach(button => {
        button.innerHTML = glassActionContent(button.textContent,kaiIcon);
      });
    }).catch(() => {});
    const tabs = el.querySelector('.market-faq-switch');
    if (tabs) {
      renderFaqPanel();
      if (!window.ConceptFAQ) {
        import('/kaviyan-concept/faq.js?revision=store-accordion').then(() => {
          if (host === el && tabs.isConnected) renderFaqPanel();
        }).catch(() => {});
      }
      import('/concept-02/connect-switch.mjs?v=stable-tabs').then(({mountConnectSwitchLens}) => {
        if (host !== el || !tabs.isConnected) return;
        faqLens = mountConnectSwitchLens(tabs, () => tabs.querySelector('[aria-selected="true"]'));
        faqLens.position();
      }).catch(() => {});
      document.addEventListener('click', closeGlassFilters);
    }
    import('/concept-02/clear-glass.mjs?v=4').then(({mountClearGlass}) => {
      clearStoreLenses.push(...controls.filter(control => control.isConnected).map(mountClearGlass));
    }).catch(() => {});
  }
  if (id && window.ConceptFAQ && window.AspectlyCheckout) {
    const item = catalog.find(item => item.id === id);
    if (item) window.AspectlyCheckout.mountFAQ(host, productContent[item.category]);
  }
  host.addEventListener('click',handleClick);host.addEventListener('input',handleInput);host.addEventListener('compositionend',handleInput);host.addEventListener('change',handleChange);host.addEventListener('keydown',handleKey);if(!id){stopSpotlight=startSpotlight(host.querySelector('.market-spotlight'));host.querySelectorAll('[data-market-filter]').forEach(x=>x.value=({platform,category,type})[x.dataset.marketFilter]);results()}observe();}
function handleInput(e){if(e.target.matches('[data-market-search]')&&!e.isComposing){query=e.target.value;results()}}
function updateFilter(key, value) {
  if (key === 'platform') platform = value;
  if (key === 'category') category = value;
  if (key === 'type') type = value;
  results();
}
function handleChange(e) {
  if (e.target.matches('[data-market-filter]')) updateFilter(e.target.dataset.marketFilter, e.target.value);
}
function handleKey(e){
  const filter = e.target.closest('.market-filter');
  if (filter?.open && e.key === 'Escape') {
    e.preventDefault();
    filter.open = false;
    filter.querySelector('summary').focus({preventScroll: true});
    return;
  }
  if(!e.target.matches('[data-faq-tab]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=[...host.querySelectorAll('[data-faq-tab]')],i=tabs.indexOf(e.target);const delta=(e.key==='ArrowRight'?1:-1)*(getComputedStyle(e.target.parentElement).direction==='rtl'?-1:1);const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+delta+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus()}
function unmount(){stopProjectCategories?.();stopProjectCategories=undefined;clearTimeout(loadMoreTimer);clearStoreLenses.forEach(cleanup => cleanup?.());clearStoreLenses = [];faqLens?.destroy();faqLens = undefined;document.removeEventListener('click', closeGlassFilters);stopSpotlight?.();stopSpotlight=null;observer?.disconnect();if(host){host.removeEventListener('click',handleClick);host.removeEventListener('input',handleInput);host.removeEventListener('compositionend',handleInput);host.removeEventListener('change',handleChange);host.removeEventListener('keydown',handleKey)}if(modal?.open)modal.close();}
window.PortfolioStore=Object.freeze({mount,unmount,catalog,productFrames});
})();
