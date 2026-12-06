import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {renderArticleMarkdown} from '../ui/articles.js';

test('the dashboard module graph avoids syntax that stops Safari 15 at startup', async () => {
  for (const script of ['admin.js','articles.js','operations.js']) {
    const source = await readFile(new URL('../ui/' + script, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\(\?<[=!]/, script + ' includes regex lookbehind');
    assert.doesNotMatch(source, /Object\.hasOwn\(|\bstructuredClone\(/, script + ' requires unavailable browser APIs');
  }
});

function node(tag) {
  const children = [];
  return {
    localName:tag, children, textContent:'',
    append(...items) { children.push(...items); },
    setAttribute() {},
    createTHead() { const section = node('thead'); this.append(section); return section; },
    createTBody() { const section = node('tbody'); this.append(section); return section; },
    insertRow() { const row = node('tr'); this.append(row); return row; },
  };
}

test('the article preview preserves escaped pipes within Markdown table cells', () => {
  const preview = renderArticleMarkdown({createElement:node}, [
    '| Name | Value |',
    '| --- | --- |',
    '| فارسی \\| English | compare |',
  ].join('\n'), 'https://yasin.example');
  const table = preview.children[0].children[0];
  assert.equal(table.localName,'table');
  const [first, second] = table.children[1].children[0].children;
  assert.equal(first.children.join(''),'فارسی | English');
  assert.equal(second.children.join(''),'compare');
});
