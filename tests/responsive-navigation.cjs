const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const {runInNewContext} = require('node:vm');

for (const script of ['concept-02/design.js', 'kaviyan-concept/portfolio-nav.js']) {
  test(`${script} keeps the glass dock targets usable with long translated labels`, () => {
    const source = readFileSync(join(__dirname, '..', script), 'utf8');
    const geometry = source.match(/^function liquidSlots\([^\n]*\{[\s\S]*?^\}/m)?.[0];
    assert.ok(geometry);
    const slotsFor = runInNewContext(`${geometry}\nliquidSlots`);

    for (const viewport of [320, 390, 768, 820, 1024, 1440]) {
      const dockWidth = Math.min(390, viewport - 28) - 2;
      for (const labelWidth of [32, 54, 80, 120, 160]) {
        for (const active of [0, 2, 4]) {
          const slots = slotsFor(dockWidth, 5, active, labelWidth);
          for (const [index, slot] of slots.entries()) {
            assert.ok(slot.width >= 44, `${viewport}px, slot ${index}, ${labelWidth}px label`);
            assert.ok(slot.left >= 6 - 0.001);
            assert.ok(slot.left + slot.width <= dockWidth - 6 + 0.001);
            if (index > 0) {
              const prior = slots[index - 1];
              assert.ok(slot.left - (prior.left + prior.width) >= 2 - 0.001);
            }
          }
        }
      }
    }
  });
}
