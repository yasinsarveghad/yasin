const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const good='<html lang="fa-IR" dir="rtl"><head><title>نمونه</title><meta name="description" content="شرح مقاله"><link rel="canonical" href="https://example.test/fa-ir/journal/note/"><link rel="alternate" hreflang="fa-IR" href="https://example.test/fa-ir/journal/note/"><link rel="alternate" hreflang="x-default" href="https://example.test/journal/note/"><meta property="og:image" content="https://example.test/cover.webp"><meta property="og:image:alt" content="نمودار روند کار"><script type="application/ld+json">{"@context":"https://schema.org","@type":"Article"}</script></head><body><h1>نمونه</h1><img src="/cover.webp" alt="نمودار روند کار"><img src="/icon.svg" alt=""></body></html>';
const review={reviewed:true,reviewer:'Fixture reviewer',reviewedAt:'2026-12-31',images:[
 {source:'/cover.webp',alt:'نمودار روند کار',role:'informative',reviewed:true,evidence:'Synthetic fixture review'},
 {source:'/cover.webp',alt:'نمودار روند کار',role:'social',reviewed:true,evidence:'Synthetic fixture review'},
 {source:'/icon.svg',alt:'',role:'decorative',reviewed:true,evidence:'Adjacent label already communicates meaning'},
]};
const opts={url:'https://example.test/fa-ir/journal/note/',language:'fa-IR',localized:true,review};
test('new-page QA checks actual image review by source, role and exact alt, not filler or guesses',async()=>{
 const {checkPage}=await import('../scripts/publish-qa.mjs');
 assert.equal(checkPage(good,opts).pass,true);
 assert.equal(checkPage(good,{...opts,review:undefined}).pass,false);
 for(const [changed,code] of [
  [good.replace('alt=""',''),'IMG_ALT_MISSING'],
  [good.replace('alt="نمودار روند کار"','alt="image.webp"'),'IMG_ALT_FILLER'],
  [good.replace('alt="نمودار روند کار"','alt="A diagram"'),'ALT_LANGUAGE_REVIEW'],
  [good.replace('src="/cover.webp"','src="/different.webp"'),'VISUAL_REVIEW_REQUIRED'],
  [good.replace('<meta property="og:image:alt" content="نمودار روند کار">',''),'OG_IMAGE_ALT'],
  [good.replace('<h1>نمونه</h1>','<h2>نمونه</h2>'),'H1'],
  [good.replace('"@type":"Article"','broken'),'SCHEMA'],
  [good.replace('"@type":"Article"','"@type":"Article","url":"https://example.test/wrong/"'),'SCHEMA_CANONICAL'],
  [good.replace('dir="rtl"','dir="ltr"'),'DIRECTION'],
  [good.replace('hreflang="x-default"','hreflang="en-US"'),'HREFLANG'],
  [good.replace('rel="canonical"','rel="alternate"'),'CANONICAL'],
 ]) assert.ok(checkPage(changed,opts).issues.some(x=>x.code===code),code);
});
test('all three audited Journal image covers and social metadata are localized in checked-in static article and card snapshots',async()=>{
 const {journalCover,journalCoverVariants}=await import('../journal/cover-art.mjs');
 const slugs=['start-with-the-process','connect-with-intention','make-the-next-step-clear'];
 const markets=['en-us','en-ae','en-gb','en-ca','en-au','fa-ir','ar-ae','ar-sa','ar-qa','ar-kw','de-de','de-at','de-ch','es-es','es-ar','es-cl','es-co','es-mx','zh-cn','zh-tw'];
 for(const market of markets){
  for(const slug of slugs){
   const html=fs.readFileSync(path.join('dist',market,'journal',slug,'index.html'),'utf8');
   const art=journalCover(slug,market);
   assert.ok(html.includes('alt="'+art.alt+'"'),market+'/'+slug);
   assert.ok(html.includes('property="og:image:alt" content="'+art.alt+'"'),market+'/'+slug+' social');
   assert.equal(journalCoverVariants(art.src,market).alt,art.alt);
   assert.doesNotMatch(html,/A robotic hand and a human hand shaking|Two people passing a box|A hand holding a clear sphere/);
  }
  const html=fs.readFileSync(path.join('dist',market,'journal','index.html'),'utf8');
  for(const slug of slugs) assert.ok(html.includes('alt="'+journalCover(slug,market).alt+'"'),market+' Journal '+slug);
 }
});
