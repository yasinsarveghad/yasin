const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const test = require('node:test');

const source = readFileSync(join(__dirname, '../concept-02/site-footer.mjs'), 'utf8')
  .split('\nrenderFooter();')[0].replace(/^import .*\n/, '');

function checkClearance({mobile, panelTop, footerBottom = 844, socialTop = 500, expanded, chatOpen}) {
  const flags = new Map();
  const rect = (top, bottom) => ({top, bottom, left: 20, right: 350, width: 330, height: bottom - top});
  const dock = {part: {contains: () => false, add() {}}, dataset: {expanded: String(expanded)}, getBoundingClientRect: () => rect(766, 832)};
  const kai = {
    hasAttribute: () => chatOpen,
    shadowRoot: {querySelector: () => ({getBoundingClientRect: () => rect(712, 764)})},
  };
  const panel = {getBoundingClientRect: () => rect(panelTop, footerBottom - 100)};
  const social = {getBoundingClientRect: () => rect(socialTop, socialTop + 44)};
  const footer = {getBoundingClientRect: () => rect(panelTop, footerBottom)};
  class Observer { observe() {} }
  runInNewContext(source + '\nfooterPanel = panel; socialRow = social; updateFooterClearance();', {
    ResizeObserver: Observer, MutationObserver: Observer, matchMedia: () => ({matches: mobile}),
    panel, social, window: {innerHeight: 844},
    document: {
      documentElement: {toggleAttribute: (name, value) => flags.set(name, value)},
      getElementById: id => id === 'yasin-companion' ? kai : null,
      querySelector: selector => selector === '[data-yasin-footer]' ? footer : dock,
    },
  });
  return ['data-footer-clears-dock', 'data-footer-clears-kai'].map(name => flags.get(name));
}

test('mobile controls stay hidden below the footer social row and return above the footer', () => {
  assert.deepEqual(checkClearance({mobile: true, panelTop: 835}), [true, true]);
  assert.deepEqual(checkClearance({mobile: true, panelTop: 230, socialTop: 554}), [true, true]);
  assert.deepEqual(checkClearance({mobile: true, panelTop: 850}), [false, false]);
});

test('footer clearance preserves open controls and desktop social overlap', () => {
  assert.deepEqual(checkClearance({mobile: true, panelTop: 230, expanded: true, chatOpen: true}), [false, false]);
  assert.deepEqual(checkClearance({mobile: false, panelTop: 230, socialTop: 554}), [false, false]);
  assert.deepEqual(checkClearance({mobile: false, panelTop: 230, socialTop: 750}), [true, true]);
});
