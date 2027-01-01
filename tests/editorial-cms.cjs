const test = require('node:test');
const assert = require('node:assert/strict');

const modulePromise = import('../cms-worker/editorial.mjs');
const origin = 'https://yasin.titanaraino.chatgpt.site';
const live = {
  title:'New field note',
  summary:'A practical example.',
  body:'## First step\nRead the [related service](/services/websites/).\n\n- Take notes\n- Try an example',
  cover:'/cms/media/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png',
  coverAlt:'A browser layout',
  tags:['Web design'],
  date:'2026-12-06',
  localizations:{fa:{title:'یادداشت تازه', summary:'یک نمونهٔ کاربردی', body:'## گام اول\nاین راهنما را بخوانید.'}},
};

async function fixture(rows, siteOrigin = origin) {
  const {editorialResponse} = await modulePromise;
  const sitemap = '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    '<url><loc>' + siteOrigin + '/work/original/</loc></url><url><loc>' + siteOrigin + '/services/</loc></url></urlset>';
  let assetsRead = 0;
  const env = {
    SITE_ORIGIN:siteOrigin,
    DB:{prepare(sql) {
      assert.match(sql,/cms_editorial_published/);
      return {
        all:async () => ({results:rows.filter(row => row.data !== null).map(row => ({...row,data:JSON.stringify(row.data)}))}),
        bind(kind,slug) {
          return {first:async () => {
            const row = rows.find(item => item.kind === kind && item.slug === slug);
            return row ? {data:row.data === null ? null : JSON.stringify(row.data)} : null;
          }};
        },
      };
    }},
    ASSETS:{async fetch(req) {
      assetsRead += 1;
      if (new URL(req.url).pathname === '/sitemap.xml') return new Response(sitemap, {headers:{'content-type':'application/xml'}});
      return new Response(null, {status:404});
    }},
  };
  return {
    request(path, options) {return editorialResponse(new Request(siteOrigin + path, options),env);},
    assetsRead: () => assetsRead,
  };
}

test('editorial path matching excludes indexes, assets, and invalid regional routes', async () => {
  const {matchEditorialPath} = await modulePromise;
  assert.equal(matchEditorialPath('/journal/my-story/').kind,'articles');
  assert.equal(matchEditorialPath('/en-gb/work/my-project/').lang,'en');
  assert.equal(matchEditorialPath('/zh-tw/guides/my-guide/').lang,'zh-tw');
  assert.equal(matchEditorialPath('/guides/my-guide/fa/').lang,'fa');
  for (const path of ['/journal/topics/automation/','/guides/assets/','/work/fonts/',
    '/journal/all-posts/','/fr-fr/journal/example/','/fa-ir/guides/example/fa/','/admin/']) assert.equal(matchEditorialPath(path),null);
});

test('server HTML shows published content and indexes authored translations only', async () => {
  const {request} = await fixture([{kind:'articles',slug:'new-note',data:live}]);
  const en = await request('/journal/new-note/');
  assert.equal(en.status,200);
  assert.equal(en.headers.get('cache-control'),'public, max-age=30');
  assert.match(await en.text(), /<h1>New field note<\/h1>.*<time datetime="2026-12-06">/s);
  const fa = await (await request('/fa-ir/journal/new-note/')).text();
  assert.match(fa, /<html lang="fa-IR" dir="rtl">/);
  assert.match(fa, /<h1>یادداشت تازه<\/h1>/);
  assert.ok(fa.includes('rel="canonical" href="' + origin + '/fa-ir/journal/new-note/"'));
  const de = await (await request('/de-de/journal/new-note/')).text();
  assert.ok(de.includes('rel="canonical" href="' + origin + '/journal/new-note/"'));
  assert.ok(!de.includes('hreflang="de-DE"'));
  const head = await request('/journal/new-note/',{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
  assert.equal((await request('/journal/new-note?theme=dark')).headers.get('location'), origin + '/journal/new-note/?theme=dark');
});

test('unpublished entries fall through and disabled detail and sitemap agree', async () => {
  const {request, assetsRead} = await fixture([
    {kind:'work', slug:'unpublished', data:null},
    {kind:'work', slug:'original', data:{...live,enabled:false}},
    {kind:'guides', slug:'new-guide', data:live},
  ]);
  assert.equal(await request('/work/unpublished/'),null);
  assert.equal(await request('/journal/unregistered/'),null);
  assert.equal(assetsRead(),0);
  const disabled = await request('/work/original/');
  assert.equal(disabled.status,404);
  assert.equal(disabled.headers.get('x-robots-tag'),'noindex');
  const xml = await (await request('/sitemap.xml')).text();
  assert.ok(xml.includes('<loc>' + origin + '/guides/new-guide/</loc>'));
  assert.ok(xml.includes('<loc>' + origin + '/guides/new-guide/fa/</loc>'));
  assert.ok(xml.includes('xmlns:xhtml='));
  assert.ok(!xml.includes('<loc>' + origin + '/work/original/</loc>'));
  assert.ok(xml.includes('<loc>' + origin + '/services/</loc>'));
});

test('a relocated Worker indexes published entries on its configured site origin', async () => {
  const site = 'https://portfolio.example';
  const {request} = await fixture([{kind:'articles', slug:'new-note', data:{
    ...live, body:'Read [the guide](' + origin + '/guides/modern-business-websites/).',
  }}], site);
  const html = await (await request('/journal/new-note/')).text();
  assert.ok(html.includes('<link rel="canonical" href="' + site + '/journal/new-note/">'));
  assert.ok(html.includes('<meta property="og:url" content="' + site + '/journal/new-note/">'));
  assert.ok(html.includes('<meta property="og:image" content="' + site + live.cover + '">'));
  assert.ok(html.includes('<a href="/guides/modern-business-websites/">the guide</a>'));
  assert.ok(!html.includes(origin));
  const xml = await (await request('/sitemap.xml')).text();
  assert.ok(xml.includes('<loc>' + site + '/journal/new-note/</loc>'));
  assert.ok(xml.includes('<loc>' + site + '/fa-ir/journal/new-note/</loc>'));
  assert.ok(!xml.includes(origin));
});

test('rich text escapes raw HTML and restricts link schemes', async () => {
  const {editorialRichText, matchEditorialPath} = await modulePromise;
  const page = matchEditorialPath('/work/example/');
  const body = editorialRichText('## One\n<p>literal HTML</p>\n\n- [valid](/services/)\n- [unsafe](javascript:alert(1))\n- [protocol relative](//example.com)',page);
  assert.match(body, /<h2>One<\/h2>/);
  assert.match(body, /&lt;p&gt;literal HTML&lt;\/p&gt;/);
  assert.match(body, /<a href="\/services\/">valid<\/a>/);
  assert.equal([...body.matchAll(/<a\b/g)].length,1);
});

test('published articles render structured prose and safe media while preserving metadata', async () => {
  const body = [
    '## Name the result', 'Use **clear language**, *short labels* and `x < y`.', '',
    '### First example', '2. Plan', '3) Check', '- Share', '',
    '> One point', '>', '> Another point', '---', '',
    '```js', 'const text = "<em>escaped</em>";', '![Demo](/cms/media/not-an-image.png)', '```', '',
    '![A screen](/media/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5.png)',
    '![No remote HTTP image](http://example.test/photo.png)',
    '![No unrelated internal resource](/cms/operations)', '',
    '| Question | Answer |', '| --- | --- |', '| Time \\| money | [Use the guide](/guides/) |', '',
    '<iframe>Example</iframe>', '[Bad link](javascript:alert(1))', '[Bad link](//external.example/)',
  ].join('\n');
  const {request} = await fixture([{kind:'articles',slug:'formatted',data:{...live, body,
    actionLabel:'Contact', actionUrl:'/contact/', seoTitle:'Search title'}}]);
  const html = await (await request('/journal/formatted/')).text();
  assert.match(html, /<title>Search title<\/title>/);
  assert.match(html, /<time datetime="2026-12-06">/);
  assert.match(html, /<h2>Name the result<\/h2>.*<h3>First example<\/h3>/s);
  assert.match(html, /<strong>clear language<\/strong>, <em>short labels<\/em> and <code>x &lt; y<\/code>/);
  assert.match(html, /<ol start="2"><li>Plan<\/li><li>Check<\/li><\/ol>\n<ul><li>Share<\/li><\/ul>/);
  assert.match(html, /<blockquote><p>One point<\/p><p>Another point<\/p><\/blockquote>\n<hr>/);
  assert.ok(html.includes('<code class="language-js">const text = &quot;&lt;em&gt;escaped&lt;/em&gt;&quot;;\n![Demo](/cms/media/not-an-image.png)</code>'));
  assert.equal((html.match(/cms-article-inline-image"><img/g) || []).length, 1);
  assert.match(html, /<img src="\/cms\/media\/c0d0a8a1-7ac3-4fdb-b497-d73f38e958e5\.png" alt="A screen" loading="lazy"/);
  assert.match(html, /<th scope="col">Question<\/th>.*<td>Time \| money<\/td><td><a href="\/guides\/">Use the guide<\/a>/s);
  assert.match(html, /&lt;iframe&gt;Example&lt;\/iframe&gt;/);
  assert.doesNotMatch(html, /<iframe|href="(?:javascript:|\/\/)|src="http:/);
  assert.match(html, /class="entry-store market-glass-surface journal-action" data-journal-glass-action href="\/contact\/"/);
});

test('editorial image alternatives localize without copying filenames or overriding decorative intent', async () => {
  const gallery = ['/journal/assets/example.webp', '/journal/assets/intentional.webp', '/journal/assets/fallback.webp'];
  const data = {...live, title:'Workflow <overview>', coverAlt:'hero-v2.webp',
    body:'![Photo](/journal/assets/filler.webp)\n\n![](/journal/assets/texture.webp)\n\n![Rows with "review" & <approval>](/journal/assets/rows.webp)',
    gallery, galleryAlt:['Interface preview', '', 'Approval details'],
    localizations:{fa:{title:'نمای کلی گردش‌کار', coverAlt:'صفحهٔ کنترل «درخواست‌ها»',
      galleryAlt:['صفحهٔ اصلی', '', null]}}};
  const {request} = await fixture([
    {kind:'articles', slug:'alternatives', data},
    {kind:'articles', slug:'decorative', data:{...data, coverDecorative:true}},
    {kind:'articles', slug:'legacy-blank', data:{...data, coverAlt:''}},
    {kind:'articles', slug:'informative', data:{...data, coverAlt:'', coverDecorative:false}},
  ]);
  const html = async path => (await request(path)).text();
  const en = await html('/journal/alternatives/');
  assert.match(en, /cms-editorial-cover"><img [^>]+alt="Workflow &lt;overview&gt;"/);
  assert.doesNotMatch(en, /og:image:alt|hero-v2\.webp/);
  assert.match(en, /filler\.webp" alt=""/);
  assert.match(en, /texture\.webp" alt=""/);
  assert.match(en, /rows\.webp" alt="Rows with &quot;review&quot; &amp; &lt;approval&gt;"/);
  const fa = await html('/fa-ir/journal/alternatives/');
  assert.match(fa, /og:image:alt" content="صفحهٔ کنترل «درخواست‌ها»"/);
  assert.match(fa, /cms-editorial-cover"><img [^>]+alt="صفحهٔ کنترل «درخواست‌ها»"/);
  assert.match(fa, /example\.webp" alt="صفحهٔ اصلی"/);
  assert.match(fa, /intentional\.webp" alt=""/);
  assert.match(fa, /fallback\.webp" alt="Approval details"/);
  const decorative = await html('/fa-ir/journal/decorative/');
  assert.match(decorative, /cms-editorial-cover"><img [^>]+alt=""/);
  assert.doesNotMatch(decorative, /og:image:alt/);
  assert.match(await html('/journal/legacy-blank/'), /cms-editorial-cover"><img [^>]+alt=""/);
  assert.match(await html('/journal/informative/'), /cms-editorial-cover"><img [^>]+alt="Workflow &lt;overview&gt;"/);
});

test('new published article uses trusted Journal shell and only relevant published localized cards',async()=>{
 const {readFileSync}=require('node:fs');const {journalShell,matchEditorialPath}=await modulePromise;
 const template=readFileSync(require('node:path').join(__dirname,'../journal/start-with-the-process/index.html'),'utf8');
 const record={...live,title:'Pilot $& test',tags:['automation'],localizations:{fa:{title:'یادداشت فارسی',summary:'خلاصه',body:'متن'}}};
 const page={...matchEditorialPath('/fa-ir/journal/pilot/'),origin:'https://helloyasin.com'};
 const rows=[{kind:'articles',slug:'pilot',data:record},{kind:'articles',slug:'related',data:{...record,localizations:{fa:{title:'مقاله مرتبط'}},tags:['automation']}},{kind:'articles',slug:'draft',data:null},{kind:'articles',slug:'disabled',data:{...record,enabled:false}},{kind:'articles',slug:'english-only',data:{title:'English only',tags:['automation']}},{kind:'articles',slug:'unrelated',data:{...record,tags:['other']}}];
 const html=journalShell(template,record,page,rows);
 assert.match(html,/<footer class="ys-footer"/);assert.match(html,/portfolio-nav\.js/);assert.match(html,/<h1>یادداشت فارسی<\/h1>/);
 assert.match(html,/href="\/fa-ir\/journal\/related\/"/);assert.doesNotMatch(html,/journal\/(?:draft|disabled|english-only|unrelated|start-with-the-process)\//);
 assert.match(html,/rel="canonical" href="https:\/\/helloyasin\.com\/fa-ir\/journal\/pilot\/"/);assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1);
 const en=journalShell(template,record,{...matchEditorialPath('/journal/pilot/'),origin:'https://helloyasin.com'},[]);assert.match(en,/<h1>Pilot \$&amp; test<\/h1>/);assert.doesNotMatch(en,/journal-section/);
});

test('public request renders published CMS article inside legacy shell without revealing drafts',async()=>{
 const {editorialResponse}=await modulePromise;const {readFileSync}=require('node:fs');const template=readFileSync(require('node:path').join(__dirname,'../journal/start-with-the-process/index.html'),'utf8');
 const published={...live,title:'Public fixture',tags:['AI'],structuredBody:{version:1,blocks:[{id:'x',type:'chart',title:'Example',text:'Manual: 12\nAI: 8'}]}};
 const env={SITE_ORIGIN:'https://helloyasin.com',DB:{prepare(){return {bind(kind,slug){return {first:async()=>slug==='public-fixture'?{data:JSON.stringify(published)}:null}},all:async()=>({results:[{kind:'articles',slug:'public-fixture',data:JSON.stringify(published)},{kind:'articles',slug:'private-draft',data:null}]})}}},ASSETS:{fetch:async req=>new URL(req.url).pathname==='/journal/start-with-the-process/'?new Response(template,{headers:{'content-type':'text/html'}}):new Response(null,{status:404})}};
 const response=await editorialResponse(new Request('https://helloyasin.com/journal/public-fixture/'),env);const html=await response.text();
 assert.match(html,/<h1>Public fixture<\/h1>/);assert.match(html,/<footer class="ys-footer"/);assert.match(html,/data-ys-chart/);assert.doesNotMatch(html,/private-draft|Start with the process\./);
 assert.equal(await editorialResponse(new Request('https://helloyasin.com/journal/private-draft/'),env),null);
});

test('approved Journal pilot artwork fills missing covers without replacing authored CMS images', async () => {
 const {journalShell,matchEditorialPath}=await modulePromise;
 const template=require('node:fs').readFileSync(require('node:path').join(__dirname,'../journal/start-with-the-process/index.html'),'utf8');
 const record={...live,title:'Pilot article',cover:'',coverAlt:'',tags:['automation']};
 const page={...matchEditorialPath('/journal/ai-workflow-automation-pilot/'),origin:'https://helloyasin.com'};
 const html=journalShell(template,record,page,[{kind:'articles',slug:'ai-workflow-interactive-studio-demo',data:{...record,title:'Interactive demo'}}]);
 assert.match(html,/og:image" content="https:\/\/helloyasin\.com\/journal\/assets\/pilot-without-disruption\.webp"/);
 assert.match(html,/pilot-without-disruption-480\.webp 480w/);
 assert.match(html,/Three YS clouds collaborating at a controlled automation pilot station/);
 assert.match(html,/interactive-demo-960\.webp 960w/);
 assert.match(html,/class="journal-cover" data-ys-cover/);
 assert.match(html,/class="journal-card" data-cms-slug="ai-workflow-interactive-studio-demo"/);
 assert.match(html,/class="journal-tags"><span data-cms-category-label>Workflow automation<\/span><small>1 min read<\/small>/);
 assert.match(html,/class="journal-byline"><div><img src="\/sidefolio\/dist\/assets\/yasin-sarveghad.webp" alt="" width="38" height="38" loading="lazy"><span><small>Written by<\/small>Yasin Sarveghad<\/span><\/div><span aria-hidden="true">↗<\/span>/);

 assert.equal(record.cover,'');
 const custom=journalShell(template,{...record,cover:live.cover,coverAlt:'Authored cover'},page,[]);
 assert.match(custom,/Authored cover/);assert.doesNotMatch(custom,/pilot-without-disruption\.webp/);
 const other=journalShell(template,record,{...page,slug:'unknown-article'},[]);
 assert.doesNotMatch(other,/pilot-without-disruption|interactive-demo/);
});

test('all Journal cover sizes match the approved five article slugs', async()=>{
 const {journalCover,journalCoverVariants}=await import('../journal/cover-art.mjs');
 const {existsSync}=require('node:fs');const path=require('node:path');
 for(const slug of ['start-with-the-process','connect-with-intention','make-the-next-step-clear','ai-workflow-automation-pilot','ai-workflow-interactive-studio-demo']){
  const art=journalCoverVariants(journalCover(slug).src);
  assert.equal(art.width,1440);assert.equal(art.height,960);
  for(const src of art.srcset.split(', ').map(s=>s.split(' ')[0])) assert.ok(existsSync(path.join(__dirname,'..',src)),src);
 }
 assert.equal(journalCover('not-a-known-article'),null);
});

test('localized approved Journal fallback and social image description match the same reviewed artwork without overriding custom covers',async()=>{
 const {journalShell,matchEditorialPath}=await modulePromise;
 const {journalCover}=await import('../journal/cover-art.mjs');
 const template=require('node:fs').readFileSync(require('node:path').join(__dirname,'../journal/start-with-the-process/index.html'),'utf8');
 const slug='start-with-the-process', page={...matchEditorialPath('/fa-ir/journal/'+slug+'/'),origin:'https://helloyasin.com'};
 const record={...live,cover:'',coverAlt:'',localizations:{fa:{title:'عنوان فارسی',summary:'خلاصه فارسی'}}};
 const html=journalShell(template,record,page);
 const alt=journalCover(slug,'fa').alt;
 assert.ok(html.includes('alt="'+alt+'"'));
 assert.ok(html.includes('property="og:image:alt" content="'+alt+'"'));
 assert.equal(record.localizations.fa.coverAlt,undefined);
 const authored=journalShell(template,{...record,localizations:{fa:{title:'عنوان فارسی',cover:live.cover,coverAlt:'شرح تصویر انتخابی نویسنده'}}},page);
 assert.match(authored,/alt="شرح تصویر انتخابی نویسنده"/);
 assert.doesNotMatch(authored,/سه شخصیت ابری نمودار گردش/);
});

test('fresh CMS article shell preserves the approved regional navigation, locale and current article identity', async () => {
 const {readFileSync}=require('node:fs'), {join}=require('node:path'), {runInNewContext}=require('node:vm');
 const {editorialResponse}=await modulePromise;
 const read=path=>readFileSync(join(__dirname,'..',path),'utf8');
 const cases=[['en-us','en','Work'],['fa-ir','fa','نمونه‌کارها'],['es-es','es','Proyectos'],['de-de','de','Projekte'],['ar-ae','ar','الأعمال'],['zh-cn','zh-cn','精选作品'],['zh-tw','zh-tw','精選作品'],['es-mx','es','Proyectos']];
 const record={...live,title:'New CMS nav test',seoTitle:'New article SEO',localizations:Object.fromEntries(cases.filter(x=>x[1]!=='en').map(([,lang])=>[lang,{title:'Translated '+lang,body:'## Decision',seoTitle:'SEO '+lang}]))};
 for (const [market,language,work] of cases) {
  const path=(market==='en-us'?'':'/'+market)+'/journal/new-cms-nav-test/';
  const expectedMarket=market.replace(/-([a-z]{2})$/,(_,part)=>'-'+part.toUpperCase());
  const requests=[];
  const template=read('dist/'+market+'/journal/start-with-the-process/index.html');
  const env={SITE_ORIGIN:'https://helloyasin.com',DB:{prepare(){return{bind(){return{first:async()=>({data:JSON.stringify(record)})}},all:async()=>({results:[]})}}},ASSETS:{fetch:async req=>{const requested=new URL(req.url).pathname;requests.push(requested);return requested==='/'+market+'/journal/start-with-the-process/'?new Response(template,{headers:{'content-type':'text/html'}}):new Response(null,{status:404})}}};
  const response=await editorialResponse(new Request('https://helloyasin.com'+path),env), html=await response.text();
  assert.equal(response.status,200,market);assert.deepEqual(requests,[path,'/'+market+'/journal/start-with-the-process/']);
  assert.match(html,new RegExp('<html lang="'+expectedMarket+'" dir="'+(['fa','ar'].includes(language)?'rtl':'ltr')+'"'));
  const configScript=html.match(/<script>(window\.PortfolioRegional=\{[\s\S]*?\};)<\/script>/)[1];
  assert.equal((html.match(/window\.PortfolioRegional=/g)||[]).length,1,market);
  assert.ok(html.indexOf(configScript)<html.indexOf('/locales/shared-locale-bootstrap.js'),market);
  assert.ok(html.indexOf('/locales/shared-locale-bootstrap.js')<html.indexOf('/concept-02/shell-context.js'),market);
  assert.match(html,/\/locales\/shared-locale-ui\.mjs\?v=5/);
  assert.doesNotMatch(configScript,/start-with-the-process/);
  const context={window:{dispatchEvent(){}},document:{documentElement:{lang:expectedMarket,dir:['fa','ar'].includes(language)?'rtl':'ltr',dataset:{},style:{}},body:{classList:{toggle(){}}},querySelectorAll:()=>[],addEventListener(){}},location:{search:''},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),CustomEvent:class {}};
  runInNewContext(configScript,context);
  const regional=context.window.PortfolioRegional;
  assert.equal(regional.code,expectedMarket);assert.equal(regional.language,language);assert.equal(regional.path,'journal/new-cms-nav-test');assert.equal(regional.route,'blog');assert.equal(regional.title,language==='en'?'New article SEO':'SEO '+language);
  if(regional.stringsAsset)runInNewContext(read('dist'+regional.stringsAsset),context);
  runInNewContext(read('locales/shared-locale-bootstrap.js'),context);
  runInNewContext(read('concept-02/shell-context.js'),context);
  assert.equal(context.document.documentElement.lang,language==='fa'?'fa':expectedMarket,market);
  assert.equal(context.document.documentElement.dir,['fa','ar'].includes(language)?'rtl':'ltr',market);
  assert.equal(regional.t('Work'),work,market);assert.equal(regional.href('journal'),'/'+market+'/journal/');
  assert.equal(regional.href(regional.path),'/'+market+'/journal/new-cms-nav-test/');
  assert.equal(context.window.PortfolioTheme.current,'light');
 }
});
