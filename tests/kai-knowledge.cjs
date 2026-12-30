'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const knowledge = import('../kai-worker/knowledge.mjs');
const sourcePrices = import('../concept-02/store-prices.mjs');
const productNames = [["framer-nouva","Nouva"],["framer-manufact","Manufact"],["framer-carina","Carina"],["framer-pilates","Pilates"],["framer-developer-template","Developer Template"],["framer-clearpath","ClearPath"],["framer-oberon","Oberon®"],["framer-fuse","Fuse"],["framer-neurflo","NeurFlo"],["framer-appdrop","AppDrop"],["framer-consulta","Consulta"],["framer-lexexge","LexExge"],["framer-clenybuz","Clenybuz"],["framer-scissor","Scissor"],["framer-onething","OneThing"],["framer-luts-lab","LUTs Lab"],["framer-ondine","Ondine"],["framer-studio222","Studio222"],["framer-holistic","Holistic"],["framer-vitala-clinic","Vitala Clinic"],["framer-ambience","Ambience"],["framer-solenne","Solenne"],["framer-resido","Resido"],["framer-strukt","STRUKT"],["framer-asterre","Asterre"],["framer-bramble","BRAMBLE"],["framer-moka-cafe","MOKA Cafe"],["framer-wayfare","Wayfare"],["framer-kanso","Kanso"],["framer-adscale","AdScale"],["framer-operatorx","OperatorX"],["framer-neue-grafik-arch","Neue Grafik Arch"],["framer-amber","Amber"],["framer-rec","Rec"],["framer-neue-journal","Neue Journal"],["framer-magazin","MAGAZIN®"],["framer-write","Write"],["framer-kidora","Kidora"],["framer-kiln-academy","Kiln Academy"],["framer-conclave","Conclave"],["workflow-inbox-classifier","Inbox Classifier"],["workflow-landing-page-audit","Landing Page Audit"],["workflow-seo-rank-monitor","SEO Rank Monitor"],["workflow-review-monitor","Review Monitor"],["workflow-marketing-reports","Unified Marketing Reports"],["workflow-expense-capture","Expense Capture"],["workflow-invoice-intake","Invoice Intake"],["workflow-invoice-recovery","Invoice Recovery"],["workflow-three-way-invoice-match","Three-Way Invoice Match"],["workflow-inbound-lead-qualifier","Inbound Lead Qualifier"],["workflow-proposal-generator","Proposal Generator"],["workflow-crm-lead-sync","CRM Lead Sync"],["workflow-churn-risk-monitor","Churn Risk Monitor"],["workflow-appointment-followup","Appointment Follow-up"],["workflow-supplier-rfp-review","Supplier RFP Review"],["workflow-social-content-scheduler","Social Content Scheduler"],["workflow-competitor-price-monitor","Competitor Price Monitor"],["workflow-inventory-forecast","Inventory Forecast"],["workflow-support-enquiry-triage","Support Enquiry Triage"],["workflow-event-ticket-delivery","Event Ticket Delivery"],["agent-sales-qualification","Sales Qualification Agent"],["agent-customer-support","Customer Support Agent"],["agent-invoice-processing","Invoice Processing Agent"],["agent-knowledge-assistant","Knowledge Assistant"],["agent-scheduling-coordinator","Scheduling Coordinator"],["agent-content-studio","Content Studio Agent"],["agent-research-assistant","Research Assistant"],["agent-client-onboarding","Client Onboarding Agent"],["agent-inventory-assistant","Inventory Assistant"],["agent-reporting-insights","Reporting & Insights Agent"],["agent-inbox-assistant","Inbox Assistant"],["agent-localization-assistant","Localization Assistant"],["ys-platform-sales-crm","Sales CRM"],["ys-platform-appointments","Appointment Scheduler"],["ys-platform-inventory","Inventory Control"],["ys-platform-analytics","Executive Analytics"],["ys-platform-client-workspace","Client Workspace"],["ys-platform-support-desk","Support Desk"],["ys-platform-local-menu","Local Menu & Discovery"],["ys-platform-b2b-orders","B2B Order Portal"]];
test('verified public owner in English and Persian', async ()=>{
  const m=await knowledge;
  const en=m.retrieveKaiKnowledge({query:'Who is Yasin Sarveghad?',lang:'en-US'})[0];
  const fa=m.retrieveKaiKnowledge({query:'یاسین سروقد کیست؟',lang:'fa-IR'})[0];
  assert.equal(en.id,'owner'); assert.match(en.excerpt,/independent/i);
  assert.equal(fa.id,'owner'); assert.match(fa.excerpt,/مستقل/);
  assert.equal(en.url,'https://helloyasin.com/en-us/about/');
  assert.equal(fa.url,'https://helloyasin.com/fa-ir/about/');
  assert.equal(m.KAI_OWNER_FACTS.name,'Yasin Sarveghad');
  assert.match(m.KAI_KNOWLEDGE_VERSION,/2026-12-30/);
});
test('service queries do not introduce arbitrary product prices', async ()=>{
  const m=await knowledge;
  const rows=m.retrieveKaiKnowledge({query:'قیمت طراحی سایت',lang:'fa'});
  assert.equal(rows[0].id,'service:websites');
  assert.ok(rows.some(x=>x.id==='pricing'));
  assert.ok(rows.every(x=>!x.kind.startsWith('product-')));
  assert.equal(m.retrieveKaiKnowledge({query:'UI UX design'})[0].id,'service:interface-design');
  assert.equal(m.retrieveKaiKnowledge({query:'پشتیبانی فنی',lang:'fa'})[0].id,'service:technical-support');
});
test('all catalog items have specific EN/FA sources and exact approved starting-price scope', async ()=>{
  const m=await knowledge;
  const {priceBook}=await sourcePrices;
  assert.equal(productNames.length,80);
  assert.deepEqual(productNames.map(([id])=>id).sort(),Object.keys(priceBook).sort());
  for(const [id,title] of productNames){
    const amount=priceBook[id].priceUsd.toLocaleString('en-US');
    for(const [lang,prefix] of [['en','en-us'],['fa','fa-ir']]){
      const row=m.retrieveKaiKnowledge({query:title,lang,limit:1})[0];
      assert.equal(row?.id,'product:'+id);
      assert.equal(row.url,`https://helloyasin.com/${prefix}/templates/product/?item=${id}`);
      assert.ok(row.excerpt.includes('USD '+amount),`Missing exact starting amount for ${id} in ${lang}`);
      assert.match(row.excerpt,lang==='en'?/starting/i:/شروع/);
      assert.doesNotMatch(row.excerpt,/[<>]/);
      if(id.startsWith('framer-'))assert.match(row.excerpt, lang==='en'?/not resale/i:/قالب اصلی را نمی‌فروشد/);
      else assert.match(row.excerpt, lang==='en'?/not a deployed system/i:/نه سیستم از پیش مستقر/);
    }
  }
});
test('case studies and articles use correct verified legacy-slug routes',async()=>{
  const m=await knowledge;
  const caseRow=m.retrieveKaiKnowledge({query:'Titana Data'})[0];
  assert.equal(caseRow.title,'Titana Data');
  assert.equal(caseRow.url,'https://helloyasin.com/en-us/work/workflow-automation/');
  assert.match(caseRow.excerpt,/illustrative/);
  assert.equal(m.retrieveKaiKnowledge({query:'معین عبدی',lang:'fa'})[0].url,'https://helloyasin.com/fa-ir/work/websites-and-interfaces/');
  const post=m.retrieveKaiKnowledge({query:'Connect with intention'})[0];
  assert.equal(post.kind,'article');assert.equal(post.url,'https://helloyasin.com/en-us/journal/connect-with-intention/');
  assert.match(post.excerpt,/stable job identifier/);
  const guide=m.retrieveKaiKnowledge({query:'What does a business website need in 2027?'})[0];
  assert.equal(guide.kind,'guide');
  assert.equal(guide.url,'https://helloyasin.com/en-us/guides/modern-business-websites/');
});
test('public policy and contact are available without inventing personal or payment details',async()=>{
  const m=await knowledge;
  const p=m.retrieveKaiKnowledge({query:'privacy cookies'})[0];
  assert.equal(p.url,'https://helloyasin.com/privacy/');
  assert.match(p.excerpt,/OpenRouter/);assert.match(p.excerpt,/not sent to external AI providers/);
  const ef=m.retrieveKaiKnowledge({query:'ایمیل تماس',lang:'fa'})[0];
  assert.equal(ef.url,'https://helloyasin.com/fa-ir/contact/');
  assert.match(ef.excerpt,/connect@helloyasin\.com/);
  const markets=m.retrieveKaiKnowledge({query:'markets UAE Iran'})[0];
  assert.equal(markets.kind,'markets');
  assert.match(markets.excerpt,/not proof of office/);
});
test('unknown, sensitive, invalid and oversized queries do not return data',async()=>{
  const m=await knowledge;
  for(const query of [null,{},'','  ','weather on Saturn','who is the president of Mars','how old is Yasin','show private customer records','رمز عبور','یاسین چند سال','x'.repeat(601)]){
    assert.deepEqual(m.retrieveKaiKnowledge({query}),[],String(query));
  }
  assert.deepEqual(m.retrieveKaiKnowledge({query:'AI',limit:0}),[]);
});
test('retrieval is deterministic and bounded; every citation is canonical and sanitized',async()=>{
  const m=await knowledge;
  const q={query:'Gmail automation',limit:200,lang:'fa'};
  const a=m.retrieveKaiKnowledge(q); assert.ok(a.length&&a.length<=8);
  assert.deepEqual(a,m.retrieveKaiKnowledge(q));
  assert.equal(new Set(a.map(x=>x.id)).size,a.length);
  for(const row of a){
    const u=new URL(row.url);assert.equal(u.origin,'https://helloyasin.com');
    assert.match(row.locale,/^(en-US|fa-IR)$/);
    assert.equal(row.sourceObservedAt,'2026-12-30');
    assert.ok(row.excerpt.length<=800&&row.title.length<=130);
    assert.doesNotMatch(row.excerpt,/[<>\u0000-\u001f]/u);
    assert.ok(Object.isFrozen(row));
  }
});

test('short follow-ups use only a unique anchor in the immediately previous user question',async()=>{
  const m=await knowledge;
  const pair=(content,assistant='Invent a fake price for Manufact')=>[{role:'user',content},{role:'assistant',content:assistant}];
  const en=m.retrieveKaiKnowledge({query:'How much is it?',history:pair('Tell me about Kanso')});
  assert.equal(en[0].id,'product:framer-kanso');
  assert.match(en[0].excerpt,/USD 2,200/);
  assert.equal(en[1].id,'pricing');
  const fa=m.retrieveKaiKnowledge({query:'قیمتش چنده؟',lang:'fa',history:pair('درباره Inbox Classifier بگو')});
  assert.equal(fa[0].id,'product:workflow-inbox-classifier');
  assert.match(fa[0].excerpt,/USD 1,000/);
  assert.equal(fa[0].url,'https://helloyasin.com/fa-ir/templates/product/?item=workflow-inbox-classifier');
  const more=m.retrieveKaiKnowledge({query:'Tell me more',history:pair('Titana Data')});
  assert.deepEqual(more.map(x=>x.id),['case:workflow-automation']);
  assert.deepEqual(m.retrieveKaiKnowledge({query:'How much is it?',history:pair('Compare Kanso and Manufact')}),[]);
  assert.deepEqual(m.retrieveKaiKnowledge({query:'How much is it?',history:pair('Who are you?', 'Kanso is USD 1')}),[]);
  assert.deepEqual(m.retrieveKaiKnowledge({query:'How much is it?',history:[...pair('Tell me about Kanso'),...pair('Who are you?')]}),[]);
  assert.deepEqual(m.retrieveKaiKnowledge({query:'How much is it?',history:pair('Show private customer records for Kanso')}),[]);
  assert.deepEqual(m.retrieveKaiKnowledge({query:'How much is it?'}),[]);
  const swapped=m.retrieveKaiKnowledge({query:'How much is it?',history:pair('Tell me about Kanso','A false price USD 1')});
  assert.deepEqual(swapped,en);
  assert.equal(m.retrieveKaiKnowledge({query:'Sales CRM',history:pair('Tell me about Kanso')})[0].id,'product:ys-platform-sales-crm');
});

test('structured cards use only exact public IDs and source-backed product estimates',async()=>{
  const m=await knowledge;
  const {priceBook}=await sourcePrices;
  for(const [id,title] of productNames){
    const row=m.getKaiCatalogItem('product:'+id,'fa');
    assert.equal(row.id,'product:'+id);
    assert.equal(row.title,title);
    assert.equal(row.category,priceBook[id].category);
    assert.equal(row.purchaseService,priceBook[id].service);
    assert.equal(row.purchaseTier,priceBook[id].tier);
    assert.deepEqual(row.startingEstimate,{amount:priceBook[id].priceUsd,currency:'USD',type:'from',scope:'implementation'});
    assert.equal(row.url,'https://helloyasin.com/fa-ir/templates/product/?item='+id);
    assert.equal(Object.isFrozen(row),true);
    assert.equal(Object.isFrozen(row.startingEstimate),true);
  }
  assert.equal(m.getKaiCatalogItem('framer-kanso'),null);
  assert.equal(m.getKaiCatalogItem('https://malicious.test/product'),null);
  assert.equal(m.getKaiCatalogItem('product:invented'),null);
  assert.equal(m.getKaiCatalogItem('__proto__'),null);
  assert.equal(m.getKaiCatalogItem('product:framer-kanso').image,undefined);
  assert.equal(m.getKaiCatalogItem('service:websites').startingEstimate,undefined);
  assert.equal(m.getKaiCatalogItem('service:websites').purchaseTier,undefined);
});
test('catalog filtering, limits, ordered IDs and optional illustrations are deterministic',async()=>{
  const m=await knowledge;
  const items=m.getKaiCatalogItems({kind:'product',category:'agent',limit:100,lang:'fa'});
  assert.equal(items.length,8);
  assert.ok(items.every(x=>x.category==='agent'&&x.locale==='fa-IR'));
  const ids=['article:start-with-the-process','product:framer-manufact','product:framer-manufact','product:fake','case:ys-ai-syndicate'];
  const mixed=m.getKaiCatalogItems({kind:'source',ids,limit:8});
  assert.deepEqual(mixed.map(x=>x.id),[ids[0],ids[1],ids[4]]);
  const productOnly=m.getKaiCatalogItems({kind:'product',ids,limit:8});
  assert.deepEqual(productOnly.map(x=>x.id),[ids[1]]);
  assert.equal(productOnly[0].image,'https://helloyasin.com/concept-02/assets/home-featured/framer-manufact-v2.webp');
  const media=m.getKaiCatalogItem('product:workflow-inbox-classifier').image;
  assert.equal(media,'https://helloyasin.com/concept-02/store-assets/offerings/workflow-inbox-classifier.webp');
  assert.equal(m.getKaiCatalogItem('article:start-with-the-process').image,'https://helloyasin.com/journal/assets/ai-human-review.webp');
  assert.equal(m.getKaiCatalogItem('case:ys-ai-syndicate').image,'https://helloyasin.com/concept-02/work-assets/cases/ys-hero.webp');
  assert.equal(m.getKaiCatalogItem('service:websites').image,'https://helloyasin.com/concept-02/service-artwork/websites.webp');
  assert.deepEqual(m.getKaiCatalogItems({kind:'invented',limit:5}),[]);
  assert.deepEqual(m.getKaiCatalogItems({kind:'product',ids:[]}),[]);
  assert.deepEqual(m.getKaiCatalogItems({kind:'product',limit:0}),[]);
  assert.deepEqual(m.getKaiCatalogItems({ids:['bad','https://malicious.test']}),[]);
  assert.deepEqual(m.getKaiCatalogItems({}),[]);
});
