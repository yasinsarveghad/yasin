const periods = [7, 30, 90];
const counts = new Intl.NumberFormat('en');
const percentages = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 1});
const dates = new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeZone: 'UTC'});
const languages = new Intl.DisplayNames(['en'], {type: 'language'});
const regions = new Intl.DisplayNames(['en'], {type: 'region'});

const sourceNames = new Map(Object.entries({
  google: 'Google', search: 'Other search', guide: 'Guides', social: 'Social', campaign: 'Campaign',
  direct: 'Direct', referral: 'Referral', site: 'Other site pages', unknown: 'Unknown'
}));
const requestNames = {message:'Connect', service:'Service', product:'Product'};
const topicNames = new Map(Object.entries({
  resume: 'Résumé or CV', blog: 'Blog', storefront: 'Online store', software: 'Software', other: 'Other searches'
}));
const reasonNames = new Map(Object.entries({
  budget: 'Budget', timing: 'Timing', scope: 'Scope', unresponsive: 'No response',
  'chose-other': 'Chose another option', other: 'Other reasons'
}));

function name(value) {
  const text = String(value || '').replace(/[-_]+/g, ' ');
  return text ? text[0].toUpperCase() + text.slice(1) : 'Unknown';
}

function languageName(locale) {
  if (!locale || locale === 'unknown') return 'Unknown';
  try {
    const {language, region} = new Intl.Locale(locale);
    const languageLabel = languages.of(language);
    return region ? `${languageLabel} · ${regions.of(region)}` : languageLabel;
  } catch {
    return name(locale);
  }
}

function amountLabel({currency, amount}) {
  return new Intl.NumberFormat('en', {
    style: 'currency', currency, currencyDisplay: 'code', minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(amount);
}

function rateLabel(part, total, step) {
  return total > 0 ? `${percentages.format(part / total)} of ${step}` : `Rate unavailable without ${step}`;
}

export function mountGrowth({root, request, catalogItems, requireSession}) {
  const doc = root.ownerDocument;
  const el = (tag, className, value) => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  let days = 30;
  let activeRequest;
  let view;

  function panel(id, title, description) {
    const section = el('section', 'surface growth-panel');
    const heading = el('h2', '', title);
    heading.id = id;
    section.setAttribute('aria-labelledby', id);
    section.append(heading);
    if (description) section.append(el('p', 'growth-note', description));
    return section;
  }

  function facts(facts, className = '') {
    const list = el('dl', className);
    for (const [label, value, note] of facts) {
      const item = el('div');
      const detail = el('dd', '', value);
      if (note) detail.append(el('span', 'growth-rate', note));
      item.append(el('dt', '', label), detail);
      list.append(item);
    }
    return list;
  }

  function table(section, columns, rows, stacked = false) {
    const table = el('table', stacked ? 'growth-table growth-table--products' : 'growth-table');
    const head = el('thead');
    const headers = el('tr');
    table.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
    table.setAttribute('role', 'table');
    head.setAttribute('role', 'rowgroup');
    headers.setAttribute('role', 'row');
    for (const label of columns) {
      const column = el('th', '', label);
      column.scope = 'col';
      column.setAttribute('role', 'columnheader');
      headers.append(column);
    }
    head.append(headers);
    const body = el('tbody');
    body.setAttribute('role', 'rowgroup');
    for (const [label, ...values] of rows) {
      const row = el('tr');
      row.setAttribute('role', 'row');
      const heading = el('th', '', label);
      heading.scope = 'row';
      heading.setAttribute('role', 'rowheader');
      row.append(heading);
      values.forEach((value, index) => {
        const cell = el('td');
        cell.setAttribute('role', 'cell');
        if (stacked) {
          const caption = el('span', 'growth-mobile-label', columns[index + 1]);
          caption.setAttribute('aria-hidden', 'true');
          cell.append(caption);
        }
        cell.append(typeof value === 'string' ? el('span', '', value) : value);
        row.append(cell);
      });
      body.append(row);
    }
    table.append(head, body);
    section.append(table);
  }

  function appendEmpty(section, message) {
    section.append(el('p', 'growth-empty', message));
  }

  function amountList(amounts) {
    if (!amounts.length) return el('span', 'growth-note', 'None recorded');
    const list = el('ul', 'growth-amounts');
    for (const value of amounts) list.append(el('li', '', amountLabel(value)));
    return list;
  }

  function trafficBreakdown(id, title, dimension, rows, label) {
    const section = panel(id, title);
    if (rows.length) {
      table(section, [dimension, 'Views', 'Starts', 'Requests'], rows.map(row => [
        label(row[dimension.toLowerCase()]), counts.format(row.views), counts.format(row.starts), counts.format(row.requests)
      ]));
    } else appendEmpty(section, 'No activity recorded for this period.');
    return section;
  }

  function acquisitionPanels({kinds, sources, landings}) {
    const summary = panel('growth-acquisition', 'Website requests',
      'Requests submitted in this period. Confirmed and paid show their current status.');
    const segments = [
      [summary, 'Form', kinds, row => requestNames[row.kind] || name(row.kind)],
      [panel('growth-request-sources', 'Requests by source'), 'Source', sources,
        row => `${sourceNames.get(row.source) || name(row.source)} · ${requestNames[row.kind]}`],
      [panel('growth-request-landings', 'Top landing pages'), 'First page', landings,
        row => `${row.path || 'Unknown'} · ${requestNames[row.kind]}`],
    ];
    for (const [section, column, rows, label] of segments) {
      if (!rows.length) appendEmpty(section, 'No website requests were recorded for this period.');
      else table(section, [column, 'Submitted', 'Confirmed', 'Paid'], rows.map(row => [
        label(row), counts.format(row.requests),
        row.kind === 'message' ? '—' : counts.format(row.confirmed),
        row.kind === 'message' ? '—' : counts.format(row.paid),
      ]), true);
    }
    return segments.map(([section]) => section);
  }

  function render(data, products) {
    const productNames = new Map(products.filter(record => record.kind === 'products').map(record => [
      record.slug, (record.published || record.base || record.draft)?.title
    ]));
    const totals = data.products.reduce((sum, product) => ({
      views: sum.views + product.views,
      starts: sum.starts + product.starts,
      requests: sum.requests + product.requests
    }), {views: 0, starts: 0, requests: 0});
    const summary = el('div', 'growth-summary');
    const funnel = panel('growth-funnel', 'Product funnel');
    funnel.append(facts([
      ['Product views', counts.format(totals.views)],
      ['Form starts', counts.format(totals.starts), rateLabel(totals.starts, totals.views, 'views')],
      ['Product requests', counts.format(totals.requests), rateLabel(totals.requests, totals.starts, 'starts')]
    ], 'growth-funnel'));
    const since = data.trackingSince ? new Date(data.trackingSince) : null;
    const tracking = since && Number.isFinite(since.getTime())
      ? `The earliest tracked activity was on ${dates.format(since)} (UTC).`
      : 'Product views and form starts are counted from when tracking is enabled.';
    funnel.append(el('p', 'growth-note growth-method',
      `${tracking} Earlier requests and receipts can already be included. Rates compare counts in the selected period, so requests can exceed starts.`));
    if (!totals.views) appendEmpty(funnel, 'No product views were tracked in this period.');

    const receipts = panel('growth-received', 'Recorded receipts', 'Product payments received in this period, grouped by currency.');
    receipts.append(amountList(data.received));
    summary.append(funnel, receipts);

    const productTable = panel('growth-products', 'By product');
    if (data.products.length) {
      table(productTable, ['Product', 'Views', 'Starts', 'Requests', 'Received'], data.products.map(product => [
        productNames.get(product.slug) || name(product.slug), counts.format(product.views), counts.format(product.starts),
        counts.format(product.requests), amountList(product.received)
      ]), true);
    } else appendEmpty(productTable, 'No product activity recorded for this period.');

    const traffic = el('div', 'growth-traffic');
    traffic.append(
      trafficBreakdown('growth-sources', 'Traffic sources', 'Source', data.sources, key => sourceNames.get(key) || name(key)),
      trafficBreakdown('growth-devices', 'Devices', 'Device', data.devices, name),
      trafficBreakdown('growth-locales', 'Site languages and regions', 'Locale', data.locales, languageName)
    );

    const followUp = el('div', 'growth-follow-up');
    const demand = panel('growth-demand', 'Searches with no results', 'Store search demand by topic.');
    if (data.topics.length) {
      demand.append(facts(data.topics.map(({topic, count}) => [topicNames.get(topic) || name(topic), counts.format(count)]), 'growth-tallies'));
    } else appendEmpty(demand, 'No searches without results were recorded.');

    const outcomes = panel('growth-outcomes', 'Why orders were cancelled', 'Reasons recorded for cancelled product orders.');
    if (data.outcomes.length) {
      outcomes.append(facts(data.outcomes.map(({reason, count}) => [reasonNames.get(reason) || name(reason), counts.format(count)]), 'growth-tallies'));
    } else appendEmpty(outcomes, 'No cancellation reasons were recorded.');

    const queue = panel('growth-queue', 'Product order queue', 'Current status across all dates.');
    queue.append(facts([
      ['New', counts.format(data.queue.new)], ['Waiting', counts.format(data.queue.waiting)],
      ['Overdue', counts.format(data.queue.overdue)]
    ], 'growth-tallies'));
    const openOrders = el('a', 'button button--quiet', 'Open orders');
    openOrders.href = '?section=orders';
    openOrders.dataset.adminNav = 'orders';
    queue.append(openOrders);
    followUp.append(demand, outcomes, queue);
    const acquisition = data.acquisition ? acquisitionPanels(data.acquisition) : [];
    view.results.replaceChildren(...acquisition, summary, productTable, traffic, followUp);
  }

  async function load() {
    activeRequest?.abort();
    const controller = new AbortController();
    activeRequest = controller;
    view.status.removeAttribute('data-error');
    view.status.classList.remove('sr-only');
    view.status.textContent = 'Loading growth data…';
    view.date.textContent = '';
    view.results.setAttribute('aria-busy', 'true');
    view.results.replaceChildren();
    for (const [period, button] of view.buttons) button.setAttribute('aria-pressed', String(period === days));
    try {
      const [data, products] = await Promise.all([
        request(`/operations/growth?days=${days}`, {signal: controller.signal}),
        Promise.resolve().then(() => catalogItems?.()).catch(() => [])
      ]);
      if (activeRequest !== controller) return;
      const range = dates.formatRange(new Date(data.from), new Date(data.to));
      render(data, Array.isArray(products) ? products : []);
      view.date.textContent = `${range} · UTC`;
      view.status.classList.add('sr-only');
      view.status.textContent = `Showing growth data for the last ${days} days.`;
    } catch (error) {
      if (activeRequest !== controller) return;
      if (error?.statusCode === 401 && await requireSession?.(error)) return;
      if (activeRequest !== controller) return;
      view.status.setAttribute('data-error', '');
      view.status.textContent = 'Growth data could not be loaded.';
      const retry = el('button', 'button button--quiet growth-retry', 'Retry');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        view.buttons.get(days).focus({preventScroll: true});
        void load();
      });
      view.results.replaceChildren(retry);
    } finally {
      if (activeRequest === controller) {
        view.results.removeAttribute('aria-busy');
        activeRequest = null;
      }
    }
  }

  function show() {
    if (!view) {
      const layout = el('div', 'growth-layout');
      const reportHeader = el('div', 'growth-header');
      const date = el('p', 'section-description');
      const selector = el('div', 'segment growth-periods');
      selector.setAttribute('role', 'group');
      selector.setAttribute('aria-label', 'Reporting period');
      const buttons = new Map();
      for (const period of periods) {
        const button = el('button', 'segment-item', `${period} days`);
        button.type = 'button';
        button.addEventListener('click', () => {
          if (days === period) return;
          days = period;
          void load();
        });
        buttons.set(period, button);
        selector.append(button);
      }
      reportHeader.append(date, selector);
      const status = el('p', 'form-status growth-status');
      status.setAttribute('role', 'status');
      const results = el('div', 'growth-results');
      layout.append(reportHeader, status, results);
      root.replaceChildren(layout);
      view = {status, date, results, buttons};
    }
    return load();
  }

  function hide() {
    activeRequest?.abort();
    activeRequest = null;
    view = null;
    root.replaceChildren();
  }

  return {show, hide};
}
