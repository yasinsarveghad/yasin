const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const cloneJson = value => JSON.parse(JSON.stringify(value));
const statusLabels = {
  new:'New', reviewing:'Reviewing', waiting:'Waiting', confirmed:'Confirmed',
  'in-progress':'In progress', completed:'Completed', cancelled:'Cancelled', archived:'Archived',
};
const paymentLabels = {
  'not-applicable':'Not applicable', unpaid:'Unpaid', pending:'Pending', partial:'Partial', paid:'Paid', refunded:'Refunded',
};
const outcomeLabels = {
  budget:'Budget', timing:'Timing', scope:'Scope', unresponsive:'No response', 'chose-other':'Chose another provider', other:'Other',
};
const kindLabels = {message:'Message', product:'Product order', service:'Service request'};
const formTypes = {text:'Short answer',textarea:'Long answer',select:'Single choice',checkbox:'Checkbox'};
const typeNames = {categories:'Categories',assignments:'Product assignments',forms:'Forms'};
const extraLabels = [
  ['labelAr','Arabic','ar'], ['labelEs','Spanish','es'], ['labelDe','German','de'],
  ['labelZh','Simplified Chinese','zh-CN'], ['labelZhTw','Traditional Chinese','zh-TW'],
];
const detailLabels = {
  delivery:'Delivery option', reference:'Project reference', brandCategory:'Business category',
  brandCountry:'Target country', brandSize:'Team size', brandGoal:'Business goal',
  brandPages:'Pages needed', brandAssetsStatus:'Copy and photo readiness', brandAudience:'Target audience',
  brandColors:'Brand colours', brandFont:'Preferred font', brandScope:'Project scope',
  layout:'Hero layout', density:'Products per row', showProducts:'Show products', headline:'Headline', cta:'Button label',
  storeName:'Store name', themeColor:'Accent colour', themeFont:'Typography', priceAtRequest:'Price at request',
};
const orderChoices = {
  license:{personal:'Personal',studio:'Studio'},
  setup:{self:'Self setup',brand:'Brand setup',template:'Self setup',branding:'Brand setup'},
  delivery:{standard:'Standard',priority:'Priority'},
  plan:{essential:'Essential',professional:'Professional',custom:'Custom'},
  brandCategory:{retail:'Retail & e-commerce',software:'Technology & software',services:'Professional services',creative:'Design & media',food:'Food & hospitality',health:'Health & wellness',education:'Education',manufacturing:'Manufacturing & industry',other:'Other'},
  brandSize:{solo:'Just me','2-10':'2–10 people','11-50':'11–50 people','51-200':'51–200 people','201+':'201+ people'},
  brandGoal:{sales:'Sell products',leads:'Get enquiries',showcase:'Showcase the brand'},
  brandAssetsStatus:{ready:'Ready to use',partial:'Some are ready',help:'I need help creating them'},
  brandScope:{identity:'Visual identity',homepage:'Homepage layout',catalog:'Product catalog',content:'Copy and imagery'},
  layout:{split:'Split',stack:'Stacked'},
  themeFont:{'system-ui':'System font'},
  intent:{collaboration:'Direct collaboration'},
};
// Stock choices from the service request forms. Other text is preserved.
const serviceChoices = {
  websites: {
    goal: { enquiries: 'Get enquiries', showcase: 'Showcase work', explain: 'Explain services' },
    scope: {
      pages: 'Service pages',
      contact: 'Contact form',
      portfolio: 'Portfolio',
      cms: 'Content editing',
      themes: 'Light and dark themes',
      localization: 'Multiple languages',
      integrations: 'Tool or data connections'
    }
  },
  'interface-design': {
    goal: { flow: 'Improve a user flow', launch: 'Design a new interface', refresh: 'Redesign an interface' },
    scope: {
      research: 'User flows',
      wireframes: 'Wireframes',
      components: 'Custom UI kit',
      prototype: 'Prototype'
    }
  },
  'ai-systems': {
    goal: { support: 'Support customers', team: 'Help my team', product: 'Add AI to a product' },
    scope: {
      knowledge: 'Knowledge sources',
      tools: 'Tool connections',
      review: 'Human approval',
      evaluation: 'Evaluation'
    }
  },
  dashboards: {
    goal: { visibility: 'Track operations', data: 'Bring data together', mvp: 'Build an admin panel' },
    scope: {
      views: 'Dashboard views',
      roles: 'Roles and access',
      data: 'Data integrations',
      prototype: 'Prototype',
      filters: 'Filters and detail views'
    }
  },
  software: {
    goal: {
      internal: 'Build an internal tool',
      customer: 'Launch a customer-facing product',
      replace: 'Replace a manual process'
    },
    scope: {
      workflow: 'Core workflows',
      roles: 'User roles',
      integrations: 'System connections',
      handoff: 'Setup and handover'
    }
  },
  'mobile-apps': {
    goal: {
      new: 'Launch a new app',
      website: 'Extend an existing website',
      improve: 'Improve a mobile experience'
    },
    scope: {
      ios: 'iOS',
      android: 'Android',
      backend: 'Connect existing systems',
      release: 'Release preparation'
    }
  },
  'technical-support': {
    goal: { bug: 'Fix a bug', speed: 'Improve performance', connection: 'Restore a connection' },
    scope: {
      form: 'Form or navigation',
      responsive: 'Layout or responsive behavior',
      integration: 'Integration',
      regression: 'Regression checks'
    }
  },
  motion: {
    goal: { guide: 'Guide users', feedback: 'Show feedback', transitions: 'Refine transitions' },
    scope: {
      states: 'Interaction states',
      screen: 'Page transitions',
      prototype: 'Motion prototype',
      handoff: 'Motion specs'
    }
  },
  automation: {
    goal: { repeat: 'Reduce manual work', sync: 'Sync tools', approval: 'Improve approvals' },
    scope: {
      triggers: 'Triggers and rules',
      tools: 'Tool connections',
      review: 'Human review',
      errors: 'Error handling'
    }
  },
  consulting: {
    goal: { process: 'Improve a process', scope: 'Define a project', options: 'Compare options' },
    scope: {
      mapping: 'Process mapping',
      workshop: 'Team workshop',
      roadmap: 'Roadmap',
      metrics: 'Success measures'
    }
  }
};
const dateFormat = new Intl.DateTimeFormat('en',{dateStyle:'medium',timeStyle:'short'});
const receiptDateFormat = new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'});
const identity = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const isIdentity = value => typeof value === 'string' && value.length <= 64 && identity.test(value);
const clean = value => String(value ?? '').trim();
const glyph = '↗';

function label(value) {
  if (hasOwn(detailLabels,value)) return detailLabels[value];
  const words = String(value).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]/g,' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function valueText(value) {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.map(valueText).filter(Boolean).join(', ');
  if (value && typeof value === 'object') {
    return Object.entries(value).map(([key,item]) => [label(key),valueText(item)].filter(Boolean).join(' · ')).join(' · ');
  }
  return value == null ? '' : String(value);
}

function detailValue(key,value,record) {
  if (Array.isArray(value)) return value.map(item=>detailValue(key,item,record)).filter(Boolean).join(', ');
  if (key === 'brandCountry' && typeof value === 'string' && /^[a-z]{2}$/i.test(value) && typeof Intl.DisplayNames === 'function') {
    return new Intl.DisplayNames('en',{type:'region',fallback:'none'}).of(value.toUpperCase()) || value;
  }
  if (key === 'priceAtRequest' && value && typeof value.amount === 'number' && Number.isFinite(value.amount) && value.amount >= 0 && /^[A-Z]{3}$/.test(value.currency)) {
    return new Intl.NumberFormat('en-US',{style:'currency',currency:value.currency,currencyDisplay:'code'}).format(value.amount);
  }
  const service = record.kind === 'service' && hasOwn(serviceChoices,record.slug) ? serviceChoices[record.slug] : null;
  const serviceChoice = service && hasOwn(service,key) ? service[key] : null;
  const choices = serviceChoice || (hasOwn(orderChoices,key) ? orderChoices[key] : null);
  if (typeof value === 'string' && choices && hasOwn(choices,value)) return choices[value];
  return valueText(value);
}

function dateText(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) ? dateFormat.format(date) : '';
}

function receiptDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10) === value ? date : null;
}

function moneyText(value) {
  if (!Number.isFinite(value?.amount) || !/^[A-Z]{3}$/.test(value.currency)) return '';
  return new Intl.NumberFormat('en',{style:'currency',currency:value.currency,currencyDisplay:'code',maximumFractionDigits:2}).format(value.amount);
}

export function mountOperations({root, request, create, focus, confirmChange, requireSession, catalogItems}) {
  let screen = '';
  let orderKind = 'product';
  let context = 0;
  let listLoad = 0;
  let detailLoad = 0;
  let records = [];
  let nextCursor = null;
  let filters = {status:'',q:''};
  let selected = null;
  let detailDirty = false;
  let busy = false;
  let settings = null;
  let settingsRevision = 0;
  let settingsDirty = false;
  let settingsTab = 'categories';
  let scope = 'product';
  let catalog = [];
  let nodes = {};

  const el = (tag,className = '',text = '',attrs = {},children = []) => create(tag,{className,text,attrs},children);
  const panel = (className,children = []) => el('section','surface ops-panel ' + className,'',{},children);

  function button(text,run,{primary = false, className = '', attrs = {}} = {}) {
    const control = el('button','button ' + (primary ? 'button--primary' : 'button--quiet') + ' ' + className,text,{type:'button',...attrs});
    if (run) control.addEventListener('click',run);
    return control;
  }

  function hint(node,message = '',error = false) {
    if (!node) return;
    node.textContent = message;
    node.toggleAttribute('data-error',error);
  }

  function liveStatus() {
    return el('p','form-status ops-status','',{role:'status','aria-live':'polite'});
  }

  function empty(text,retry) {
    return el('div','empty-state',text,{},retry ? [button('Retry',retry)] : []);
  }

  function field(formLabel,name,{value = '', type = 'text',maxlength,required = false,options,min,max,step,placeholder, help} = {}) {
    const attrs = {name,required:required ? '' : null,maxlength,min,max,step,placeholder};
    let input;
    if (options) input = el('select','','',attrs,options.map(([key,text])=>el('option','',text,{value:key})));
    else if (type === 'textarea') input = el('textarea','','',{...attrs,rows:4});
    else input = el('input','','',{...attrs,type});
    if (type === 'checkbox') input.checked = Boolean(value);
    else input.value = value ?? '';
    const node = el('label',type === 'checkbox' ? 'field field--check' : 'field','',{},[el('span','',formLabel),input]);
    if (help) node.append(el('small','',help));
    return node;
  }

  function keyValues(entries) {
    return el('dl','ops-facts','',{},entries.filter(([,value])=>value !== '' && value !== undefined && value !== null)
      .map(([key,value])=>el('div','','',{},[el('dt','',key),el('dd','',valueText(value),{dir:'auto'})])));
  }

  function chip(status) {
    return el('span','chip ops-chip',statusLabels[status] || label(status),{'data-status':status});
  }

  function heading(title) {
    return el('h2','',title);
  }

  function reveal(node) {
    if (!node) return;
    node.scrollIntoView?.({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    focus(node);
  }

  async function sessionError(error,target) {
    if (!await requireSession(error)) hint(target,error.message,true);
  }

  function currentKind() {
    return screen === 'inbox' ? 'message' : orderKind;
  }

  function resetDetail() {
    detailLoad++;
    selected = null;
    detailDirty = false;
  }

  function scrub() {
    context++;
    listLoad++;
    resetDetail();
    records = [];
    nextCursor = null;
    filters = {status:'',q:''};
    settings = null;
    settingsDirty = false;
    catalog = [];
    busy = false;
    nodes = {};
    root.replaceChildren();
  }

  function dirty() {
    return detailDirty || settingsDirty;
  }

  async function canLeave() {
    if (busy) return false;
    if (!dirty()) return true;
    return confirmChange('Leave without saving your changes?',{title:'Discard edits?',action:'Discard edits'});
  }

  function show(view) {
    scrub();
    screen = view;
    if (view === 'catalog-settings') {
      settingsTab = 'categories';
      scope = 'product';
      void loadSettings();
    } else {
      renderQueue();
      void loadList();
    }
  }

  function hide() {
    scrub();
    screen = '';
  }

  function catalogFor(kind) {
    const cmsKind = kind === 'product' ? 'products' : 'services';
    return (catalog.length ? catalog : catalogItems() || []).filter(record => record.kind === cmsKind && record.slug);
  }

  function catalogName(kind,slug) {
    const found = catalogFor(kind).find(record => record.slug === slug);
    return found?.base?.title || found?.published?.title || found?.draft?.title || slug;
  }

  async function loadCatalog() {
    if (catalog.length) return catalog;
    const cached = catalogItems();
    if (cached) return cached;
    const {items} = await request('/content');
    return Array.isArray(items) ? items : [];
  }

  function segment(options,selection,run,ariaLabel) {
    return el('div','segment ops-segment','',{'aria-label':ariaLabel,role:'group'},options.map(([id,text])=>{
      return button(text,()=>run(id),{className:'segment-item',attrs:{'aria-pressed':String(id === selection)}});
    }));
  }

  function renderQueue() {
    const search = field('Search records','q',{value:filters.q,type:'search',maxlength:120,placeholder:'Name, email or reference'});
    const status = field('Status','status',{value:filters.status,options:[['','All statuses'],...Object.entries(statusLabels)]});
    const toolbar = el('form','ops-filters','',{},[search,status,button('Search',null,{attrs:{type:'submit'}})]);
    toolbar.addEventListener('submit',event=>{
      event.preventDefault();
      filters = {status:toolbar.elements.status.value,q:clean(toolbar.elements.q.value)};
      void loadList();
    });
    toolbar.elements.status.addEventListener('change',()=>toolbar.requestSubmit());
    const list = el('div','ops-list','',{'aria-live':'polite'});
    const listStatus = liveStatus();
    const more = button('Load more',()=>void loadList(true));
    more.hidden = true;
    const detail = panel('ops-detail',[empty('Choose a record to see the details.')]);
    detail.setAttribute('aria-label','Record detail');
    const title = screen === 'inbox' ? 'Messages' : 'Orders and requests';
    const listPanel = panel('ops-queue',[
      el('header','ops-panel-header','',{},[
        heading(title),
        button(screen === 'inbox' ? 'New message' : 'Add order',()=>void openManual(),{primary:true}),
      ]),
      ...(screen === 'orders' ? [segment([['product','Products'],['service','Services']],orderKind,switchOrderKind,'Order kind')] : []),
      toolbar,listStatus,list,more,
    ]);
    root.replaceChildren(el('div','ops-grid','',{},[listPanel,detail]));
    nodes = {list,listStatus,detail,more};
  }

  async function switchOrderKind(kind) {
    if (orderKind === kind || !await canLeave()) return;
    orderKind = kind;
    resetDetail();
    records = [];
    filters = {status:'',q:''};
    renderQueue();
    focus(root.querySelector('[aria-pressed=true]'));
    void loadList();
  }

  function paintList() {
    nodes.more.hidden = !nextCursor;
    nodes.list.replaceChildren(...(records.length ? records.map(record=>{
      const name = record.name || record.email || record.reference || 'Sender';
      const row = el('button','ops-row','',{type:'button','aria-current':record.id === selected ? 'true' : null},[
        el('span','ops-row-copy','',{},[
          el('strong','',name),
          el('span','ops-row-meta',[record.reference,record.slug].filter(Boolean).join(' · ')),
          ...(record.message ? [el('span','ops-row-message',record.message,{dir:'auto'})] : []),
        ]),
        el('span','ops-row-aside','',{},[chip(record.status),el('small','',dateText(record.createdAt))]),
      ]);
      row.addEventListener('click',()=>void openRecord(record.id));
      return row;
    }) : [empty(filters.q || filters.status ? 'No records match these filters.' : 'No records yet.')]));
  }

  async function loadList(append = false) {
    if (!nodes.list || (append && !nextCursor)) return;
    const load = ++listLoad;
    const params = new URLSearchParams({kind:currentKind()});
    if (filters.status) params.set('status',filters.status);
    if (filters.q) params.set('q',filters.q);
    if (append) params.set('cursor',nextCursor);
    nodes.more.disabled = true;
    if (!append) {
      nodes.more.hidden = true;
      nodes.list.replaceChildren();
    }
    hint(nodes.listStatus,'Loading…');
    try {
      const result = await request('/operations?' + params);
      if (load !== listLoad || !nodes.list) return;
      const added = Array.isArray(result.items) ? result.items : [];
      const before = append ? records : [];
      const known = new Set(before.map(record=>record.id));
      records = [...before,...added.filter(record=>!known.has(record.id))];
      nextCursor = typeof result.nextCursor === 'string' ? result.nextCursor : null;
      hint(nodes.listStatus);
      paintList();
    } catch (error) {
      if (load !== listLoad || !nodes.list) return;
      await sessionError(error,nodes.listStatus);
      if (load === listLoad && nodes.list && !append) nodes.list.replaceChildren(empty('The records could not be loaded.',()=>void loadList()));
    } finally {
      if (load === listLoad && nodes.more) nodes.more.disabled = false;
    }
  }

  async function openRecord(id,{skipGuard = false} = {}) {
    if ((!skipGuard && !await canLeave()) || !nodes.detail) return;
    const load = ++detailLoad;
    selected = id;
    detailDirty = false;
    nodes.detail.replaceChildren(empty('Loading record…'));
    paintList();
    try {
      const response = await request('/operations/' + encodeURIComponent(id));
      if (load !== detailLoad || !nodes.detail) return;
      paintRecord(response.item,response.activity || []);
      reveal(nodes.detail.querySelector('h2'));
    } catch (error) {
      if (load !== detailLoad || !nodes.detail) return;
      const feedback = liveStatus();
      nodes.detail.replaceChildren(feedback,empty('The record could not be loaded.',()=>void openRecord(id)));
      await sessionError(error,feedback);
    }
  }

  function replyLink(record) {
    const email = clean(record.email);
    if (!/^[^@\s\u0000-\u001f?&#]+@[^@\s\u0000-\u001f?&#]+\.[^@\s\u0000-\u001f?&#]+$/.test(email)) return null;
    const subject = encodeURIComponent('Re: ' + (record.reference || kindLabels[record.kind]));
    const address = encodeURIComponent(email).replace('%40','@');
    return el('a','button button--quiet','Reply ' + glyph,{href:'mailto:' + address + '?subject=' + subject});
  }

  function detailEntries(record) {
    const details = record.details && typeof record.details === 'object' ? Object.entries(record.details) : [];
    return details.filter(([key])=>!['growthSource','growthLanding','growthDevice'].includes(key))
      .map(([key,value])=>[label(key),detailValue(key,value,record)]);
  }

  function paintRecord(record,activity) {
    if (!record) { nodes.detail.replaceChildren(empty('This record is no longer available.')); return; }
    const reply = replyLink(record);
    const title = el('header','ops-panel-header','',{},[
      el('div','','',{},[heading(record.name || record.email || record.reference),el('p','ops-muted',[kindLabels[record.kind],record.reference].filter(Boolean).join(' · '))]),
      ...(reply ? [reply] : []),
    ]);
    const paidOn = receiptDate(record.paymentReceived?.date);
    const context = keyValues([
      ['Email',record.email],['Received',dateText(record.createdAt)],['Updated',dateText(record.updatedAt)],
      ['Locale',record.locale],['Submitted from',record.sourcePath],
      ['Landing page',record.details?.growthLanding],['Acquisition source',record.details?.growthSource ? label(record.details.growthSource) : ''],
      ['Device',record.details?.growthDevice ? label(record.details.growthDevice) : ''],
      [record.kind === 'product' ? 'Product' : 'Service',record.slug ? catalogName(record.kind,record.slug) : ''],
      ['Payment status',record.kind !== 'message' && record.paymentStatus ? paymentLabels[record.paymentStatus] || valueText(record.paymentStatus) : ''],
      ...(record.kind === 'message' ? [] : [
        ['Quote',moneyText(record.quote)],
        ['Amount received',moneyText(record.paymentReceived)],
        ['Payment received on',paidOn ? receiptDateFormat.format(paidOn) : ''],
        ['Outcome reason',hasOwn(outcomeLabels,record.outcomeReason) ? outcomeLabels[record.outcomeReason] : ''],
      ]),
    ]);
    const text = el('p','ops-message',record.message || 'No message supplied.',{dir:'auto'});
    const details = detailEntries(record);
    const answers = Array.isArray(record.answers) ? record.answers.map(answer=>[answer.label || answer.id,valueText(answer.display ?? answer.value)]) : [];
    const children = [title,context,heading('Message'),text];
    if (details.length) children.push(heading('Request details'),keyValues(details));
    if (answers.length) children.push(heading('Form answers'),keyValues(answers));
    const form = recordForm(record,activity);
    children.push(form);
    if (activity.length) {
      children.push(heading('Activity'),keyValues(activity.map(event=>[
        dateText(event.createdAt || event.at),[
          label(event.event || 'Update'),event.status ? statusLabels[event.status] || event.status : '',
          record.kind !== 'message' && event.paymentStatus ? 'Payment ' + (paymentLabels[event.paymentStatus] || String(event.paymentStatus)).toLowerCase() : '',
        ].filter(Boolean).join(' · '),
      ])));
    }
    nodes.detail.replaceChildren(...children);
  }

  function editFields(record = {}) {
    const isOrder = (record.kind || currentKind()) !== 'message';
    return [
      field('Status','status',{value:record.status || 'new',options:Object.entries(statusLabels)}),
      field('Follow-up date','dueDate',{value:record.dueDate,type:'date'}),
      ...(isOrder ? [
        field('Quote amount','quoteAmount',{value:record.quote?.amount,type:'number',min:0,max:10000000,step:.01,help:'Leave empty until you have a quote.'}),
        field('Currency','currency',{value:record.quote?.currency || 'USD',maxlength:3}),
        field('Payment status','paymentStatus',{value:record.paymentStatus || 'unpaid',options:Object.entries(paymentLabels)}),
        field('Amount received','paymentReceivedAmount',{value:record.paymentReceived?.amount,type:'number',min:0,max:10000000,step:.01,
          help:'Enter the net amount received for this order, including partial payments and subtracting refunds.'}),
        field('Received currency','paymentReceivedCurrency',{value:record.paymentReceived?.currency || record.quote?.currency || 'USD',maxlength:3}),
        field('Payment received on','paymentReceivedDate',{value:record.paymentReceived?.date,type:'date',
          help:'Clear both the amount and date to remove the recorded payment.'}),
        field('Outcome reason','outcomeReason',{value:record.outcomeReason || '',options:[['','No reason recorded'],...Object.entries(outcomeLabels)],
          help:'Optional. Record why a cancelled or declined order did not go ahead.'}),
      ] : []),
      field('Private notes','notes',{value:record.notes,type:'textarea',maxlength:8000}),
    ];
  }

  function changesOf(form) {
    const values = new FormData(form);
    const amount = clean(values.get('quoteAmount'));
    const received = clean(values.get('paymentReceivedAmount'));
    const paidOn = clean(values.get('paymentReceivedDate'));
    return {
      status:clean(values.get('status')), notes:clean(values.get('notes')), dueDate:clean(values.get('dueDate')) || null,
      ...(values.has('paymentStatus') ? {
        paymentStatus:clean(values.get('paymentStatus')),
        quote:amount === '' ? null : {amount:Number(amount),currency:clean(values.get('currency')).toUpperCase() || 'USD'},
        paymentReceived:received === '' && paidOn === '' ? null : {
          amount:received === '' ? null : Number(received),currency:clean(values.get('paymentReceivedCurrency')).toUpperCase(),date:paidOn,
        },
        outcomeReason:clean(values.get('outcomeReason')),
      } : {}),
    };
  }

  function validChanges(changes,feedback) {
    if (changes.quote && (!Number.isFinite(changes.quote.amount) || changes.quote.amount < 0 || changes.quote.amount > 10000000 || !/^[A-Z]{3}$/.test(changes.quote.currency))) {
      hint(feedback,'Enter a valid amount and three-letter currency.',true);
      return false;
    }
    const payment = changes.paymentReceived;
    if (payment) {
      const {amount,currency,date} = payment;
      if (!Number.isFinite(amount) || amount < 0 || amount > 10000000 || !/^[A-Z]{3}$/.test(currency)) {
        hint(feedback,'Enter the amount received and its three-letter currency.',true);
        return false;
      }
      if (!receiptDate(date) || date > new Date().toISOString().slice(0,10)) {
        hint(feedback,'Enter the payment date. It must be today or earlier.',true);
        return false;
      }
    }
    return true;
  }

  function recordForm(record,activity) {
    const feedback = liveStatus();
    const submit = button('Save changes',null,{primary:true,attrs:{type:'submit'}});
    const fields = el('fieldset','ops-field-grid','',{},editFields(record));
    const form = el('form','ops-record-form','',{},[heading('Tracking'),fields,feedback,submit]);
    form.addEventListener('input',()=>{detailDirty = true; hint(feedback,'Unsaved changes');});
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if (!busy) void saveRecord(record,activity,form,fields,feedback,submit);
    });
    return form;
  }

  async function saveRecord(record,activity,form,fields,feedback,submit) {
    const changes = changesOf(form);
    if (!validChanges(changes,feedback)) return;
    const token = context;
    busy = true;
    fields.disabled = submit.disabled = true;
    const prior = records;
    records = records.map(row=>row.id === record.id ? {...row,...changes} : row);
    paintList();
    hint(feedback,'Saving…');
    try {
      const {item:updated} = await request('/operations/' + encodeURIComponent(record.id),{method:'PATCH',body:{revision:record.revision,...changes}});
      if (token !== context) return;
      detailDirty = false;
      records = records.map(row=>row.id === record.id ? updated : row)
        .filter(row=>!filters.status || row.status === filters.status);
      paintList();
      paintRecord(updated,[{event:'updated',status:updated.status,paymentStatus:updated.paymentStatus,createdAt:updated.updatedAt},...activity]);
      const saved = nodes.detail.querySelector('.ops-record-form .ops-status');
      hint(saved,'Changes saved.');
      focus(saved);
    } catch (error) {
      if (token !== context) return;
      const restored = prior.find(row=>row.id === record.id);
      records = records.map(row=>row.id === record.id && restored ? restored : row);
      paintList();
      await sessionError(error,feedback);
      if (error.statusCode === 409 && token === context) {
        feedback.append(' ',button('Reload record',()=>void openRecord(record.id)));
      }
    } finally {
      if (token === context) busy = false;
      fields.disabled = submit.disabled = false;
    }
  }

  function manualFields(kind) {
    if (kind === 'product') return [
      field('License','license',{maxlength:80}),field('Setup','setup',{maxlength:80}),
    ];
    if (kind === 'service') return [
      field('Plan','plan',{maxlength:80}),field('Project goal','goal',{maxlength:400}),
      field('Scope','scope',{type:'textarea',maxlength:400}),
    ];
    return [];
  }

  async function openManual() {
    if (!await canLeave() || !nodes.detail) return;
    const load = ++detailLoad;
    const kind = currentKind();
    selected = null;
    detailDirty = false;
    paintList();
    nodes.detail.replaceChildren(empty('Loading form…'));
    try {
      catalog = kind === 'message' ? catalog : await loadCatalog();
      if (load !== detailLoad || !nodes.detail) return;
      const feedback = liveStatus();
      const fields = el('fieldset','ops-field-grid','',{},[
        field('Name','name',{required:true,maxlength:120}),field('Email','email',{type:'email',required:true,maxlength:254}),
        ...(kind === 'message' ? [] : [
          field(kind === 'product' ? 'Product' : 'Service','slug',{options:[['','Choose later'],...catalogFor(kind).map(record=>[record.slug,catalogName(kind,record.slug)])]}),
        ]),
        ...manualFields(kind),
        field('Message','message',{type:'textarea',required:true,maxlength:6000}),
        ...editFields({kind}),
      ]);
      const submit = button('Create record',null,{primary:true,attrs:{type:'submit'}});
      const intent = {key:'',signature:''};
      const cancel = button('Cancel',async()=>{
        if (!await canLeave()) return;
        resetDetail();
        nodes.detail.replaceChildren(empty('Choose a record to see the details.'));
        focus(root.querySelector('.ops-panel-header button'));
      });
      const form = el('form','ops-record-form','',{},[heading('New ' + kindLabels[kind].toLowerCase()),fields,feedback,el('div','ops-actions','',{},[submit,cancel])]);
      form.addEventListener('input',()=>{detailDirty = true; hint(feedback,'Unsaved changes');});
      form.addEventListener('submit',event=>{
        event.preventDefault();
        if (!busy) void createRecord(kind,form,fields,feedback,submit,cancel,intent);
      });
      nodes.detail.replaceChildren(form);
      reveal(form.querySelector('h2'));
    } catch (error) {
      if (load !== detailLoad || !nodes.detail) return;
      const feedback = liveStatus();
      nodes.detail.replaceChildren(feedback,empty('The form could not be loaded.',()=>void openManual()));
      await sessionError(error,feedback);
    }
  }

  async function createRecord(kind,form,fields,feedback,submit,cancel,intent) {
    const changes = changesOf(form);
    if (!validChanges(changes,feedback)) return;
    const inputs = new FormData(form);
    const details = Object.fromEntries(['license','setup','plan','goal','scope'].map(key=>[key,clean(inputs.get(key))]).filter(([,value])=>value));
    const body = {...changes,kind,slug:clean(inputs.get('slug')),name:clean(inputs.get('name')),email:clean(inputs.get('email')),message:clean(inputs.get('message')),details};
    const signature = JSON.stringify(body);
    if (intent.signature !== signature) {
      intent.key = globalThis.crypto?.randomUUID?.() || '';
      intent.signature = signature;
    }
    const token = context;
    busy = true;
    fields.disabled = submit.disabled = cancel.disabled = true;
    hint(feedback,'Creating…');
    try {
      const headers = intent.key ? {'Idempotency-Key':intent.key} : {};
      const {item:created} = await request('/operations',{method:'POST',body,headers});
      if (token !== context) return;
      detailDirty = false;
      selected = created.id;
      if (!filters.q && (!filters.status || filters.status === created.status)) records = [created,...records.filter(record=>record.id !== created.id)];
      paintList();
      paintRecord(created,[{event:'created',status:created.status,paymentStatus:created.paymentStatus,createdAt:created.createdAt}]);
      const saved = nodes.detail.querySelector('.ops-status');
      hint(saved,'Record created.');
      reveal(nodes.detail.querySelector('h2'));
    } catch (error) {
      if (token === context) await sessionError(error,feedback);
    } finally {
      if (token === context) busy = false;
      fields.disabled = submit.disabled = cancel.disabled = false;
    }
  }

  function changedSettings() {
    settingsDirty = true;
    hint(nodes.settingsStatus,'Unsaved changes');
    if (nodes.settingsSave) nodes.settingsSave.disabled = busy;
  }

  function settingsField(name,key,value,set,attributes = {}) {
    const node = field(name,key,{value,...attributes});
    const input = node.querySelector('input,textarea,select');
    input.addEventListener(input.type === 'checkbox' || input.localName === 'select' ? 'change' : 'input',()=>{
      set(input.type === 'checkbox' ? input.checked : input.value);
      changedSettings();
    });
    if (attributes.rtl) input.dir = 'rtl';
    if (attributes.lang) input.lang = attributes.lang;
    return node;
  }

  function translatedLabels(entry) {
    const fields = extraLabels.map(([key,language,lang])=>settingsField(language + ' label',key,entry[key],value=>{entry[key] = value;},{maxlength:160,lang,rtl:lang === 'ar'}));
    return el('details','ops-extra-labels','',{},[
      el('summary','','More languages'),el('div','ops-field-grid','',{},fields),
    ]);
  }

  function uniqueId(name,taken) {
    const base = clean(name).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
      .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,53).replace(/-$/,'') || 'item';
    let value = base;
    for (let index = 2; taken.includes(value); index++) value = base + '-' + index;
    return value;
  }

  function editableCategories() {
    const group = el('div','ops-settings-stack');
    const name = field('New category name','newCategory',{maxlength:160,placeholder:'Category name'});
    const input = name.querySelector('input');
    const addFeedback = liveStatus();
    const add = button('Add category',()=>{
      const category = clean(input.value);
      if (!category) { hint(addFeedback,'Enter a category name.',true); focus(input); return; }
      if (settings.categories.length >= 32) { hint(addFeedback,'The catalog can contain up to 32 categories.',true); return; }
      const id = uniqueId(category,settings.categories.map(entry=>entry.id));
      settings.categories.push({id,label:category,labelFa:'',active:true});
      renderSettings();
      changedSettings();
      focus(root.querySelector('[data-category="' + id + '"] input'));
    });
    input.addEventListener('keydown',event=>{
      if (event.key !== 'Enter') return;
      event.preventDefault();
      add.click();
    });
    group.append(el('div','ops-config-add','',{},[name,add]),addFeedback);
    for (const category of settings.categories) {
      group.append(el('fieldset','ops-config-card','',{'data-category':category.id},[
        el('legend','',category.id),
        el('div','ops-field-grid','',{},[
          settingsField('English label','label',category.label,value=>{category.label = value;},{maxlength:160,required:true}),
          settingsField('Persian label','labelFa',category.labelFa,value=>{category.labelFa = value;},{maxlength:160,rtl:true}),
          settingsField('Active','active',category.active !== false,value=>{category.active = value;},{type:'checkbox'}),
        ]),
        translatedLabels(category),
      ]));
    }
    return group;
  }

  function editableAssignments() {
    const group = el('div','ops-settings-stack');
    const products = catalogFor('product');
    const knownSlugs = new Set(products.map(record=>record.slug));
    const all = [...products.map(({slug})=>slug),...Object.keys(settings.assignments).filter(slug=>!knownSlugs.has(slug))];
    if (!all.length) group.append(empty('Products will appear here after they’re added to the catalog.'));
    for (const slug of all) {
      const assignment = settings.assignments[slug] || {};
      const setType = value=>{
        const next = {categoryId:'',...settings.assignments[slug],type:value};
        if (!next.categoryId && !clean(next.type)) delete settings.assignments[slug];
        else settings.assignments[slug] = next;
      };
      const category = productCategory(slug);
      group.append(el('fieldset','ops-config-card','',{'data-product-assignment':slug},[
        el('legend','',catalogName('product',slug)),
        el('div','ops-field-grid','',{},[
          el('div','field','',{},[el('span','','Category'),el('span','ops-muted',category?.label || 'Site default')]),
          settingsField('Type','type',assignment.type,setType,{maxlength:64,placeholder:'Site default'}),
        ]),
        ...(knownSlugs.has(slug) ? [button('Edit product',null,{attrs:{'data-admin-product-editor':slug}})] : []),
      ]));
    }
    return group;
  }

  function formScopeOptions() {
    const options = [['product','All product orders'],['service','All service requests']];
    const categories = new Set(settings.categories.map(category=>category.id));
    for (const category of settings.categories) options.push([
      'product-category:' + category.id,
      'Product category · ' + category.label + (category.active === false ? ' (inactive)' : ''),
    ]);
    for (const key of Object.keys(settings.forms)) {
      const [prefix,id] = key.split(':');
      if (prefix === 'product-category' && id && !categories.has(id)) options.push([key,'Product category · ' + id]);
    }
    for (const kind of ['product','service']) {
      const records = catalogFor(kind);
      const known = new Set(records.map(({slug})=>slug));
      for (const {slug} of records) options.push([kind + ':' + slug,label(kind) + ' · ' + catalogName(kind,slug)]);
      for (const key of Object.keys(settings.forms)) {
        const [prefix,slug] = key.split(':');
        if (prefix === kind && slug && !known.has(slug)) options.push([key,label(kind) + ' · ' + slug]);
      }
    }
    return options;
  }

  function productCategory(slug) {
    const categories = settings.categories.filter(category=>category.active !== false);
    const record = catalogFor('product').find(item=>item.slug === slug);
    const source = record?.published || record?.base || record?.draft;
    const value = clean(source?.category);
    const assigned = settings.assignments[slug]?.categoryId;
    const explicit = categories.find(category=>category.id === value) || categories.find(category=>category.id === assigned);
    if (explicit) return explicit;
    const match = raw=>{
      const old = clean(raw).toLowerCase();
      return old ? categories.find(category=>category.id === old || clean(category.label).toLowerCase() === old) : null;
    };
    return match(value) || match(record?.base?.category);
  }

  function parentForms(key) {
    const [kind,id] = key.split(':');
    if (!id) return [];
    if (kind === 'service') return ['service'];
    if (kind === 'product-category') return ['product'];
    const category = productCategory(id);
    return category ? ['product-category:' + category.id,'product'] : ['product'];
  }

  function scopeName(key) {
    return formScopeOptions().find(([id])=>id === key)?.[1] || key;
  }

  function selectedForm() {
    return settings.forms[scope] || {enabled:true,questions:[]};
  }

  function saveScope(form) {
    settings.forms[scope] = form;
    changedSettings();
  }

  function editOptions(question) {
    const options = el('div','ops-question-options');
    question.options ||= [];
    for (const [index,option] of question.options.entries()) {
      options.append(el('div','ops-option-grid','',{},[
        settingsField('Option ' + (index+1),'optionLabel',option.label,value=>{option.label = value;},{maxlength:160,required:true}),
        settingsField('Persian option','optionLabelFa',option.labelFa,value=>{option.labelFa = value;},{maxlength:160,rtl:true}),
        button('Remove',()=>{
          question.options.splice(index,1);
          renderSettings();
          changedSettings();
          focus(root.querySelector('[data-question="' + question.id + '"] input'));
        },{attrs:{'aria-label':'Remove option ' + (index+1)}}),
        translatedLabels(option),
      ]));
    }
    options.append(button('Add option',()=>{
      if (question.options.length >= 16) { hint(nodes.settingsStatus,'A question can have up to 16 options.',true); return; }
      const id = uniqueId('option',question.options.map(entry=>entry.id));
      question.options.push({id,label:'',labelFa:''});
      renderSettings();
      changedSettings();
      focus(root.querySelector('[data-question="' + question.id + '"] .ops-option-grid:last-of-type input'));
    }));
    return options;
  }

  function questionCard(form,question,index) {
    const controls = [
      settingsField('English label','questionLabel',question.label,value=>{question.label = value;},{maxlength:160,required:true}),
      settingsField('Persian label','questionLabelFa',question.labelFa,value=>{question.labelFa = value;},{maxlength:160,rtl:true}),
      settingsField('Answer type','questionType',question.type,value=>{
        question.type = value;
        renderSettings();
        focus(root.querySelector('[data-question="' + question.id + '"] select'));
      },{options:Object.entries(formTypes)}),
      settingsField('Required','required',question.required,value=>{question.required = value;},{type:'checkbox'}),
    ];
    const remove = button('Remove question',()=>{
      form.questions.splice(index,1);
      renderSettings();
      changedSettings();
      focus(root.querySelector('[data-add-question]'));
    });
    return el('fieldset','ops-config-card','',{'data-question':question.id},[
      el('legend','','Question ' + (index+1)),
      el('div','ops-field-grid','',{},controls),
      translatedLabels(question),
      ...(question.type === 'select' ? [editOptions(question)] : []),
      remove,
    ]);
  }

  function editableForms() {
    const group = el('div','ops-settings-stack');
    const control = field('Form','formScope',{value:scope,options:formScopeOptions()});
    control.querySelector('select').addEventListener('change',event=>{
      scope = event.target.value;
      renderSettings();
      focus(root.querySelector('[name=formScope]'));
    });
    group.append(control);
    const parents = parentForms(scope);
    const parent = parents.find(key=>hasOwn(settings.forms,key)) || parents[parents.length - 1];
    const pausedBy = parents.find(key=>settings.forms[key]?.enabled === false);
    const local = hasOwn(settings.forms,scope);
    if (pausedBy) group.append(el('p','ops-muted','Requests are paused by ' + scopeName(pausedBy) + '.'));
    if (parent && !local) {
      group.append(el('p','ops-muted','Questions are inherited from ' + scopeName(parent) + '.'),button('Customize this form',()=>{
        if (Object.keys(settings.forms).length >= 100) { hint(nodes.settingsStatus,'The panel can store up to 100 form configurations.',true); return; }
        saveScope({enabled:true,questions:cloneJson(settings.forms[parent]?.questions || [])});
        renderSettings();
        changedSettings();
        focus(root.querySelector('[name=formEnabled]'));
      }));
      return group;
    }
    const form = selectedForm();
    const enabled = settingsField('Accept requests','formEnabled',form.enabled,value=>{
      form.enabled = value;
      saveScope(form);
    },{type:'checkbox',help:'Turning this off pauses requests for this form. General messages stay available.'});
    group.append(enabled);
    if (parent) group.append(button('Use inherited form',async()=>{
      if (busy || !await confirmChange('Remove this form’s custom questions and use ' + scopeName(parent) + '?',{title:'Use inherited form?',action:'Use inherited form'})) return;
      delete settings.forms[scope];
      renderSettings();
      changedSettings();
      focus(root.querySelector('[name=formScope]'));
    }));
    for (const [index,question] of form.questions.entries()) group.append(questionCard(form,question,index));
    group.append(button('Add question',()=>{
      if (form.questions.length >= 12) { hint(nodes.settingsStatus,'A form can contain up to 12 questions.',true); return; }
      const id = uniqueId('question',form.questions.map(entry=>entry.id));
      form.questions.push({id,label:'',labelFa:'',type:'text',required:false,options:[]});
      saveScope(form);
      renderSettings();
      changedSettings();
      focus(root.querySelector('[data-question="' + id + '"] input'));
    },{attrs:{'data-add-question':''}}));
    return group;
  }

  function renderSettings() {
    const feedback = liveStatus();
    const save = button('Save settings',null,{primary:true,attrs:{type:'submit'}});
    save.disabled = busy || !settingsDirty;
    const tabs = segment(Object.entries(typeNames),settingsTab,tab=>{
      if (busy || settingsTab === tab) return;
      settingsTab = tab;
      renderSettings();
      focus(root.querySelector('[aria-pressed=true]'));
    },'Catalog settings sections');
    const editorial = settingsTab === 'categories' ? editableCategories() : settingsTab === 'assignments' ? editableAssignments() : editableForms();
    const fields = el('fieldset','ops-settings-fields','',{},[editorial]);
    const form = el('form','ops-settings-form','',{},[fields,el('div','ops-settings-footer','',{},[feedback,save])]);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if (!busy && settingsDirty) void saveSettings(fields,save,feedback);
    });
    nodes = {settingsStatus:feedback,settingsSave:save};
    root.replaceChildren(panel('ops-settings',[tabs,heading(typeNames[settingsTab]),form]));
    if (settingsDirty) hint(feedback,'Unsaved changes');
  }

  async function loadSettings() {
    const token = context;
    const feedback = liveStatus();
    root.replaceChildren(panel('ops-settings',[feedback,empty('Loading settings…')]));
    try {
      const [value,items] = await Promise.all([request('/operations/settings'),loadCatalog()]);
      if (token !== context) return;
      settings = cloneJson(value.settings);
      settingsRevision = value.revision;
      catalog = items;
      settingsDirty = false;
      renderSettings();
    } catch (error) {
      if (token !== context) return;
      await sessionError(error,feedback);
      if (token === context) root.querySelector('.empty-state')?.replaceChildren(button('Retry',()=>void loadSettings()));
    }
  }

  function settingsError() {
    if (settings.categories.some(category=>!isIdentity(category.id) || !clean(category.label))) return 'Give every category an English label.';
    if (Object.entries(settings.assignments).some(([slug,entry])=>!isIdentity(slug) || clean(entry.type).length > 64 ||
        (entry.categoryId && !settings.categories.some(category=>category.id === entry.categoryId)))) return 'Choose a valid category and type for every assignment.';
    for (const [key,form] of Object.entries(settings.forms)) {
      if (form.questions.some(question=>!clean(question.label))) return 'Enter an English label for every question in ' + key + '.';
      for (const question of form.questions) {
        if (question.type === 'select' && (!question.options?.length || question.options.some(option=>!clean(option.label)))) {
          return 'Give every choice an English label in ' + key + '.';
        }
      }
    }
    return '';
  }

  async function saveSettings(fields,save,feedback) {
    const error = settingsError();
    if (error) { hint(feedback,error,true); focus(feedback); return; }
    const token = context;
    const payload = cloneJson(settings);
    for (const form of Object.values(payload.forms)) {
      for (const question of form.questions) if (question.type !== 'select') question.options = [];
    }
    busy = true;
    fields.disabled = save.disabled = true;
    hint(feedback,'Saving…');
    try {
      const result = await request('/operations/settings',{method:'PUT',body:{revision:settingsRevision,settings:payload}});
      if (token !== context) return;
      settings = cloneJson(result.settings);
      settingsRevision = result.revision;
      settingsDirty = false;
      renderSettings();
      hint(nodes.settingsStatus,'Settings saved.');
      focus(nodes.settingsStatus);
    } catch (failure) {
      if (token !== context) return;
      await sessionError(failure,feedback);
      if (failure.statusCode === 409 && token === context) {
        feedback.append(' ',button('Reload settings',async()=>{
          if (await canLeave()) await loadSettings();
        }));
      }
    } finally {
      if (token === context) busy = false;
      fields.disabled = false;
      save.disabled = false;
    }
  }

  return {show,hide,dirty,canLeave};
}
