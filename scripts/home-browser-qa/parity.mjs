// Narrow optional Home-only response correction; fail closed on unexpected content.
// No external dependency, no fetch, no CMS access, no new routes.
const markets=new Set('ar-ae ar-kw ar-qa ar-sa de-at de-ch de-de en-ae en-au en-ca en-gb en-us es-ar es-cl es-co es-es es-mx fa-ir zh-cn zh-tw'.split(' '));
const oldTimelines=new Map(Object.entries({'motion-systems':'6 weeks','campaign-production':'6 weeks','template-design':'6 weeks','brand-kit-setup':'2 weeks','localization-at-scale':'6 weeks','team-onboarding':'1 week'}));
const marker='<script type="framer/handover" id="__framer__handoverData">';
const MAX_DOC=1_350_000;
const MAX_HANDOVER=75_000;
const MAX_BYTES=1_500_000;
const count=(s,v)=>{let n=0,i=-1;while((i=s.indexOf(v,i+1))!==-1)n++;return n;};
export function isHomeRoute(path){return /^\/[a-z]{2}-[a-z]{2}\/$/.test(path)&&markets.has(path.slice(1,-1));}
export function transformHome(input,pathname){
  if(typeof input!=='string'||input.length>MAX_DOC||!isHomeRoute(pathname))return null;
  try{
    if(count(input,marker)!==1||count(input,'id="services"')!==1||count(input,'portfolio-home-page.mjs?v=home-alt-2')!==1||!input.includes('<link rel="canonical" href="https://helloyasin.com'+pathname+'">'))return null;
    const from=input.indexOf(marker)+marker.length, to=input.indexOf('</script>',from);
    if(to<from||to-from>MAX_HANDOVER)return null;
    const raw=input.slice(from,to),table=JSON.parse(raw);
    // No formatting or unrelated handover values may change.
    if(!Array.isArray(table)||!Array.isArray(table[1])||JSON.stringify(table)!==raw)return null;
    const seen=new Set(),rows=[];
    for(let j=2;j<table[1].length;j+=2){
      const result=table[table[1][j]];if(!Array.isArray(result))return null;
      for(const index of result){
        const row=table[index];
        if(!row||typeof row!=='object'||!Number.isInteger(row.khqj1sUSP))continue;
        const slug=table[table[row.khqj1sUSP]?.value];
        const time=table[row.D9oXzPtDd];
        if(!oldTimelines.has(slug)||seen.has(slug)||time?.type!==14||table[time.value]!==oldTimelines.get(slug)||table[table[row.fZCXB2_TL]?.value]!=='By quote')return null;
        seen.add(slug);rows.push(row);
      }
    }
    if(seen.size!==oldTimelines.size)return null;
    const sectionStart=input.indexOf('id="services"'),sectionEnd=input.indexOf('</section>',sectionStart);
    if(sectionEnd<0||sectionEnd-sectionStart>200_000||!(sectionEnd<from||sectionStart>to))return null;
    const section=input.slice(sectionStart,sectionEnd);
    if(count(section,'>Starting price</p>')!==18||count(section,'>Starting at</p>')!==0||count(section,'>After scoping</p>')!==18||count(section,'>By quote</p>')!==18)return null;
    // Scope each correction to verified exact Home service block and handover.
    const newIndex=table.length;table.push('After scoping',{type:14,value:newIndex});
    for(const row of rows)row.D9oXzPtDd=newIndex+1;
    const segments=[{start:from,end:to,value:JSON.stringify(table)},{start:sectionStart,end:sectionEnd,value:section.replaceAll('>Starting price</p>','>Starting at</p>')}];
    const [first,second]=segments.sort((a,b)=>a.start-b.start);
    const output=input.slice(0,first.start)+first.value+input.slice(first.end,second.start)+second.value+input.slice(second.end);
    return output;
  }catch{return null;}
}
// Delegate remains authoritative; strip stale entity validators from a successfully changed body only.
// To keep rollback simple, no request mutation, no route registration or public cache manipulation.
// Conditional 304 responses pass through; a stale cached original may persist briefly until normal revalidation.
export async function applyHomeParity(request,response){
  const pathname=new URL(request.url).pathname;
  if(!['GET','HEAD'].includes(request.method)||!isHomeRoute(pathname)||response.status!==200||!/^text\/html\b/i.test(response.headers.get('content-type')??''))return response;
  if(response.headers.has('content-range')||request.headers.has('range'))return response;
  const len=response.headers.get('content-length');if(len&&(!/^\d+$/.test(len)||Number(len)>MAX_BYTES))return response;
  const entityHeaders=['content-length','content-encoding','etag','last-modified','content-md5','digest','content-digest','repr-digest','accept-ranges'];
  const responseHeaders=()=>{const headers=new Headers(response.headers);for(const name of entityHeaders)headers.delete(name);return headers;};
  // HEAD may omit payload-derived headers, as no corrected body is generated.
  if(request.method==='HEAD')return new Response(null,{status:response.status,statusText:response.statusText,headers:responseHeaders()});
  // Unknown encoded length is normal; stream the clone with a strict decoded byte cap.
  try{
    const reader=response.clone().body?.getReader();if(!reader)return response;
    const decoder=new TextDecoder('utf-8',{fatal:true});let body='',bytes=0;
    for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BYTES){reader.cancel().catch(()=>{});return response;}body+=decoder.decode(value,{stream:true});if(body.length>MAX_DOC){reader.cancel().catch(()=>{});return response;}}
    body+=decoder.decode();
    const corrected=transformHome(body,pathname);if(corrected===null)return response;
    return new Response(corrected,{status:response.status,statusText:response.statusText,headers:responseHeaders()});
  }catch{return response;}
}
