import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {journalPatch} from './journal-patch.mjs';
const template=readFileSync(new URL('../journal/start-with-the-process/index.html',import.meta.url),'utf8');
const record={title:'Fixture',body:'Sample',tags:['AI'],structuredBody:{version:1,blocks:[{id:'c',type:'chart',title:'Comparison',text:'Manual: 12\nAI: 8'}]}};
const env={SITE_ORIGIN:'https://helloyasin.com',ASSETS:{async fetch(req){return new URL(req.url).pathname==='/journal/start-with-the-process/'?new Response(template,{headers:{'content-type':'text/html'}}):new Response(null,{status:404})}},DB:{prepare(){return {bind(_kind,slug){return {first:async()=>slug==='fixture'?{data:JSON.stringify(record)}:null}},all:async()=>({results:[]})}}}};
test('only published Journal pages and chart script are intercepted',async()=>{
 const calls=[];const scheduled=()=>{};const base={scheduled,async fetch(req){calls.push(new URL(req.url).pathname);return new Response('baseline')}};const patch=journalPatch(base);
 assert.equal(patch.scheduled,scheduled);
 for(const [path,method] of [['/en-us/','GET'],['/en-us/services/','GET'],['/cms/content','GET'],['/cms/content','PUT'],['/journal/unknown/','GET']]){const res=await patch.fetch(new Request('https://helloyasin.com'+path,{method}),env,{});assert.equal(await res.text(),'baseline');}
 assert.deepEqual(calls,['/en-us/','/en-us/services/','/cms/content','/cms/content','/journal/unknown/']);
 const html=await (await patch.fetch(new Request('https://helloyasin.com/journal/fixture/'),env,{})).text();assert.match(html,/<footer class="ys-footer"/);assert.match(html,/data-ys-chart/);assert.doesNotMatch(html,/Start with the process\./);
 const script=await patch.fetch(new Request('https://helloyasin.com/cms/article-interactions.js'),env,{});assert.match(script.headers.get('content-type'),/javascript/);assert.match(await script.text(),/mountArticleCharts/);
});

test('article writes use the coordinated publication validator; other writes stay on the live handler',async()=>{
 const seen=[];
 const worker=journalPatch({fetch(){seen.push('live');return new Response('live')}},{async fetch(req){seen.push((await req.json()).kind);return new Response('studio')}});
 for(const kind of ['articles','services']){
  await worker.fetch(new Request('https://helloyasin.com/cms/content',{method:'PUT',body:JSON.stringify({kind})}),env,{});
 }
 assert.deepEqual(seen,['articles','live']);
});
test('Journal gallery keeps a readable no-script fallback and loads the reader without charts',async()=>{
 const data={title:'Gallery',body:'## First\n\nA sample',gallery:['/one.png','/two.png'],galleryAlt:['A < B','Two']};
 const fixture={...env,DB:{prepare(){return {bind(){return {first:async()=>({data:JSON.stringify(data)})}},all:async()=>({results:[]})}}}};
 const response=await journalPatch({}).fetch(new Request('https://helloyasin.com/journal/gallery/'),fixture,{});
 const html=await response.text();
 assert.match(html,/cms-editorial-gallery/);
 assert.match(html,/alt="A &lt; B"/);
 assert.match(html,/article-interactions\.js\?v=7/);
 assert.match(html,/object-fit:contain/);
});

test('reader only sends consented fixed events and never repeats a depth milestone',async()=>{
 const {runInNewContext}=await import('node:vm');
 const source=await (await journalPatch({}).fetch(new Request('https://helloyasin.com/cms/article-interactions.js'),env,{})).text();
 const listeners={},hits=[];let consent=false;
 const body={textContent:'sample',querySelectorAll:()=>[],addEventListener:(k,f)=>listeners[k]=f,getBoundingClientRect:()=>({height:1000,top:0})};
 const article={querySelector:()=>body,dispatchEvent(){}};
 const scope={document:{querySelector:()=>article,querySelectorAll:()=>[],createElement:()=>({setAttribute(){}})},CustomEvent:class{},navigator:{},matchMedia:()=>({matches:true}),location:new URL('https://helloyasin.com/journal/example/'),innerHeight:300,performance:{now:()=>1},setInterval:()=>1,requestAnimationFrame:f=>f(),addEventListener:(k,f)=>listeners[k]=f,zaraz:{consent:{getAll:()=>({tEtQ:consent})},track:(k,v)=>hits.push([k,{...v}])}};
 scope.window=scope;scope.document.defaultView=scope;
 runInNewContext(source,scope);
 const edit=()=>listeners.change({target:{closest:()=>true,value:'PRIVATE'}});
 edit();assert.equal(hits.length,0);consent=true;
 edit();scope.innerHeight=790;listeners.scroll();listeners.scroll();
 assert.deepEqual(hits,[['chart_interact',{action:'edit'}],['article_depth',{depth_percent:50}],['article_depth',{depth_percent:75}]]);
 consent=false;edit();consent=true;scope.navigator.globalPrivacyControl=true;edit();
 scope.navigator.globalPrivacyControl=false;scope.location=new URL('https://admin.helloyasin.com/journal/example/');edit();
 assert.equal(hits.length,3);
});

test('collection overlay adds only validated reading times while preserving baseline articles and unrelated data',async()=>{
 const baseline={items:[{kind:'articles',slug:'one',data:{title:'Title'}},{kind:'services',slug:'websites',data:{price:1500}}]};
 const legacy={async fetch(){return Response.json(baseline)}};
 const candidate={async fetch(){return Response.json({items:[{kind:'articles',slug:'one',data:{title:'Replacement',body:'private body',readMinutes:{en:4,fa:5,bad:7}}},{kind:'services',slug:'websites',data:{price:999}}]})}};
 const result=await (await journalPatch(legacy,candidate).fetch(new Request('https://helloyasin.com/cms/content'),env,{})).json();
 assert.deepEqual(result,{items:[{kind:'articles',slug:'one',data:{title:'Title',readMinutes:{en:4,fa:5}}},{kind:'services',slug:'websites',data:{price:1500}}]});
 });
