const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = name => readFileSync(path.join(__dirname, '..', 'concept-02', name), 'utf8');
const css = source('home-process-contact.css');

test('the mobile Process timeline sizes the ruler, guides and duration bars together', () => {
  const home = source('home.html');
  const front = home.slice(home.indexOf('id="process-front"'), home.indexOf('id="process-playhead"'));
  assert.equal((front.match(/data-framer-name="Week"/g) || []).length, 6);
  assert.equal((front.match(/data-framer-name="Clip Slot"/g) || []).length, 4);

  const mobile = css.slice(css.indexOf('@media (max-width: 809px) {'), css.indexOf('@media (max-width: 539px) {'));
  const weekGrid = mobile.match(/#process-front :is\(([^)]+)\)\s*\{\s*grid-template-columns: repeat\(6, minmax\(0, 1fr\)\);/);
  assert.ok(weekGrid);
  for (const layer of ['Weeks', 'Lines', 'Clips']) {
    assert.ok(weekGrid[1].includes(`[data-framer-name="${layer}"]`));
  }
});

test('narrow Process rows put the phase above the timeline at full width', () => {
  const narrow = css.slice(css.indexOf('@media (max-width: 539px) {'));
  assert.match(narrow, /\[data-framer-name\^="Track"\]\s*\{\s*display: grid;\s*grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(narrow, /\[data-framer-name="Lane"\]\s*\{\s*width: 100%;/);
  assert.match(narrow, /#process-playhead\s*\{\s*left: var\(--process-gutter\);\s*height: 38px;\s*bottom: auto;/);
});
