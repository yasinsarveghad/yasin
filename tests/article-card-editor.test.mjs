import {test} from 'node:test';import assert from 'node:assert/strict';
import {articleBlockEditor} from '../dashboard/ui/articles.js';import {BLOCK_TYPES,cleanArticleBlocks,renderArticleBlocks} from '../dashboard/ui/article-blocks.js';
let parseHTML;try{({parseHTML}=await import('../../ys-dom/node_modules/linkedom/worker.js'))}catch{}
test('card authoring, reorder, tones and chart data update the shared model',{skip:!parseHTML},()=>{
 const {document,Event}=parseHTML('<html><body></body></html>');const create=document.createElement.bind(document);
 // linkedom does not implement HTMLSelectElement.value as a writable property.
 document.createElement=(tag,...rest)=>{const el=create(tag,...rest);if(tag==='select')Object.defineProperty(el,'value',{value:'guide',writable:true,configurable:true});return el};
 let state;const view=articleBlockEditor(document,BLOCK_TYPES,{version:1,blocks:[]},x=>{state=x},'en');document.body.append(view);
 const click=name=>{const b=[...view.querySelectorAll('button')].find(x=>x.textContent===name&&!x.disabled);assert.ok(b,name);b.dispatchEvent(new Event('click'))};
 view.querySelector('select[aria-label="Card layout"]').value='comparison';click('Add card');assert.deepEqual(state.blocks.map(x=>x.type),['text','chart','table']);
 assert.equal(new Set(state.blocks.map(x=>x.card.id)).size,1);cleanArticleBlocks(state);
 const chart=view.querySelector('.article-chart-editor');const fields=[...chart.querySelectorAll('input')];assert.equal(fields.length,2);
 fields[0].value='Manual';fields[0].dispatchEvent(new Event('input'));fields[1].value='12';fields[1].dispatchEvent(new Event('input'));assert.deepEqual(state.blocks[1].points,[{label:'Manual',value:12}]);
 click('Add row');const more=[...view.querySelectorAll('.article-chart-editor input')];more[2].value='AI';more[2].dispatchEvent(new Event('input'));more[3].value='8';more[3].dispatchEvent(new Event('input'));
 assert.deepEqual(state.blocks[1].points,[{label:'Manual',value:12},{label:'AI',value:8}]);more[3].value='-1';more[3].dispatchEvent(new Event('input'));assert.equal(state.blocks[1].points[1].value,8,'invalid input does not overwrite valid chart');more[3].value='8';more[3].dispatchEvent(new Event('input'));assert.match(renderArticleBlocks(state),/ys-layout-comparison/);
 const tint=[...view.querySelectorAll('select')].find(s=>s.parentElement?.textContent.includes('Card tone'));tint.value='soft';tint.dispatchEvent(new Event('change'));assert.ok(state.blocks.every(x=>x.card.tint==='soft'));
 click('Duplicate card');assert.equal(state.blocks.length,6);assert.notEqual(state.blocks[0].card.id,state.blocks[3].card.id);assert.notEqual(state.blocks[0].id,state.blocks[3].id);cleanArticleBlocks(state);
 click('Move card down');assert.equal(state.blocks.length,6);cleanArticleBlocks(state);click('Remove card');assert.equal(state.blocks.length,3);cleanArticleBlocks(state);
 view.querySelector('select[aria-label="Card layout"]').value='guide';click('Add card');assert.deepEqual(state.blocks.slice(3).map(x=>x.type),['text','steps','callout']);view.querySelector('select[aria-label="Card layout"]').value='caseStudy';click('Add card');assert.deepEqual(state.blocks.slice(6).map(x=>x.type),['text','beforeAfter','metric']);cleanArticleBlocks(state);
 const fa=articleBlockEditor(document,BLOCK_TYPES,{version:1,blocks:[]},()=>{},'fa');assert.equal(fa.dir,'rtl');assert.match(fa.textContent,/افزودن کارت/);
});
