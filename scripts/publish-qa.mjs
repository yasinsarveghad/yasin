// Run on the final generated page (or an isolated browser-rendered preview), not a draft template.
// This is a deterministic gate; visual truth, translation quality and source rights require review.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const decode = value => String(value ?? '').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (all, token) => {
  if (token[0] !== '#') return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[token.toLowerCase()] ?? all;
  const code = token[1].toLowerCase() === 'x' ? parseInt(token.slice(2),16) : parseInt(token.slice(1),10);
  try { return String.fromCodePoint(code); } catch { return all; }
});
const tags = (html, name) => [...html.matchAll(new RegExp('<'+name+'\\b(?:[^<>"\']|"[^"]*"|\'[^\']*\')*>','gi'))].map(([tag])=>tag);
const attr = (tag, name) => {
  const match=new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i').exec(tag);
  return match ? decode(match[1] ?? match[2] ?? match[3]) : undefined;
};
const plain = value => decode(value).replace(/<[^>]+>/g,'').trim();
const generic = /^(?:image|photo|picture|screenshot|preview|placeholder|untitled|logo|cover|img[ _-]*\d*|تصویر|عکس|صورة|bild|imagen|图片|圖片)(?:[ ._-]*\d+)?$/iu;
const filename = /^(?:[^\s/]+\.(?:avif|gif|jpe?g|png|svg|webp)|[a-f0-9]{16,})$/i;
const explicitAlt = value => typeof value === 'string' && !!value.trim() && !generic.test(value.trim()) && !filename.test(value.trim());
const canonicalURL = input => {
  try { const url=new URL(input); return url.protocol==='https:'&&!url.username&&!url.password&&!url.hash ? url.href : ''; } catch { return ''; }
};
function imageURL(source, canonical) {
  try { const url=new URL(source,canonical); return url.protocol==='https:'&&!url.username&&!url.password ? url.href : ''; } catch { return ''; }
}
function languageMatches(alt, language) {
  // Only obvious script mismatches are mechanically rejected; proper nouns/UI labels may use other scripts.
  if (/^(fa|ar)(-|$)/i.test(language)) return /\p{Script=Arabic}/u.test(alt);
  if (/^zh(-|$)/i.test(language)) return /\p{Script=Han}/u.test(alt);
  return true;
}
export function checkPage(html,{url,documentURL=url,language,localized=false,indexable=true,review}={}) {
  const issues=[], images=[];
  const fail=(code,detail)=>issues.push({code,detail});
  const expected=canonicalURL(url);
  if (!expected) fail('EXPECTED_URL','Provide the intended absolute HTTPS canonical URL.');
  if (!language) fail('EXPECTED_LANGUAGE','Provide the intended document language.');
  const markup=String(html).replace(/<!--[\s\S]*?-->/g,'');
  const schemaBlocks=[...markup.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>attr('<script '+m[1]+'>','type')?.toLowerCase()==='application/ld+json');
  const body=markup.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const head=/<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(body)?.[1] ?? '';
  const htmlTag=tags(body,'html')[0]??'';
  const actualDocument=canonicalURL(documentURL);
  const declaredBase=tags(head,'base').map(tag=>attr(tag,'href')).filter(Boolean);
  const imageBase=declaredBase.length===1 ? imageURL(declaredBase[0],actualDocument) : actualDocument;
  if(!actualDocument||declaredBase.length>1||!imageBase) fail('DOCUMENT_BASE','Provide the actual rendered document URL and at most one valid HTTPS base href.');
  const lang=attr(htmlTag,'lang')??'';
  if (language && lang.toLowerCase()!==language.toLowerCase()) fail('LANGUAGE',lang || 'missing lang');
  if (/^(fa|ar)(-|$)/i.test(language) && attr(htmlTag,'dir')!=='rtl') fail('DIRECTION','RTL document must declare dir=rtl.');
  const title=[...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (title.length!==1 || !plain(title[0]?.[1])) fail('TITLE','One nonempty title required.');
  const meta=tags(head,'meta'), links=tags(head,'link');
  const getMeta=(name,property='name')=>meta.filter(tag=>attr(tag,property)?.toLowerCase()===name.toLowerCase()).map(tag=>attr(tag,'content') ?? '');
  const desc=getMeta('description');
  if(desc.length!==1||!desc[0]?.trim()) fail('DESCRIPTION','One nonempty description required.');
  const canonical=links.filter(tag=>attr(tag,'rel')?.toLowerCase()==='canonical').map(tag=>attr(tag,'href'));
  if(canonical.length!==1||canonicalURL(canonical[0])!==expected) fail('CANONICAL',canonical.join(', ')||'missing canonical');
  const noindex=getMeta('robots').some(v=>/\bnoindex\b/i.test(v));
  if(indexable===noindex) fail('INDEXABILITY',indexable?'Unexpected noindex':'Expected explicit noindex.');
  const headings=[...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if(headings.length!==1 || !plain(headings[0]?.[1])) fail('H1','Exactly one nonempty main heading required.');
  const alternate=links.filter(tag=>attr(tag,'rel')?.toLowerCase()==='alternate'&&attr(tag,'hreflang'));
  const languages=alternate.map(tag=>attr(tag,'hreflang').toLowerCase());
  if(localized && (!languages.includes('x-default')||!languages.includes(String(language).toLowerCase()))) fail('HREFLANG','Missing current language or x-default from alternate language group.');
  if(new Set(languages).size!==languages.length || alternate.some(tag=>!canonicalURL(attr(tag,'href')))) fail('HREFLANG','Duplicate language or invalid HTTPS alternate URL.');
  if(indexable && !schemaBlocks.length) fail('SCHEMA','Provide relevant JSON-LD.');
  let parsed=0;
  for(const [, ,json] of schemaBlocks) {
    try {
      const doc=JSON.parse(json), list=Array.isArray(doc)?doc:[doc];
      if(!list.length||!list.some(v=>v&&typeof v==='object'&&(v['@type']||v['@graph']))) throw Error();
      for(const entry of list.flatMap(v=>Array.isArray(v?.['@graph'])?v['@graph']:[v])) {
        const types=Array.isArray(entry?.['@type'])?entry['@type']:[entry?.['@type']];
        if(!types.some(t=>['Article','BlogPosting','NewsArticle','WebPage','CollectionPage','Service'].includes(t))) continue;
        const entity=typeof entry.mainEntityOfPage==='string'?entry.mainEntityOfPage:entry.mainEntityOfPage?.['@id'];
        for(const value of [entry.url,entity].filter(Boolean)) if(canonicalURL(value)!==expected) fail('SCHEMA_CANONICAL','Main content JSON-LD references a different page.');
      }
      parsed++;
    }
    catch { fail('SCHEMA','Invalid JSON-LD or missing @type/@graph.'); }
  }
  const ogImage=getMeta('og:image','property'),ogAlt=getMeta('og:image:alt','property');
  if(ogImage.length) {
    if(ogImage.length!==1 || ogAlt.length!==1 || !explicitAlt(ogAlt[0])) fail('OG_IMAGE_ALT','One meaningful social image description required.');
    else if(!languageMatches(ogAlt[0],language)) fail('OG_ALT_LANGUAGE','Review social image description language.');
    images.push({source:ogImage[0],alt:ogAlt[0]??'',role:'social'});
  }
  for(const tag of tags(body,'img')) {
    const source=attr(tag,'src')??'',alt=attr(tag,'alt');
    if(alt===undefined) fail('IMG_ALT_MISSING',source);
    else if(alt.trim() && !explicitAlt(alt)) fail('IMG_ALT_FILLER',source);
    else if(alt.trim() && !languageMatches(alt,language)) fail('ALT_LANGUAGE_REVIEW',source);
    images.push({source,alt:alt??'',role:alt?.trim()?'informative':'decorative'});
  }
  for(const item of images) {
    const normalized=imageURL(item.source,imageBase);
    if(!normalized) fail('IMAGE_SOURCE',item.source||'missing image source');
    const attestation=review?.images?.find(entry=>imageURL(entry.source,imageBase)===normalized && entry.alt===item.alt && entry.role===item.role && entry.reviewed===true && typeof entry.evidence==='string'&&entry.evidence.trim());
    if(!attestation) fail('VISUAL_REVIEW_REQUIRED',item.role+' '+(item.source||'missing source'));
  }
  if(review?.reviewed!==true || !review?.reviewer || !review?.reviewedAt) fail('REVIEW_ATTESTATION','Record who inspected the actual images, their intended roles, language and sources, and when. Never auto-approve descriptions.');
  return {pass:issues.length===0,issues,images,counts:{images:images.length,headings:headings.length,schema:parsed,alternates:alternate.length},limits:'Checks rendered HTML only; does not prove image semantics, asset availability, cross-locale reciprocal links, actual browser layout, Google indexing or AI citations.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [file,canonical,language,reviewFile,...flags]=process.argv.slice(2);
  if(!file||!canonical||!language||!reviewFile){console.error('Usage: node scripts/publish-qa.mjs <rendered.html> <expected canonical> <html lang> <review.json> [--localized] [--noindex] [--document-url=https://actual/route/]');process.exit(2);}
  const documentURL=flags.find(flag=>flag.startsWith('--document-url='))?.slice('--document-url='.length)??canonical;
  const result=checkPage(readFileSync(file,'utf8'),{url:canonical,documentURL,language,review:JSON.parse(readFileSync(reviewFile,'utf8')),localized:flags.includes('--localized'),indexable:!flags.includes('--noindex')});
  console.log(JSON.stringify(result,null,2));process.exitCode=result.pass?0:1;
}
