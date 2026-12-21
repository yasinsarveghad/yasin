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
