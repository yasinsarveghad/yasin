'use strict';

const assert = require('node:assert/strict');
const {readdirSync, readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function* htmlFiles(directory) {
  for (const entry of readdirSync(directory, {withFileTypes:true})) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

test('published markup explicitly describes each image or marks it decorative', () => {
  const missing = [];
  const filler = [];
  for (const file of htmlFiles('dist')) {
    const markup = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    for (const [image] of markup.matchAll(/<img\b(?:[^<>"']|"[^"]*"|'[^']*')*>/gi)) {
      const attribute = /\s+alt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(image);
      if (!attribute) missing.push(file + ' ' + image.slice(0,125));
      else {
        const value = (attribute[1] ?? attribute[2] ?? attribute[3]).trim();
        if (/^(?:image|photo|picture|placeholder|untitled|screenshot|preview|logo|img[ _-]*\d+)$/i.test(value) ||
          /^[\w.-]+\.(?:jpe?g|webp|png|svg|avif|gif)$/i.test(value)) filler.push(file + ' ' + value);
      }
    }
  }
  assert.deepEqual(missing, []);
  assert.deepEqual(filler, []);
});

test('CMS browser projection keeps per-image translations aligned and preserves intentional empty alt', async () => {
  const source = readFileSync('concept-02/cms-public.js', 'utf8');
  const window = {PortfolioRegional:{language:'fa'}, dispatchEvent(){}, addEventListener(){}};
  const document = {readyState:'complete',documentElement:{lang:'fa-IR'}};
  const data = {
    coverAlt:'A blue dashboard with activity charts', coverDecorative:true,
    gallery:['/assets/a.png','/assets/b.png','/assets/c.png'],
    galleryAlt:['English A','English B','English C'],
    localizations:{fa:{galleryAlt:['توضیح فارسی',null,'']}},
  };
  vm.runInNewContext(source,{window,document,location:{pathname:'/fa-ir/templates/'},AbortSignal,Event,
    fetch:async () => Response.json({items:[{kind:'products',slug:'example',data}]})});
  await window.YasinCMS.ready;
  const product = window.YasinCMS.document('products','example');
  assert.equal(product.coverAlt,'');
  assert.deepEqual(Array.from(product.galleryAlt),['توضیح فارسی','English B','']);
  assert.deepEqual(data.galleryAlt,['English A','English B','English C']);
});
