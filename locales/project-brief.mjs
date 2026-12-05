const briefKey = 'yasin-regional-project-brief';
const previewKey = product => 'yasin-regional-order-preview:' + product;
const contactFields = ['name', 'email', 'details'];

function storedRecord(view, storage, key) {
  try {
    return JSON.parse(view[storage].getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function saveRecord(view, storage, key, record) {
  try {
    view[storage].setItem(key, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

function fieldValue(form, name) {
  return form.elements.namedItem(name)?.value.trim() ?? '';
}

function restoreFields(form, draft) {
  for (const name of contactFields) {
    const input = form.elements.namedItem(name);
    if (input && typeof draft[name] === 'string') {
      input.value = input.maxLength >= 0 ? draft[name].slice(0, input.maxLength) : draft[name];
    }
  }
}

function readFields(form) {
  return Object.fromEntries(contactFields.map(name => [name, fieldValue(form, name)]));
}

function productsFor(form) {
  try {
    return JSON.parse(form.dataset.products) ?? {};
  } catch {
    return {};
  }
}

function makeMailDraft({productName, serviceName, values, regionCode, copy}) {
  const lines = [
    [copy.regionLabel, regionCode],
    [copy.projectLabel, productName],
    [copy.serviceLabel, serviceName],
    [copy.nameLabel, values.name],
    [copy.emailLabel, values.email],
    [copy.detailsLabel, values.details],
  ];
  const body = lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join('\n\n');
  const subject = encodeURIComponent(`[${regionCode}] ${copy.title}`);
  const encodedBody = encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
  return {body, href: `mailto:${copy.mailbox}?subject=${subject}&body=${encodedBody}`};
}

export function mountProjectBrief(root = document) {
  const form = root.querySelector('[data-request]');
  if (!form) return;

  const view = root.defaultView;
  const regionCode = root.documentElement.dataset.market;
  const parameters = new URLSearchParams(view.location.search);
  const service = form.elements.namedItem('service');
  const availableServices = new Map(Array.from(service.options, option => [option.value, option.textContent]));
  const products = productsFor(form);
  const saved = storedRecord(view, 'sessionStorage', briefKey);
  const requestedProduct = parameters.get('product');
  const requestedService = parameters.get('service');
  const validProduct = product => Object.hasOwn(products, product) && typeof products[product] === 'string';
  const fromProduct = validProduct(requestedProduct);
  const fromService = availableServices.has(requestedService);
  let product = '';
  if (fromProduct) product = requestedProduct;
  else if (!fromService && validProduct(saved.product)) product = saved.product;
  const productName = products[product] ?? '';
  const context = form.querySelector('[data-product-context]');
  const draft = form.querySelector('[data-draft]');
  const draftText = form.querySelector('[data-draft-text]');
  const draftLink = form.querySelector('[data-draft-link]');
  const status = form.querySelector('[data-draft-status]');
  const save = () => saveRecord(view, 'sessionStorage', briefKey, {...readFields(form), service: service.value, product});

  restoreFields(form, saved);
  if (fromService) service.value = requestedService;
  else if (!fromProduct && availableServices.has(saved.service)) service.value = saved.service;
  context.hidden = !productName;
  context.textContent = productName;
  form.querySelector('[data-action-button]').disabled = false;
  if (fromProduct || fromService) save();

  form.addEventListener('input', () => {
    draft.hidden = true;
    draftLink.removeAttribute('href');
    save();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) return;

    const values = readFields(form);
    const serviceName = service.value ? availableServices.get(service.value) : '';
    const message = makeMailDraft({productName, serviceName, values, regionCode, copy: form.dataset});
    draftText.value = message.body;
    draftLink.href = message.href;
    draft.hidden = false;
    status.textContent = form.dataset.status;
    save();
    draftLink.focus();
  });

  form.querySelector('[data-copy-draft]').addEventListener('click', async () => {
    try {
      await view.navigator.clipboard.writeText(draftText.value);
      status.textContent = form.dataset.copied;
    } catch {
      draftText.focus();
      draftText.select();
    }
  });
}

export function mountOrderPreview(root = document) {
  const form = root.querySelector('[data-order]');
  if (!form) return;

  const view = root.defaultView;
  const key = previewKey(form.dataset.product);
  const session = storedRecord(view, 'sessionStorage', key);
  const saved = storedRecord(view, 'localStorage', key);
  const license = form.elements.namedItem('license');
  const setup = form.elements.namedItem('setup');
  const status = form.querySelector('[data-order-status]');
  const remember = () => saveRecord(view, 'sessionStorage', key, {...readFields(form), license: license.value, setup: setup.value});

  restoreFields(form, session);
  if (['personal', 'studio'].includes(session.license ?? saved.license)) license.value = session.license ?? saved.license;
  if (['template', 'branding'].includes(session.setup ?? saved.setup)) setup.value = session.setup ?? saved.setup;
  form.querySelector('[data-action-button]').disabled = false;

  form.addEventListener('input', () => {
    status.textContent = '';
    remember();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) return;

    remember();
    const savedChoices = saveRecord(view, 'localStorage', key, {license: license.value, setup: setup.value});
    status.textContent = savedChoices ? form.dataset.saved : form.dataset.saveFailed;
  });
}
