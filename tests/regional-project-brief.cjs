const assert = require('node:assert/strict');
const test = require('node:test');

const runtime = import('../locales/project-brief.mjs');
const modes = import('../locales/markets.mjs');

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

function control(properties = {}) {
  const callbacks = new Map();
  return {
    value: '',
    maxLength: 2400,
    textContent: '',
    addEventListener: (name, run) => callbacks.set(name, run),
    async emit(name) {
      const event = {prevented: false, preventDefault() { this.prevented = true; }};
      await callbacks.get(name)?.(event);
      return event;
    },
    focus() { this.focused = true; },
    select() { this.selected = true; },
    removeAttribute(name) { delete this[name]; },
    ...properties,
  };
}

function makeView(search = '', sessionStorage = storage(), localStorage = storage()) {
  const view = {location: {search}, sessionStorage, localStorage, copied: ''};
  view.navigator = {clipboard: {writeText: async value => { view.copied = value; }}};
  return view;
}

function makeForm(selector, code, data, view) {
  const fields = {
    name: control({maxLength: 100}),
    email: control({maxLength: 180}),
    details: control(),
    service: control({options: [{value: '', textContent: '—'}, {value: 'dashboards', textContent: data.dashboards}]}),
    license: control({value: 'personal'}),
    setup: control({value: 'template'}),
  };
  const buttons = {
    '[data-product-context]': control({hidden: true}),
    '[data-action-button]': control({disabled: true}),
    '[data-draft]': control({hidden: true}),
    '[data-draft-text]': control(),
    '[data-draft-link]': control(),
    '[data-draft-status]': control(),
    '[data-copy-draft]': control(),
    '[data-order-status]': control(),
  };
  const form = control({
    dataset: data,
    valid: true,
    checkValidity() { return this.valid; },
    elements: {namedItem: name => fields[name] ?? null},
    querySelector: node => buttons[node],
  });
  const root = {querySelector: query => query === selector ? form : null, documentElement: {dataset: {market: code}}, defaultView: view};
  return {root, form, fields, buttons};
}

function requestCopy(pack) {
  return {
    mailbox: 'design@example.test',
    title: pack.request.title,
    regionLabel: pack.ui.market,
    projectLabel: pack.ui.project,
    serviceLabel: pack.request.service,
    dashboards: pack.services.dashboards.name,
    nameLabel: pack.request.name,
    emailLabel: pack.request.email,
    detailsLabel: pack.request.details,
    status: pack.request.status,
    copied: pack.request.copied,
    products: '{"aspectly-pro":"Aspectly Pro"}',
  };
}

test('forms create valid localized email drafts and copy Unicode text in all markets', async () => {
  const {markets} = await modes;
  const {mountProjectBrief} = await runtime;
  for (const {code, language} of markets) {
    const {default: pack} = await import('../locales/content/' + language + '.mjs');
    const data = requestCopy(pack);
    const view = makeView('?service=dashboards');
    const {root, form, fields, buttons} = makeForm('[data-request]', code, data, view);
    mountProjectBrief(root);
    assert.equal(fields.service.value, 'dashboards', code);
    assert.equal(buttons['[data-action-button]'].disabled, false, code);

    form.valid = false;
    assert.equal((await form.emit('submit')).prevented, true, code);
    assert.equal(buttons['[data-draft]'].hidden, true, code);
    assert.equal(buttons['[data-draft-link]'].href, undefined, code);

    form.valid = true;
    fields.name.value = ' Example 客戶 ';
    fields.email.value = 'design+sample@example.test';
    fields.details.value = 'سلام & C++\n測試';
    assert.equal((await form.emit('submit')).prevented, true, code);
    const url = new URL(buttons['[data-draft-link]'].href);
    assert.equal(url.protocol, 'mailto:', code);
    assert.equal(url.pathname, 'design@example.test', code);
    assert.equal(url.searchParams.get('subject'), '[' + code + '] ' + data.title, code);
    const body = url.searchParams.get('body');
    assert.ok(body.includes(data.regionLabel + ': ' + code), code);
    assert.ok(body.includes(data.serviceLabel + ': ' + pack.services.dashboards.name), code);
    assert.ok(body.includes(data.nameLabel + ': Example 客戶'), code);
    assert.ok(body.includes(data.emailLabel + ': design+sample@example.test'), code);
    assert.ok(body.includes(data.detailsLabel + ': سلام & C++\r\n測試'), code);
    assert.equal(buttons['[data-draft]'].hidden, false, code);
    assert.equal(buttons['[data-draft-link]'].focused, true, code);
    assert.equal(buttons['[data-draft-status]'].textContent, data.status, code);
    await buttons['[data-copy-draft]'].emit('click');
    assert.equal(view.copied, buttons['[data-draft-text]'].value, code);
    assert.equal(buttons['[data-draft-status]'].textContent, data.copied, code);
    await form.emit('input');
    assert.equal(buttons['[data-draft]'].hidden, true, code);
    assert.equal(buttons['[data-draft-link]'].href, undefined, code);
  }
});

test('a locale switch retains a same-tab brief, while a new tab has no contact details', async () => {
  const {default: english} = await import('../locales/content/en.mjs');
  const {default: arabic} = await import('../locales/content/ar.mjs');
  const {mountProjectBrief} = await runtime;
  const view = makeView('?product=aspectly-pro');
  const first = makeForm('[data-request]', 'en-US', requestCopy(english), view);
  mountProjectBrief(first.root);
  assert.equal(first.buttons['[data-product-context]'].textContent, 'Aspectly Pro');
  first.fields.name.value = 'Example';
  first.fields.email.value = 'example@example.test';
  first.fields.details.value = 'Retail website across locales';
  await first.form.emit('input');
  const translatedView = makeView('', view.sessionStorage, view.localStorage);
  const translated = makeForm('[data-request]', 'ar-AE', requestCopy(arabic), translatedView);
  mountProjectBrief(translated.root);
  assert.equal(translated.fields.email.value, 'example@example.test');
  assert.equal(translated.fields.details.value, 'Retail website across locales');
  assert.equal(translated.buttons['[data-product-context]'].textContent, 'Aspectly Pro');
  await translated.form.emit('submit');
  const translatedBody = new URL(translated.buttons['[data-draft-link]'].href).searchParams.get('body');
  assert.ok(translatedBody.includes(arabic.ui.project + ': Aspectly Pro'));

  const newTab = makeView('?product=constructor&service=bad-value', storage(), view.localStorage);
  const fresh = makeForm('[data-request]', 'en-US', requestCopy(english), newTab);
  mountProjectBrief(fresh.root);
  assert.equal(fresh.fields.email.value, '');
  assert.equal(fresh.fields.service.value, '');
  assert.equal(fresh.buttons['[data-product-context]'].hidden, true);
});

test('email drafts still work with storage disabled and clipboard failure makes text selectable', async () => {
  const {default: english} = await import('../locales/content/en.mjs');
  const {mountProjectBrief} = await runtime;
  const denied = {getItem() { throw new Error('Disabled'); }, setItem() { throw new Error('Disabled'); }};
  const view = makeView('?service=dashboards', denied, denied);
  view.navigator.clipboard.writeText = async () => { throw new Error('Disabled'); };
  const {root, form, fields, buttons} = makeForm('[data-request]', 'en-US', requestCopy(english), view);
  mountProjectBrief(root);
  fields.details.value = 'Sample';
  await form.emit('submit');
  assert.ok(buttons['[data-draft-link]'].href.includes('Sample'));
  await buttons['[data-copy-draft]'].emit('click');
  assert.equal(buttons['[data-draft-text]'].selected, true);
});

test('order preview persists only approved choices beyond the current tab', async () => {
  const {mountOrderPreview} = await runtime;
  const data = {product: 'aspectly-pro', saved: 'Saved', saveFailed: 'Unavailable'};
  const view = makeView();
  const {root, form, fields, buttons} = makeForm('[data-order]', 'de-CH', data, view);
  mountOrderPreview(root);
  assert.equal(buttons['[data-action-button]'].disabled, false);
  fields.license.value = 'studio';
  fields.setup.value = 'branding';
  fields.email.value = 'example@example.test';
  await form.emit('input');
  assert.equal(view.localStorage.getItem('yasin-regional-order-preview:aspectly-pro'), null);
  assert.equal((await form.emit('submit')).prevented, true);
  assert.equal(buttons['[data-order-status]'].textContent, 'Saved');
  assert.deepEqual(JSON.parse(view.localStorage.getItem('yasin-regional-order-preview:aspectly-pro')), {license: 'studio', setup: 'branding'});

  const fresh = makeView('', storage(), view.localStorage);
  const another = makeForm('[data-order]', 'es-ES', data, fresh);
  mountOrderPreview(another.root);
  assert.equal(another.fields.license.value, 'studio');
  assert.equal(another.fields.setup.value, 'branding');
  assert.equal(another.fields.email.value, '');

  view.localStorage.setItem = () => { throw new Error('Disabled'); };
  await form.emit('submit');
  assert.equal(buttons['[data-order-status]'].textContent, 'Unavailable');
});
