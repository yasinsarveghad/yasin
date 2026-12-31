const assert = require('node:assert/strict');
const fs = require('node:fs');
const {test} = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync('concept-02/store.js', 'utf8').replace(
  'window.PortfolioStore=',
  'window.fixture={publishedCatalog,configuredCatalog,categoryChoices,inquiryMarkup,productFrames,card,publishedSpotlight};\nwindow.PortfolioStore=',
);

function open(records, config, code = 'ar-AE') {
  const href = (path, query) => '/ar-ae/' + path + '/' + (query ? '?' + new URLSearchParams(query) : '');
  const window = {
    PortfolioRegional: {code, path: 'templates/product', t: text => text, href},
    addEventListener() {},
    ...(records && {YasinCMS: {list: kind => kind === 'products' ? records : []}}),
    ...(config && {YasinIntake: {configuration: () => config}}),
  };
  vm.runInNewContext(source, {
    window, URL, URLSearchParams, location: {href: 'https://yasin.example/ar-ae/templates/product/'},
    document: {documentElement: {dir: 'rtl', lang: 'ar-AE'}},
  });
  return {store: window.PortfolioStore, ...window.fixture};
}

test('Store keeps the twelve stock checkout identifiers and defaults without published products', () => {
  const {store, publishedCatalog} = open();
  assert.equal(store.catalog.length, 12);
  assert.equal(publishedCatalog(), store.catalog);
  const {price, id, platform} = store.catalog[0];
  assert.deepEqual({price, id, platform}, {price: 19, id: 'aspectly-pro', platform: 'Framer'});
});

test('published stock product metadata and USD prices do not overwrite stock identifiers or rules', () => {
  const {publishedCatalog, productFrames} = open([
    {slug: 'aspectly-pro', title: 'Updated title', cover: '/cms/media/cover.webp', price: 39, category: 'Services', platform: 'Other'},
    {slug: 'coachly', title: 'By quote', price: null},
  ]);
  const products = publishedCatalog();
  assert.equal(products.length, 12);
  assert.equal(products[0].name, 'Updated title');
  assert.equal(products[0].price, 39);
  assert.equal(products[0].category, 'E-Commerce');
  assert.equal(products[0].platform, 'Framer');
  assert.equal(products[0].inquiry, false);
  assert.equal(productFrames(products[0])[0].src, '/cms/media/cover.webp');
  assert.equal(products.find(item => item.id === 'coachly').price, 19);
});

test('new product is a localized inquiry and published text or media cannot create script markup', () => {
  const literal = '<b onclick="bad()">Example</b>';
  const {publishedCatalog, productFrames, inquiryMarkup, card} = open([
    {slug: 'cms-new', title: literal, summary: literal, body: literal, includes: [literal], price: null,
      cover: 'javascript:bad()', gallery: ['/cms/media/cover.webp', 'https://cdn.example/cover.png',
        'https://cdn.example/cover.svg', 'https://cdn.example/cover.html', '//cdn.example/cover.png']},
    {slug: '../escape', title: 'Invalid key'},
  ]);
  const products = publishedCatalog();
  assert.equal(products.length, 13);
  const item = products.at(-1);
  assert.equal(item.inquiry, true);
  assert.equal(item.price, null);
  assert.deepEqual(Array.from(productFrames(item), frame => frame.src), ['/cms/media/cover.webp', 'https://cdn.example/cover.png']);
  const markup = inquiryMarkup(item);
  assert.match(markup, /dir="rtl"/);
  assert.match(markup, /href="\/ar-ae\/contact\/\?product=cms-new&amp;intent=collaboration"/);
  assert.match(markup, /&lt;b onclick=&quot;bad\(\)&quot;&gt;/);
  assert.doesNotMatch(markup, /<b onclick|\/checkout\/|name="license"/);
  assert.match(card(item), /href="\/ar-ae\/templates\/product\/\?item=cms-new"/);
  assert.match(card(item), /By quote/);
});

test('disabled products disappear from the catalogue and exact CMS category assignments reach the storefront', () => {
  const {configuredCatalog} = open([
    {slug:'coachly',title:'Retired stock',enabled:false},
    {slug:'old-cms',title:'Retired custom product',enabled:false},
    {slug:'aspectly-pro',title:'Updated product',category:'resume-sites'},
  ],{revision:2,settings:{
    categories:[{id:'resume-sites',label:'Résumé sites',active:true}],
    assignments:{'aspectly-pro':{categoryId:'old',type:'Kit'}},
    productCategories:{'aspectly-pro':'resume-sites'},
  }});
  const catalog = configuredCatalog();
  assert.equal(catalog.some(item => ['coachly','old-cms'].includes(item.id)),false);
  assert.equal(catalog.find(item => item.id === 'aspectly-pro').categoryLabel,'Résumé sites');
  assert.equal(catalog.find(item => item.id === 'aspectly-pro').type,'Kit');
});

test('active configured categories and product types preserve prices and the legacy category keys', () => {
  const {configuredCatalog, categoryChoices, card} = open([], {revision:2, settings:{
    categories:[
      {id:'e-commerce', label:'Storefronts', active:true},
      {id:'interface-kits', label:'Interface kits', active:true},
      {id:'archived', label:'Archived', active:false},
    ],
    assignments:{
      'aspectly-pro':{categoryId:'interface-kits', type:'Component bundle'},
      'shoply-pro':{categoryId:'e-commerce', type:'single-page'},
    },
  }});
  const [aspectly, shoply] = configuredCatalog();
  assert.deepEqual([...categoryChoices()], ['E-Commerce', 'interface-kits']);
  assert.equal(aspectly.categoryId, 'interface-kits');
  assert.equal(aspectly.type, 'Component bundle');
  assert.equal(aspectly.price, 19);
  assert.match(card(aspectly), /Interface kits/);
  assert.equal(shoply.categoryId, 'E-Commerce');
  assert.equal(shoply.type, 'Single page');
});

test('Store spotlight excludes disabled templates and uses current published names', () => {
  const {publishedCatalog, publishedSpotlight} = open([
    {slug:'shoply-pro', enabled:false},
    {slug:'aspectly-pro', title:'Updated storefront title'},
  ]);
  const spotlight = publishedSpotlight(publishedCatalog());
  assert.deepEqual(Array.from(spotlight, pick => pick.id), ['aspectly-pro','marketlypro','mindspring']);
  assert.equal(spotlight[0].product.name, 'Updated storefront title');
  assert.equal(publishedSpotlight([]).length, 0);
});

test('Store boot accepts managed category slugs alongside the established aliases', () => {
  const source = fs.readFileSync('concept-02/market-store-page.js', 'utf8');
  const selectedCategory = filter => {
    let initialCategory;
    vm.runInNewContext(source, {
      URLSearchParams,
      location:{search:'?category=' + encodeURIComponent(filter),hash:''},
      window:{
        PortfolioRegional:{path:'templates'},
        PortfolioStore:{catalog:[],mount:(root,id,value)=>{initialCategory=value;}},
        dispatchEvent:()=>{},
      },
      CustomEvent:class {},
      matchMedia:()=>({matches:false}),
      localStorage:{getItem:()=>null,setItem:()=>{}},
      document:{documentElement:{dataset:{},style:{}},body:{classList:{toggle:()=>{}}},getElementById:()=>({}),querySelector:()=>null},
    });
    return initialCategory;
  };
  assert.equal(selectedCategory('resume-sites'),'resume-sites');
  assert.equal(selectedCategory('e-commerce'),'E-Commerce');
  assert.equal(selectedCategory('2'),'SaaS');
  assert.equal(selectedCategory('../invalid'),undefined);
});

test('Store mockups have distinct localized cover descriptions', () => {
  const locales = ['en-US', 'fa-IR', 'es-ES', 'de-DE', 'ar-AE', 'zh-CN', 'zh-TW'];
  const firstCoverDescriptions = locales.map(code => {
    const {store, productFrames} = open(null, null, code);
    assert.ok(store.catalog.every(product => product.alt));
    const frames = productFrames(store.catalog[0]);
    assert.ok(frames.every(frame => frame.alt));
    assert.equal(frames[0].alt, store.catalog[0].alt);
    return store.catalog[0].alt;
  });
  assert.equal(new Set(firstCoverDescriptions).size, locales.length);
});

test('CMS media descriptions stay with their assets through filtering, dedupe and decorative choices', () => {
  const records = [
    {slug:'aspectly-pro', cover:'javascript:invalid()', coverAlt:'Description of the rejected cover'},
    {slug:'custom-cover', title:'Custom cover', cover:'/cms/media/cover.webp', coverAlt:'A & B',
      gallery:['/cms/media/cover.webp','javascript:invalid()', '/cms/media/second.webp', '/cms/media/decorative.webp', '/cms/media/legacy.webp'],
      galleryAlt:['Same asset should keep the cover description','Wrong image', 'Second <view>', '', null]},
    {slug:'decorative-cover', title:'Decorative cover', cover:'/cms/media/decorative.webp', coverDecorative:true, coverAlt:'Ignore this description'},
    {slug:'gallery-only', title:'Gallery only', coverAlt:'Unattached cover text',
      gallery:['/cms/media/other.webp'], galleryAlt:['First gallery photo']},
  ];
  const {publishedCatalog, productFrames, inquiryMarkup} = open(records, null, 'en-US');
  const products = new Map(publishedCatalog().map(product => [product.id, product]));
  assert.match(products.get('aspectly-pro').alt, /Orange phone mockup/);
  const item = products.get('custom-cover');
  assert.deepEqual(Array.from(productFrames(item), frame => frame.alt), ['A & B','Second <view>','','']);
  const markup = inquiryMarkup(item);
  assert.match(markup, /aria-label="Enlarge Second &lt;view&gt;"/);
  assert.match(markup, /alt="A &amp; B"/);
  assert.match(markup, /decorative\.webp" alt=""/);
  assert.deepEqual(Array.from(productFrames(products.get('gallery-only')), frame => frame.alt), ['First gallery photo']);
  const decorative = productFrames(products.get('decorative-cover'))[0];
  assert.equal(decorative.alt, '');
  assert.match(decorative.label, /Design preview/);
});
