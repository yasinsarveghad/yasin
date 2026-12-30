import priceSeed from './service-price-seed.mjs';
import {servicePriceEditor} from './service-price-editor.mjs';
import {mountSiteSettings} from './site-settings.js?v=1';
import {articleComposer, articleImageMarkdown, renderArticleMarkdown, articleBlockEditor} from './articles.js?v=reference-1';
import {BLOCK_TYPES, renderArticleBlocks, mountArticleCharts,journalGallery,mountArticleInteractions,mountReferenceInteractions,referenceHasContent} from './article-blocks.js?v=reference-1';

const $ = id => document.getElementById(id);
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const kinds = {
  products: {label: 'Products', singular: 'product', description: 'Open a product to choose its category and edit its details or price.'},
  services: {label: 'Services', singular: 'service', description: 'Manage service copy, images, inclusions and plan notes.'},
  pages: {label: 'Pages', singular: 'page', description: 'Manage page copy, images and search metadata.'},
  articles: {label: 'Articles', singular: 'article', description: 'Open an article or start a new one to format its text, add images and preview it before publishing.', publicPath:'/journal/'},
  work: {label: 'Work', singular: 'case study', description: 'Publish case studies and update the work portfolio.', publicPath:'/work/'},
  guides: {label: 'Guides', singular: 'guide', description: 'Publish practical guides and update their content.', publicPath:'/guides/'},
};
const locales = [['en','English'],['fa','فارسی'],['es','Español'],['de','Deutsch'],['ar','العربية'],['zh-cn','简体中文'],['zh-tw','繁體中文']];
const rtlLocales = new Set(['fa','ar']);
const stringFields = ['title','summary','body','cover','coverAlt','category','platform','seoTitle','seoDescription','planNotes'];
const textFields = ['title','summary','body','coverAlt','seoTitle','seoDescription','planNotes'];
const editorialText = ['role','client','actionLabel'];
const fieldLimits = {title:160,summary:600,body:16000,cover:2048,coverAlt:240,category:72,platform:48,seoTitle:160,seoDescription:320,planNotes:3000,slug:64,role:160,client:160,actionLabel:80,actionUrl:2048};
const reservedSlugs = new Set(['product','request','checkout','index','admin']);
const mediaTypes = ['image/avif','image/gif','image/jpeg','image/png','image/webp'];
const statusLabels = {published:'Published', drafted:'Published · Draft', draft:'Draft', existing:'Site content', changed:'Site content · Draft', publishing:'Publish pending', withdrawing:'Unpublish pending'};
const state = {mode:null, ownerEmail:'', screen:'overview', kind:'products', items:null, media:null, editor:null, epoch:0, contentLoad:0, mediaLoad:0, structuredPublicationAvailable:false, publicationAvailable:true};
const publicOrigin = new URL($('view-site').href).origin;
const editorialMenu = $('editorial-menu');
const siteSettings = mountSiteSettings({social:$('site-social-form'),kai:$('kai-settings-form'),request,confirmChange});
const operationsRoutes = {inbox:'Inbox',orders:'Orders','catalog-settings':'Catalog & Forms'};
let operations;
let storeGrowth;
let expiredEditor;
const priceFormat = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const dateFormat = new Intl.DateTimeFormat('en', {dateStyle:'medium',timeStyle:'short'});
const isEditorial = kind => Boolean(kinds[kind]?.publicPath);
const canCreate = kind => kind === 'products' || isEditorial(kind);
let articlePreviewTimer;

function create(tag, {className = '', text = '', attrs = {}} = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  Object.entries(attrs).forEach(([name, value]) => {
    if (value !== undefined && value !== null) node.setAttribute(name, value);
  });
  node.append(...children);
  return node;
}

function status(id, message = '', error = false) {
  const node = $(id);
  if (!node) return;
  node.textContent = message;
  node.toggleAttribute('data-error', error);
}

class ApiError extends Error {
  constructor(message, statusCode = 0) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function request(path, {method = 'GET', body, headers = {}, signal} = {}) {
  const options = {method, credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json',...headers}, signal};
  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch('/api' + path, options);
  } catch {
    throw new ApiError('The admin server could not be reached. Check your connection and try again.');
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('The admin server returned an unreadable response. Please try again.', response.status);
  }
  if (!response.ok) throw new ApiError(payload.error || 'The admin server could not finish that request.', response.status);
  return payload;
}

function focus(node) {
  if (!node) return;
  if (!node.matches('input,button,select,textarea,a,summary,[tabindex]')) node.tabIndex = -1;
  node.focus({preventScroll:true});
}

function showAuthInputs(visible) {
  for (const id of ['auth-email','auth-password']) $(id).closest('label').hidden = !visible;
  if (!visible) $('auth-setup-code').closest('label').hidden = true;
  $('auth-submit').hidden = !visible;
}

function syncAuth(session, {preserveUnsaved = false} = {}) {
  const firstLogin = session.mode === 'setup';
  const email = typeof session.email === 'string' ? session.email.trim().toLowerCase() : '';
  if (preserveUnsaved && session.mode === 'login' && email && email === state.ownerEmail && state.editor?.dirty) {
    collectGalleryUrls(state.editor);
    const {record,slug,slugEdited,tab,lang,data} = state.editor;
    expiredEditor = {email,kind:state.kind,editor:{record,slug,slugEdited,tab,lang,data,dirty:true,busy:false,revisionKnown:true}};
  }
  const restored = session.mode === 'admin' && expiredEditor?.email === email ? expiredEditor : null;
  if (session.mode !== 'login' || expiredEditor?.email !== email) expiredEditor = undefined;
  state.mode = session.mode;
  state.ownerEmail = state.mode === 'admin' ? email : '';
  $('admin-view').hidden = state.mode !== 'admin';
  $('auth-view').hidden = state.mode === 'admin';
  if ($('loading-view')) $('loading-view').hidden = true;
  showAuthInputs(true);
  const setupCode = $('auth-setup-code');
  setupCode.disabled = !(firstLogin && session.setupCodeRequired);
  setupCode.required = !setupCode.disabled;
  setupCode.closest('label').hidden = setupCode.disabled;
  status('auth-status');
  if (state.mode === 'admin') {
    $('admin-email').textContent = session.email || '';
    $('auth-form').reset();
    if ($('settings-email')) $('settings-email').textContent = session.email || '';
    if (restored) {
      state.kind = restored.kind;
      state.editor = restored.editor;
      showEditor();
      status('editor-save-status','Unsaved edits restored. Save your draft when ready.');
    } else {
      const section = new URL(window.location.href).searchParams.get('section');
      showSection(isDashboardSection(section) ? section : 'overview', false);
    }
    void refreshContent();
    return;
  }
  siteSettings.hide();
  state.epoch++;
  state.items = null;
  state.media = null;
  state.editor = null;
  operations?.hide();
  storeGrowth?.hide();
  for (const id of ['editor-fields','editor-preview','catalog-list','recent-edits','overview-stats']) $(id)?.replaceChildren();
  $('admin-email').textContent = '';
  $('password-form').reset();
  status('password-status');
  status('admin-status');
  $('auth-title').textContent = firstLogin ? 'Set up your account' : 'Sign in';
  $('auth-description').textContent = firstLogin
    ? 'Create the owner account for this admin workspace.'
    : 'Manage your portfolio content, services and products.';
  $('auth-submit').textContent = firstLogin ? 'Create owner account' : 'Sign in';
  $('auth-password').autocomplete = firstLogin ? 'new-password' : 'current-password';
  $('auth-password').minLength = firstLogin ? 12 : 0;
  $('auth-password').value = '';
  focus($('auth-email'));
}

async function getSession() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),12000);
  try {
    const session = await request('/session',{signal:controller.signal});
    if (!['setup','login','admin'].includes(session.mode)) throw new ApiError('The admin session could not be verified.');
    return session;
  } finally {
    clearTimeout(timer);
  }
}

async function requireSession(error, region) {
  if (error.statusCode !== 401) return false;
  if (state.mode !== 'admin') return true;
  const epoch = state.epoch;
  try {
    const session = await getSession();
    if (epoch !== state.epoch) return true;
    if (session.mode === 'admin') return false;
    syncAuth(session,{preserveUnsaved:true});
    status('auth-status',expiredEditor
      ? 'Your session expired. Sign in again to restore your unsaved edits.'
      : 'Your session expired. Sign in again to continue.',true);
  } catch (sessionError) {
    if (epoch === state.epoch) status(region, sessionError.message, true);
  }
  return true;
}

async function startSession() {
  try {
    syncAuth(await getSession());
  } catch (error) {
    $('auth-view').hidden = false;
    $('admin-view').hidden = true;
    if ($('loading-view')) $('loading-view').hidden = true;
    showAuthInputs(false);
    status('auth-status', error.message, true);
    const retry = create('button',{className:'button button--quiet', text:'Retry connection', attrs:{type:'button'}});
    $('auth-status').append(' ',retry);
    retry.addEventListener('click', () => { retry.disabled = true; void startSession(); });
    focus(retry);
  }
}

$('auth-form').addEventListener('submit', async event => {
  event.preventDefault();
  const submit = $('auth-submit');
  submit.disabled = true;
  status('auth-status');
  try {
    await request(state.mode === 'setup' ? '/setup' : '/login', {
      method:'POST', body:{email:$('auth-email').value.trim(), password:$('auth-password').value,
        ...($('auth-setup-code').disabled ? {} : {setupCode:$('auth-setup-code').value})},
    });
    syncAuth(await getSession());
  } catch (error) {
    status('auth-status',error.message,true);
    focus($('auth-password'));
  } finally {
    submit.disabled = false;
  }
});

$('logout-button').addEventListener('click', async () => {
  if (!await canLeaveEditor()) return;
  const logout = $('logout-button');
  logout.disabled = true;
  try {
    await request('/logout',{method:'POST',body:{}});
    syncAuth({mode:'login'});
  } catch (error) {
    status('admin-status',error.message,true);
  } finally {
    logout.disabled = false;
  }
});

$('password-form').addEventListener('submit', async event => {
  event.preventDefault();
  const currentPassword = $('current-password').value;
  const newPassword = $('new-password').value;
  const submit = $('password-form').querySelector('[type=submit]');
  const confirm = $('confirm-password');
  if (confirm && newPassword !== confirm.value) {
    status('password-status','Enter the same new password in both fields.',true);
    focus(confirm);
    return;
  }
  submit.disabled = true;
  status('password-status','Updating password…');
  try {
    await request('/password',{method:'POST',body:{currentPassword,newPassword}});
    $('password-form').reset();
    status('password-status','Password updated.');
  } catch (error) {
    if (!await requireSession(error,'password-status')) status('password-status',error.message,true);
  } finally {
    submit.disabled = false;
  }
});

function confirmChange(description, {title = 'Confirm change', action = 'Confirm'} = {}) {
  const dialog = $('confirm-dialog');
  if (typeof dialog?.showModal !== 'function') return Promise.resolve(window.confirm(description));
  if (dialog.open) return Promise.resolve(false);
  const previous = document.activeElement;
  $('confirm-title').textContent = title;
  $('confirm-description').textContent = description;
  $('confirm-action').textContent = action;
  dialog.returnValue = 'cancel';
  return new Promise(resolve => {
    dialog.addEventListener('close',() => {
      if (previous?.isConnected) focus(previous);
      resolve(dialog.returnValue === 'confirm');
    },{once:true});
    dialog.showModal();
  });
}

async function canLeaveEditor() {
  if (hasOwn(operationsRoutes,state.screen) && operations && !await operations.canLeave()) return false;
  const editor = state.editor;
  if (editor?.busy) return false;
  return !editor?.dirty || confirmChange('Leave this editor and discard your unsaved changes?',{title:'Discard edits?',action:'Discard edits'});
}

function isDashboardSection(section) {
  return hasOwn(kinds,section) || hasOwn(operationsRoutes,section) || ['overview','settings','growth'].includes(section);
}

function showSection(section, moveFocus = true) {
  if (hasOwn(kinds,section)) {
    state.kind = section;
    $('catalog-search').value = '';
    $('catalog-filter').value = 'all';
    openScreen('catalog',moveFocus);
  } else openScreen(section,moveFocus);
}

function setSectionUrl(section) {
  const url = new URL(window.location.href);
  if (section === 'overview') url.searchParams.delete('section');
  else url.searchParams.set('section',section);
  if (url.href === window.location.href) return;
  try { window.history.replaceState(window.history.state,'',url); }
  catch { /* The dashboard section still opens when the browser restricts history changes. */ }
}

function openScreen(screen, moveFocus = true) {
  state.screen = screen;
  const operationsRoute = hasOwn(operationsRoutes,screen);
  for (const section of document.querySelectorAll('[data-admin-section]')) {
    section.hidden = section.dataset.adminSection !== (operationsRoute ? 'operations' : screen);
  }
  const route = screen === 'catalog' || screen === 'editor' ? state.kind : screen;
  setSectionUrl(route);
  for (const control of document.querySelectorAll('[data-admin-nav]')) {
    const current = control.dataset.adminNav === route;
    if (current) control.setAttribute('aria-current','page');
    else control.removeAttribute('aria-current');
  }
  editorialMenu.open = false;
  const moreTitle = operationsRoute ? operationsRoutes[route] : screen === 'growth' ? 'Growth' : isEditorial(route) ? kinds[route].label : '';
  editorialMenu.toggleAttribute('data-current',Boolean(moreTitle));
  const moreLabel = moreTitle ? 'More, current section ' + moreTitle : 'More sections';
  editorialMenu.querySelector('summary').setAttribute('aria-label',moreLabel);
  if (screen !== 'growth') storeGrowth?.hide();
  if (screen !== 'settings') siteSettings.hide();
  if (operationsRoute) {
    $('operations-title').textContent = operationsRoutes[screen];
    if (moveFocus) focus($('operations-title'));
    void openOperations(screen);
    return;
  }
  operations?.hide();
  if (screen === 'growth') {
    if (moveFocus) focus($('growth-title'));
    void openStoreGrowth();
  } else if (screen === 'catalog') {
    paintCatalog();
    if (moveFocus) focus($('catalog-title'));
  } else if (screen === 'overview') {
    paintOverview();
    if (moveFocus) focus($('overview-title'));
  } else if (screen === 'settings') {
    void siteSettings.show();
    if (moveFocus) focus($('settings-title'));
  }
}

async function openOperations(screen) {
  const root = $('operations-root');
  if (operations) { operations.show(screen); return; }
  root.replaceChildren(create('p',{className:'ops-muted',text:'Loading…',attrs:{role:'status'}}));
  try {
    const {mountOperations} = await import('/operations.js?v=5');
    if (state.mode !== 'admin' || state.screen !== screen) return;
    operations ??= mountOperations({
      root,request,create,focus,confirmChange,requireSession:error=>requireSession(error,'admin-status'),catalogItems:()=>state.items,
    });
    operations.show(screen);
  } catch {
    if (state.mode !== 'admin' || state.screen !== screen) return;
    const retry = create('button',{className:'button button--quiet',text:'Retry',attrs:{type:'button'}});
    retry.addEventListener('click',()=>void openOperations(screen));
    root.replaceChildren(create('div',{className:'empty-state',text:'This section could not be loaded.'},[retry]));
  }
}

async function openStoreGrowth() {
  if (storeGrowth) { storeGrowth.show(); return; }
  const root = $('growth-root');
  root.replaceChildren(create('p',{className:'ops-muted',text:'Loading store activity…',attrs:{role:'status'}}));
  try {
    const {mountGrowth} = await import('/growth.js?v=2');
    if (state.mode !== 'admin' || state.screen !== 'growth') return;
    storeGrowth ??= mountGrowth({root,request,catalogItems:()=>state.items,requireSession:error=>requireSession(error,'admin-status')});
    storeGrowth.show();
  } catch {
    if (state.mode !== 'admin' || state.screen !== 'growth') return;
    root.replaceChildren(message('Growth could not be loaded.',() => void openStoreGrowth()));
  }
}

async function navigate(route) {
  if (!isDashboardSection(route) || !await canLeaveEditor()) return;
  state.editor = null;
  showSection(route);
}

document.addEventListener('click', event => {
  if (editorialMenu.open && !editorialMenu.contains(event.target)) editorialMenu.open = false;
  const productControl = event.target.closest('[data-admin-product-editor]');
  if (productControl) {
    event.preventDefault();
    const product = state.items?.find(item => item.kind === 'products' && item.slug === productControl.dataset.adminProductEditor);
    if (product) void openEditor('products',product);
    return;
  }
  const control = event.target.closest('[data-admin-nav]');
  if (!control) return;
  event.preventDefault();
  navigate(control.dataset.adminNav);
});
editorialMenu.addEventListener('keydown',event => {
  if (event.key !== 'Escape' || !editorialMenu.open) return;
  event.preventDefault();
  editorialMenu.open = false;
  focus(editorialMenu.querySelector('summary'));
});

function currentData(record) {
  return record.draft || record.published || record.base || {};
}

function identical(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(key => identical(a[key],b[key]));
}

function entryStatus(record) {
  if (record.pending === 'publish') return 'publishing';
  if (record.pending === 'unpublish') return 'withdrawing';
  if (record.published) return record.draft && !identical(record.draft,record.published) ? 'drafted' : 'published';
  if (record.base) return record.draft ? 'changed' : 'existing';
  return 'draft';
}

function badge(record) {
  const key = entryStatus(record);
  const css = key === 'published' || key === 'drafted' ? 'chip chip--published' : 'chip';
  return create('span',{className:css,text:statusLabels[key],attrs:{'data-status':key}});
}

function imageUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const raw = value.trim();
    const url = new URL(raw,location.origin);
    if (url.username || url.password) return null;
    if (raw.startsWith('/') && !raw.startsWith('//') && url.origin === location.origin) {
      return url.pathname.startsWith('/media/') ? url.href : new URL(raw,publicOrigin).href;
    }
    if (url.protocol === 'https:' && /^https:\/\//i.test(raw)) return url.href;
    return null;
  } catch {
    return null;
  }
}

function mediaImage(url, alt = '') {
  const safe = imageUrl(url);
  if (!safe) return null;
  const img = create('img',{attrs:{src:safe,alt,loading:'lazy',decoding:'async'}});
  img.addEventListener('error', () => { img.hidden = true; });
  return img;
}

function recordRow(record) {
  const data = currentData(record);
  const button = create('button',{className:'catalog-row edit-row',attrs:{type:'button',
    'aria-label':'Edit ' + (data.title || record.slug)}});
  const thumb = create('span',{className:'catalog-thumb','attrs':{'aria-hidden':'true'}});
  const image = mediaImage(data.cover);
  if (image) thumb.append(image);
  button.append(thumb,create('span',{className:'catalog-copy'},[
    create('strong',{text:data.title || record.slug}),
    create('small',{text:kinds[record.kind].label + ' / ' + record.slug}),
  ]),badge(record));
  if (record.updatedAt) {
    const time = new Date(record.updatedAt);
    if (!Number.isNaN(time.valueOf())) button.append(create('time',{className:'catalog-date', text:dateFormat.format(time),attrs:{datetime:time.toISOString()}}));
  }
  button.addEventListener('click', () => openEditor(record.kind,record));
  return button;
}

function message(type, retry) {
  const content = create('div',{className:'empty-state',text:type});
  if (retry) {
    const button = create('button',{className:'button button--quiet',text:'Retry',attrs:{type:'button'}});
    button.addEventListener('click',retry);
    content.append(' ',button);
  }
  return content;
}

function paintOverview() {
  const recent = $('recent-edits');
  if (!state.items) {
    recent?.replaceChildren(message('Loading content…'));
    return;
  }
  if ($('overview-refresh')) $('overview-refresh').hidden = false;
  const items = state.items.filter(record => record.updatedAt)
    .sort((a,b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0,6);
  recent?.replaceChildren(...(items.length ? items.map(recordRow) : [message('Your edits will appear here.')]));
}

function paintCatalog() {
  const {kind} = state;
  $('catalog-title').textContent = kinds[kind].label;
  $('catalog-description').textContent = kinds[kind].description;
  $('catalog-forms-link').hidden = kind !== 'products';
  $('catalog-create').hidden = !canCreate(kind);
  ($('catalog-create').querySelector('span') || $('catalog-create')).textContent = 'New ' + kinds[kind].singular;
  const list = $('catalog-list');
  if (!state.items) {
    list.replaceChildren(message('Loading content…'));
    return;
  }
  const query = $('catalog-search').value.trim().toLocaleLowerCase();
  const selected = $('catalog-filter').value;
  const records = state.items.filter(record => {
    if (record.kind !== kind) return false;
    const data = currentData(record);
    const match = [data.title,record.slug,data.summary,data.category,...(data.tags || [])].some(value => String(value || '').toLocaleLowerCase().includes(query));
    if (!match) return false;
    const entry = entryStatus(record);
    if (selected === 'draft') return ['draft','drafted','changed'].includes(entry);
    if (selected === 'published') return Boolean(record.published || record.base);
    if (selected === 'pending') return Boolean(record.pending);
    return true;
  });
  list.replaceChildren(...(records.length ? records.map(recordRow) : [message(query || selected !== 'all' ? 'No entries match this filter.' : 'No entries yet.')]));
}

async function refreshContent({quiet = false} = {}) {
  const epoch = state.epoch;
  const load = ++state.contentLoad;
  try {
    const {items,publicationAvailable,structuredPublicationAvailable} = await request('/content');
    if (state.epoch !== epoch || load !== state.contentLoad) return false;
    if (!Array.isArray(items)) throw new ApiError('The content list could not be read.');
    state.publicationAvailable = publicationAvailable !== false;
    state.structuredPublicationAvailable = structuredPublicationAvailable === true;
    state.items = items.filter(item => hasOwn(kinds,item.kind) && typeof item.slug === 'string');
    if (state.screen === 'overview') paintOverview();
    if (state.screen === 'catalog') paintCatalog();
    return true;
  } catch (error) {
    if (state.epoch !== epoch || load !== state.contentLoad) return false;
    if (quiet) throw error;
    if (await requireSession(error,'admin-status')) return false;
    status('admin-status',error.message,true);
    const empty = state.screen === 'overview' ? $('recent-edits') : $('catalog-list');
    if (!state.items) empty?.replaceChildren(message('The content list could not be loaded.',() => void refreshContent()));
    return false;
  }
}

$('catalog-filter').replaceChildren(...[['all','All statuses'],['draft','Drafts'],['published','Published'],['pending','Pending']]
  .map(([value,label]) => create('option',{text:label,attrs:{value}})));
$('catalog-search').addEventListener('input',paintCatalog);
$('catalog-filter').addEventListener('change',paintCatalog);
$('catalog-create').addEventListener('click',() => openEditor(state.kind));
$('new-product')?.addEventListener('click',() => openEditor('products'));
$('new-article')?.addEventListener('click',() => openEditor('articles'));
$('overview-refresh')?.addEventListener('click',() => { status('admin-status'); void refreshContent(); });

function blankFields(data = {}, kind = state.kind) {
  const editorial = isEditorial(kind);
  const copy = {};
  stringFields.forEach(key => { copy[key] = typeof data[key] === 'string' ? data[key] : ''; });
  if (editorial) {
    for (const key of [...editorialText,'date','actionUrl']) copy[key] = typeof data[key] === 'string' ? data[key] : '';
    copy.tags = Array.isArray(data.tags) ? [...data.tags] : [];
  }
  if (kind === 'services' && data.planPrices && typeof data.planPrices === 'object') copy.planPrices=JSON.parse(JSON.stringify(data.planPrices));
  if (kind === 'articles' && data.byline) copy.byline = data.byline;
  if (kind === 'articles' && data.structuredBody) copy.structuredBody = JSON.parse(JSON.stringify(data.structuredBody));
  copy.enabled = data.enabled !== false;
  copy.price = typeof data.price === 'number' ? data.price : null;
  if (typeof data.coverDecorative === 'boolean') copy.coverDecorative = data.coverDecorative;
  copy.gallery = Array.isArray(data.gallery) ? [...data.gallery] : [];
  if (Array.isArray(data.galleryAlt)) copy.galleryAlt = [...data.galleryAlt];
  copy.includes = Array.isArray(data.includes) ? [...data.includes] : [];
  copy.localizations = {};
  for (const [locale] of locales.slice(1)) {
    const translation = data.localizations?.[locale];
    if (!translation || typeof translation !== 'object') continue;
    const allowed = editorial
      ? [...textFields.filter(key => key !== 'planNotes'),...editorialText,'tags','galleryAlt',...(kind === 'articles' ? ['structuredBody','cover','byline'] : [])]
      : [...textFields,'includes','galleryAlt'];
    const fields = Object.fromEntries(allowed.filter(key => hasOwn(translation,key))
      .map(key => [key,translation[key] && typeof translation[key] === 'object' ? JSON.parse(JSON.stringify(translation[key])) : translation[key]]));
    if (Object.keys(fields).length) copy.localizations[locale] = fields;
  }
  return copy;
}

async function openEditor(kind, record = null) {
  if (!record && !canCreate(kind)) return;
  if (!await canLeaveEditor()) return;
  state.kind = kind;
  state.editor = {
    record, slug: record?.slug || '', slugEdited: Boolean(record), tab:'content', lang:'en',
    data:blankFields(record ? currentData(record) : {}), dirty:false, busy:false, revisionKnown:true,
  };
  showEditor();
}

function showEditor() {
  status('editor-save-status');
  openScreen('editor',false);
  paintEditor();
  setEditorBusy(false);
  publicationStatus();
  focus($('editor-title'));
  if (state.kind === 'products') void loadProductCategories(state.editor);
}

function setEditorBusy(busy) {
  if (!state.editor) return;
  state.editor.busy = busy;
  $('editor-form').setAttribute('aria-busy',String(busy));
  $('editor-fields').inert = busy;
  for (const button of $('editor-view').querySelectorAll('[data-editor-tab],[data-editor-locale],#editor-preview-button')) button.disabled = busy;
  paintEditorActions();
}

function paintEditorActions() {
  const editor = state.editor;
  const record = editor.record;
  const pending = record?.pending;
  const blocked = editor.busy || editor.saving || !editor.revisionKnown;
  const save = $('editor-save');
  save.disabled = blocked || Boolean(pending) || Boolean(record && !editor.dirty);
  $('editor-back').disabled = editor.busy;
  const actions = [
    ['editor-publish',Boolean(record) && pending !== 'unpublish', !state.publicationAvailable || editor.dirty || !record?.draft || entryStatus(record) === 'published' || state.kind === 'articles' && !state.structuredPublicationAvailable && [editor.data,...Object.values(editor.data.localizations)].some(copy => copy.structuredBody?.blocks?.length)],
    ['editor-unpublish',Boolean(record?.published) && pending !== 'publish', !state.publicationAvailable || editor.dirty],
    ['editor-restore',Boolean(record?.published && record?.draft && !identical(record.draft,record.published)) && !pending, editor.dirty],
    ['editor-delete',Boolean(record?.draft && !record?.base && !record?.published) && !pending, editor.dirty],
  ];
  for (const [id, visible, disabled] of actions) {
    const button = $(id);
    if (!button) continue;
    button.hidden = !visible;
    button.disabled = blocked || disabled;
  }
  const publish = $('editor-publish');
  (publish.querySelector('span') || publish).textContent = pending === 'publish' ? 'Retry publish' : 'Publish';
  $('editor-unpublish').textContent = pending === 'unpublish' ? 'Retry unpublish' : 'Unpublish';
}

function publicationStatus() {
  if (state.editor.record?.pending) status('editor-save-status','The publication has not been confirmed. Retry it to complete the change.',true);
  else if (!state.publicationAvailable) status('editor-save-status','Publishing is unavailable. You can still save drafts.');
}

function scheduleDraft(editor){
  clearTimeout(editor.draftTimer);
  if(!editor.auto || !editor.dirty || !editor.record?.draft || editor.record.pending)return;
  editor.draftTimer=setTimeout(async()=>{
    if(state.editor!==editor||state.screen!=='editor'||!editor.auto||!editor.dirty||editor.busy||!editor.revisionKnown)return;
    const invalid=editorValidation();
    if(invalid){status('editor-save-status',invalid[2],true);return}
    const revision=editor.record.revision,version=editor.change;
    editor.saving=true;
    paintEditorActions();status('editor-save-status','Saving draft…');
    try{
      const {item}=await request(endpoint(editor),{method:'PUT',body:{revision,data:editor.data}});
      if(state.editor!==editor)return;
      if(!item?.draft||item.revision!==revision+1)throw new Error('Check the saved revision before continuing.');
      editor.record=item;
      if(state.items)state.items=state.items.map(entry=>entry.kind===item.kind&&entry.slug===item.slug?item:entry);
      editor.dirty=version!==editor.change;
      status('editor-save-status',editor.dirty?'Unsaved changes':'Draft saved.');
      const chip=badge(item);
      $('editor-badge').textContent=chip.textContent;
      $('editor-badge').dataset.status=chip.dataset.status;
      if(editor.dirty)scheduleDraft(editor);
    }catch(error){
      if(state.editor!==editor)return;
      editor.auto=false;
      $('studio-auto').checked=false;
      status('editor-save-status',error.statusCode===409?'Draft changed elsewhere. Save manually to review the conflict.':'Autosave paused. Use Save draft to retry.',true);
    }finally{editor.saving=false;if(state.editor===editor)paintEditorActions()}
  },2200);
}

function updateDirty() {
  state.editor.dirty = true;
  if(state.kind==='articles'){state.editor.change=(state.editor.change||0)+1;scheduleDraft(state.editor)}
  paintEditorActions();
  if (state.editor.revisionKnown) status('editor-save-status','Unsaved changes');
}

function field(key, label, {type = 'text', help = '', required = false, lines = false, localized = false, max = 5000,
  options, selected, disabled = false} = {}) {
  const editor = state.editor;
  const source = localized ? editor.data.localizations[editor.lang] || {} : editor.data;
  const value = key === 'slug' ? editor.slug : source[key];
  const attrs = {id:'field-' + key,'data-field':key,name:key,required:required ? '' : null};
  const maxlength = fieldLimits[key] || max;
  let control;
  if (options) {
    control = create('select',{attrs},
      options.map(([value,text,unavailable]) => create('option',{text,attrs:{value,disabled:unavailable ? '' : null}})));
    control.value = selected ?? value ?? '';
  } else if (type === 'textarea') {
    control = create('textarea',{attrs:{...attrs,maxlength,rows:key === 'body' ? 8 : 3}});
    control.value = lines ? (Array.isArray(value) ? value.join('\n') : '') : value || '';
  } else {
    control = create('input',{attrs:{...attrs,maxlength,type}});
    if (type === 'checkbox') control.checked = value;
    else control.value = value ?? '';
  }
  if (localized) {
    control.dataset.localized = '';
    control.lang = editor.lang;
    control.dir = rtlLocales.has(editor.lang) ? 'rtl' : 'ltr';
    if (type !== 'checkbox') {
      const fallback = editor.data[key];
      control.placeholder = Array.isArray(fallback) ? fallback.join('\n') : fallback || 'Uses English when empty';
    }
  }
  if (lines) control.dataset.lines = '';
  if (key === 'slug') {
    control.pattern = '[a-z0-9]+(?:-[a-z0-9]+)*';
    control.autocapitalize = 'none';
    control.spellcheck = false;
    control.readOnly = Boolean(editor.record);
  }
  if (type === 'number') { control.min = '0'; control.max = '1000000'; control.step = '0.01'; }
  control.disabled = disabled || Boolean(editor.record?.pending);
  if (help) control.setAttribute('aria-describedby','field-help-' + key);
  const labelNode = create('label',{className:type === 'checkbox' ? 'field field--check' : 'field'},[
    create('span',{text:label}),control,
  ]);
  if (help) labelNode.append(create('small',{text:help,attrs:{id:'field-help-' + key}}));
  return labelNode;
}

function productCategorySelection(editor) {
  const settings = editor.productCatalog;
  const categories = settings?.categories ?? [];
  const value = editor.data.category.trim();
  const legacyId = editor.record && settings?.assignments?.[editor.record.slug]?.categoryId;
  const alias = value.toLowerCase();
  const category = categories.find(item => item.id === value)
    ?? categories.find(item => item.id === legacyId && item.active !== false)
    ?? categories.find(item => item.id === alias || item.label.trim().toLowerCase() === alias);
  return {category,value:category?.id ?? value,categories};
}

function productCategoryField(editor) {
  const {category,value,categories} = productCategorySelection(editor);
  const active = categories.filter(item => item.active !== false);
  const options = active.map(item => [item.id,item.label]);
  if (!value) {
    const placeholder = editor.productCatalog ? 'Choose a category' : editor.categoryError ? 'Categories unavailable' : 'Loading categories…';
    options.unshift(['',placeholder,true]);
  } else if (!active.some(item => item.id === value)) {
    options.unshift([value,category ? category.label + ' (inactive)' : value + (editor.productCatalog ? ' (legacy category)' : ''),
      Boolean(category)]);
  }
  let help = 'Categories come from Catalog & Forms. Publish to apply a category change to this product’s order form.';
  if (editor.categoryError) help = 'Could not load categories. The current category is preserved.';
  else if (!editor.productCatalog) help = 'Loading categories from Catalog & Forms…';
  else if (!active.length) help = 'Activate a category in Catalog & Forms to assign it here.';
  const wrapper = create('div',{attrs:{'data-editor-product-category':''}},[
    field('category','Category',{options,selected:value,disabled:!editor.productCatalog || !active.length,
      help:'Shared across languages. ' + help}),
  ]);
  if (editor.categoryError) {
    const retry = create('button',{className:'button button--quiet',text:'Retry loading categories',attrs:{type:'button'}});
    retry.addEventListener('click',() => void loadProductCategories(editor));
    wrapper.append(retry);
  }
  return wrapper;
}

async function loadProductCategories(editor) {
  const update = () => $('editor-fields').querySelector('[data-editor-product-category]')?.replaceWith(productCategoryField(editor));
  if (editor.categoryError) {
    editor.categoryError = false;
    update();
  }
  let settings;
  try {
    ({settings} = await request('/operations/settings'));
    if (!Array.isArray(settings?.categories)) throw new ApiError('The product categories could not be read.');
  } catch (error) {
    if (state.editor !== editor || await requireSession(error,'editor-save-status') || state.editor !== editor) return;
    editor.categoryError = true;
    update();
    return;
  }
  if (state.editor !== editor) return;
  editor.productCatalog = settings;
  update();
  paintPreview();
}

function fieldsForTab() {
  const {tab, lang} = state.editor;
  const english = lang === 'en';
  const local = {localized:!english};
  const page = state.kind === 'pages';
  const article = state.kind === 'articles';
  const editorial = isEditorial(state.kind);
  const product = state.kind === 'products';
  const originalProduct = product && state.editor.record?.base;
  if (tab === 'media') {
    return [
      ...(article && !english ? [field('cover','Translated cover image URL',{...local,help:'Leave blank to use the original cover.'})] : []),
      ...(english ? [
        field('cover',page ? 'Social sharing image URL' : 'Cover image URL',{help:'Use an uploaded image, a site-relative path, or an https URL.'}),
        ...(page ? [] : [field('gallery','Gallery image URLs',{type:'textarea',lines:true,help:'One image URL or site-relative path per line. Up to 8 images.'})]),
      ] : []),
      ...(page ? [] : [
        field('coverDecorative','Decorative cover image',{type:'checkbox',help:'Applies to every language. Choose this when the cover adds no information beyond the surrounding text.'}),
        field('coverAlt','Cover image description',{...local,disabled:state.editor.data.coverDecorative,
          help:'Describe what the cover shows or why it matters in a short sentence. Update the description when you replace the cover.'}),
        galleryDescriptionFields(state.editor),
      ]),
      ...(english ? [mediaControls()] : []),
    ];
  }
  if (tab === 'pricing') {
    if (editorial) return [
      ...(english ? [field('date','Publication date',{type:'date',help:article ? 'The date displayed on the article.' : ''}),field('category','Category')] : []),
      field('tags','Topics',{...local,type:'textarea',lines:true,help:'Up to 12 topics, one per line.'}),
      ...(article ? [] : [field('role','Role',local),field('client','Client',local)]),
      field('actionLabel',article ? 'Button text' : 'Action label',{...local,help:article ? 'Optional action shown after the article.' : ''}),
      ...(english ? [field('actionUrl',article ? 'Button destination' : 'Action destination',{help:'Use a site-relative path starting with / or an HTTPS URL.'})] : []),
    ];
    if (state.kind === 'services') return english ? [servicePriceEditor(document,state.editor,priceSeed,updateDirty),field('planNotes','Plan notes',{type:'textarea',max:3000})] : [field('planNotes','Plan notes',{...local,type:'textarea',max:3000})];
    return [
      ...(english ? [field('price','Price in USD',{type:'number',help:originalProduct ? 'Clear the amount to use the original catalog price. Enter 0 for “Free”.' : 'Clear the amount for “By quote”. Enter 0 for “Free”.'})] : []),
      field('planNotes','Plan notes',{...local,type:'textarea',max:3000}),
    ];
  }
  if (tab === 'seo') return [
    field('seoTitle','SEO title',{...local,max:160,help:article ? 'Leave blank to use the article title.' : ''}),
    field('seoDescription','SEO description',{...local,type:'textarea',max:320,help:article ? 'Leave blank to use the article summary.' : ''}),
  ];
  const body = field('body',article ? 'Article body' : 'Body',{...local,type:'textarea',max:16000,
    help:editorial && !article ? 'Use blank lines between paragraphs, # for headings, and - or 1. for lists.' : ''});
  return [
    field('title','Title',{...local,required:english,max:160}),
    ...(article ? [field('byline','Author display name',{...local,max:120,help:'Use the author’s name in this language.'})] : []),
    ...(english ? [field('slug','Slug',{required:true,max:64,help:'The stable URL identifier. Use lowercase letters, digits and hyphens.'})] : []),
    ...(product ? [productCategoryField(state.editor)] : []),
    field('summary','Summary',{...local,type:'textarea',max:600,help:article ? 'A short introduction for the Journal and article header.' : ''}),
    article ? articleComposer(body,publicOrigin) : body,
    ...(article ? [articleBlockEditor(document,BLOCK_TYPES,(english ? state.editor.data : state.editor.data.localizations[lang])?.structuredBody,value => {
      const target=english ? state.editor.data : (state.editor.data.localizations[lang] ??= {});
      target.structuredBody=value;updateDirty();paintPreview();
    },lang,{origin:publicOrigin,previewMediaOrigin:location.origin,
      selection:(state.editor.positions??={})[lang]??-1,
      remember:n=>{state.editor.positions[lang]=n},
      mediaItems:async()=>{if(state.media)return state.media;const {items}=await request('/media');if(!Array.isArray(items))throw new ApiError('Media library unavailable.');state.media=items.filter(item=>imageUrl(item.url));return state.media;}
    })] : []),
    ...(page || editorial ? [] : [field('includes','What’s included',{...local,type:'textarea',lines:true,help:'One item per line.'})]),
    ...(english && !product && !page && !editorial ? [field('category','Category',{max:72})] : []),
    ...(english && !page && !editorial && !originalProduct ? [field('platform','Platform',{max:48})] : []),
    ...(english && !page ? [field('enabled','Visible when published',{type:'checkbox'})] : []),
  ];
}

function setGalleryDescriptions(copy, descriptions) {
  while (descriptions.length && descriptions[descriptions.length - 1] == null) descriptions.pop();
  if (descriptions.length) copy.galleryAlt = Array.from(descriptions, value => value ?? null);
  else delete copy.galleryAlt;
}

function fieldLines(value) {
  return value.split('\n').map(line => line.trim()).filter(Boolean);
}

function collectGalleryUrls(editor) {
  const control = $('field-gallery');
  if (!control) return;
  const urls = fieldLines(control.value);
  if (urls.length !== editor.data.gallery.length || urls.some((url,index) => url !== editor.data.gallery[index])) updateGallery(editor,urls);
}

function updateGallery(editor, urls) {
  const positions = new Map();
  editor.data.gallery.forEach((url, index) => {
    if (!positions.has(url)) positions.set(url,[]);
    positions.get(url).push(index);
  });
  const indices = urls.map(url => positions.get(url)?.shift());
  const {localizations} = editor.data;
  for (const copy of [editor.data,...Object.values(localizations)]) {
    const previous = copy.galleryAlt;
    if (previous) setGalleryDescriptions(copy, indices.map(index => previous[index] ?? null));
  }
  for (const [lang,copy] of Object.entries(localizations)) {
    if (!Object.keys(copy).length) delete localizations[lang];
  }
  editor.data.gallery = urls;
  $('editor-fields').querySelector('[data-gallery-descriptions]')?.replaceWith(galleryDescriptionFields(editor));
}

function updateCover(editor, url) {
  if (state.kind !== 'pages' && url && url !== editor.data.cover && editor.data.coverDecorative === undefined) {
    editor.data.coverDecorative = false;
  }
  editor.data.cover = url;
}

function galleryDescriptionFields(editor) {
  const group = create('div',{attrs:{'data-gallery-descriptions':''}});
  if (!editor.data.gallery.length) return group;
  const {lang,data} = editor;
  const localized = lang !== 'en';
  const existing = localized ? data.localizations[lang]?.galleryAlt : data.galleryAlt;
  const pending = Boolean(editor.record?.pending);
  const grid = create('div',{className:'media-list'});
  group.append(create('fieldset',{},[
    create('legend',{text:'Gallery image descriptions'}),
    create('small',{text:localized
      ? 'Describe each image in this language. A blank description uses English unless you mark the image decorative.'
      : 'Describe what each image adds. Mark it decorative when its information is already available in nearby text.'}),
    grid,
  ]));
  data.gallery.slice(0,8).forEach((url,index) => {
    const title = 'Gallery image ' + (index + 1);
    const alt = existing?.[index];
    const input = create('input',{attrs:{type:'text',maxlength:fieldLimits.coverAlt,lang,
      dir:rtlLocales.has(lang) ? 'rtl' : 'ltr','data-gallery-alt':index,
      'aria-label':title + ' description',placeholder:localized ? data.galleryAlt?.[index] || 'Uses English when empty' : null}});
    input.value = alt ?? '';
    input.disabled = pending || alt === '';
    const decorative = create('input',{attrs:{type:'checkbox','data-gallery-decorative':index,'aria-label':title + ' is decorative'}});
    decorative.checked = alt === '';
    decorative.disabled = pending;
    const save = () => {
      if (state.editor !== editor || editor.busy || pending) return;
      const copy = localized ? data.localizations[lang] ??= {} : data;
      const descriptions = [...(copy.galleryAlt ?? [])];
      descriptions[index] = decorative.checked ? '' : input.value.trim() || null;
      setGalleryDescriptions(copy,descriptions);
      if (localized && !Object.keys(copy).length) delete data.localizations[lang];
      updateDirty();
    };
    input.addEventListener('input',save);
    decorative.addEventListener('change',() => {
      input.disabled = decorative.checked;
      save();
      paintPreview();
    });
    const thumb = mediaImage(url);
    grid.append(create('div',{className:'media-card'},[
      ...(thumb ? [thumb] : []),create('strong',{text:title}),
      create('label',{className:'field'},[create('span',{text:'Description'}),input]),
      create('label',{className:'field field--check'},[create('span',{text:'Decorative'}),decorative]),
    ]));
  });
  return group;
}

function paintFields() {
  const {tab, lang, busy} = state.editor;
  for (const button of $('editor-tabs').querySelectorAll('[data-editor-tab]')) {
    const selected = button.dataset.editorTab === tab;
    button.hidden = state.kind === 'pages' && button.dataset.editorTab === 'pricing';
    button.setAttribute('aria-pressed',String(selected));
    if (selected) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
    button.disabled = busy;
  }
  for (const button of $('editor-locales').querySelectorAll('[data-editor-locale]')) {
    button.setAttribute('aria-pressed',String(button.dataset.editorLocale === lang));
    button.disabled = busy;
  }
  const fields = $('editor-fields');
  const parts=fieldsForTab();
  const studio=parts.find(node=>node?.attachFields);
  if(studio){
    studio.attachFields(parts.filter(node=>node!==studio));
    const base=state.editor.data;
    if(lang!=='en' && !base.localizations[lang]?.structuredBody?.blocks?.length && base.structuredBody?.blocks?.length){
      const scaffold=create('button',{className:'button button--quiet',text:'Use original layout without text',attrs:{type:'button'}});
      scaffold.addEventListener('click',()=>{
        const copy=base.localizations[lang]??={};
        if(copy.structuredBody?.blocks?.length)return;
        copy.structuredBody={version:1,blocks:base.structuredBody.blocks.map(({id,type,card})=>({id,type,...(card?{card:{...card}}:{})}))};
        updateDirty();paintFields();
      });
      studio.querySelector('.studio-rail').append(scaffold);
    }
    fields.replaceChildren(studio);
    paintPreview();
  }else fields.replaceChildren(...parts);
  if (tab === 'media' && lang === 'en') void refreshMedia();
}

function studioPreview(open){
  $('editor-view').classList.toggle('studio-reading',open);
  $('editor-preview-button').querySelector('span').textContent=open?'Edit':'Preview';
  $('editor-preview-button').setAttribute('aria-pressed',String(open));
}

function paintEditor() {
  const studio=state.kind==='articles';
  $('editor-view').classList.toggle('ys-studio',studio);
  if(studio || $('editor-view').classList.contains('studio-reading'))studioPreview(false);
  if(studio && !$('studio-width')){
    const width=create('button',{className:'button button--quiet',text:'Mobile preview',attrs:{type:'button',id:'studio-width','aria-pressed':'false'}});
    width.addEventListener('click',()=>{
      const mobile=$('editor-preview').classList.toggle('studio-narrow');
      width.setAttribute('aria-pressed',String(mobile));
      width.textContent=mobile?'Full width':'Mobile preview';
    });
    $('preview-title').after(width);
  }
  $('studio-auto-label')?.remove();
  if(studio && state.editor.record?.draft){
    const editor=state.editor,check=create('input',{attrs:{type:'checkbox',id:'studio-auto'}});
    check.checked=Boolean(editor.auto);
    check.addEventListener('change',()=>{editor.auto=check.checked;scheduleDraft(editor)});
    $('editor-view').querySelector('.editor-footer').prepend(create('label',{attrs:{id:'studio-auto-label'}},[check,document.createTextNode(' Autosave')]));
  }
  const footer=$('editor-form').querySelector('.editor-footer')||$('editor-view').querySelector('.editor-footer');
  if(studio){
    $('editor-save').setAttribute('form','editor-form');
    $('editor-view').querySelector('.editor-heading-actions').prepend(footer);
  }else{
    if(footer.parentElement!==$('editor-form'))$('editor-form').append(footer);
    $('editor-save').removeAttribute('form');$('studio-width')?.remove();$('editor-preview').classList.remove('studio-narrow');
  }
  const {record, data} = state.editor;
  $('editor-title').textContent = record ? data.title || record.slug : 'New ' + kinds[state.kind].singular;
  const statusBadge = record ? badge(record) : create('span',{className:'chip',text:'New draft'});
  $('editor-badge').className = statusBadge.className;
  $('editor-badge').textContent = statusBadge.textContent;
  $('editor-badge').dataset.status = statusBadge.dataset.status || 'draft';
  const editorial = isEditorial(state.kind);
  const previewName = state.kind === 'products' ? 'Store' : kinds[state.kind].singular.replace(/^./,letter => letter.toUpperCase());
  if ($('preview-title')) $('preview-title').textContent = previewName + ' preview';
  const pricing = $('editor-tabs').querySelector('[data-editor-tab="pricing"]');
  pricing.textContent = editorial ? 'Details' : 'Pricing';
  $('editor-locales').replaceChildren(...locales.map(([key,label]) =>
    create('button',{className:'segment-item',text:label,attrs:{type:'button','data-editor-locale':key,lang:key}})));
  paintFields();
  paintPreview();
  paintEditorActions();
}

$('editor-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-editor-tab]');
  if (!tab || state.editor.busy || state.editor.tab === tab.dataset.editorTab) return;
  state.editor.tab = tab.dataset.editorTab;
  paintFields();
});

$('editor-locales').addEventListener('click', event => {
  const button = event.target.closest('[data-editor-locale]');
  if (!button || state.editor.busy || state.editor.lang === button.dataset.editorLocale) return;
  const before=button.getBoundingClientRect().top;
  clearTimeout(articlePreviewTimer);
  state.editor.lang = button.dataset.editorLocale;
  paintFields();
  if(state.kind!=='articles'||state.editor.tab!=='content')paintPreview();
  if(state.kind==='articles'){
    button.focus({preventScroll:true});
    window.scrollBy?.(0,button.getBoundingClientRect().top-before);
  }
});

function editField(event) {
  const input = event.target.closest('[data-field]');
  const editor = state.editor;
  if (!input || !editor || editor.busy) return;
  const key = input.dataset.field;
  const galleryURL = key === 'gallery';
  if ((input.localName === 'select' || galleryURL) !== (event.type === 'change')) {
    if (galleryURL) updateDirty();
    return;
  }
  if (key === 'slug') {
    editor.slug = input.value.trim().toLowerCase();
    editor.slugEdited = true;
  } else {
    let value = input.value;
    if (input.dataset.lines !== undefined) value = fieldLines(value);
    if (input.type === 'checkbox') value = input.checked;
    if (input.type === 'number') value = input.value === '' ? null : input.valueAsNumber;
    if (key === 'gallery') updateGallery(editor,value);
    else if (key === 'cover' && input.dataset.localized === undefined) updateCover(editor,value.trim());
    else if (input.dataset.localized !== undefined) {
      const override = editor.data.localizations[editor.lang] ??= {};
      if (!value || Array.isArray(value) && !value.length) delete override[key];
      else override[key] = value;
      if (!Object.keys(override).length) delete editor.data.localizations[editor.lang];
    } else editor.data[key] = value;
    if (key === 'title' && !editor.slugEdited && editor.lang === 'en') {
      editor.slug = String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
        .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,64).replace(/-$/,'');
      $('field-slug').value = editor.slug;
    }
  }
  updateDirty();
  if (key === 'coverDecorative' && $('field-coverAlt')) $('field-coverAlt').disabled = input.checked;
  if (key === 'coverDecorative' || galleryURL) paintPreview();
  if (key === 'category' && state.kind === 'products') paintPreview();
  if (state.kind === 'articles') {
    clearTimeout(articlePreviewTimer);
    articlePreviewTimer = setTimeout(() => {
      if (state.editor === editor && state.screen === 'editor') paintPreview();
    },180);
  }
}
$('editor-fields').addEventListener('input',editField);
$('editor-fields').addEventListener('change',editField);

$('editor-back').addEventListener('click',async () => {
  if (await canLeaveEditor()) {
    state.editor = null;
    openScreen('catalog');
  }
});

function parsedDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10) === value ? date : null;
}

function actionHref(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw || /[\s\\<>"'\u0000-\u001f]/u.test(raw) || raw.startsWith('//')) return null;
  try {
    const url = new URL(raw,publicOrigin);
    if (url.username || url.password) return null;
    if (raw.startsWith('/') && url.origin === publicOrigin) return url.href;
    return /^https:\/\//i.test(raw) && url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function editorialBody(source) {
  const body = create('div',{className:'preview-editorial-body'});
  let paragraph = [];
  let list;
  function flush() {
    if (!paragraph.length) return;
    body.append(create('p',{className:'preview-body',text:paragraph.join('\n')}));
    paragraph = [];
  }
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const bullet = line.match(/^(?:(\d{1,5})\.|[-+*])\s+(.+)$/);
    if (heading) {
      flush();
      list = null;
      const level = Math.min(heading[1].length + 3,6);
      body.append(create('h' + level,{text:heading[2]}));
    } else if (bullet) {
      flush();
      const tag = bullet[1] ? 'ol' : 'ul';
      if (list?.localName !== tag) {
        list = create(tag,{attrs:{start:bullet[1] && bullet[1] !== '1' ? bullet[1] : null}});
        body.append(list);
      }
      list.append(create('li',{text:bullet[2]}));
    } else {
      list = null;
      if (line) paragraph.push(line);
      else flush();
    }
  }
  flush();
  return body;
}

function previewEditorial(copy, data, lang, articleCover) {
  const article = state.kind === 'articles';
  const date = parsedDate(data.date);
  if (date || !article && (data.role || data.client)) {
    const meta = create('div',{className:'preview-editorial-meta'});
    if (date) meta.append(create('time',{text:new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(date),attrs:{datetime:data.date}}));
    if (!article && data.role) meta.append(create('span',{text:data.role}));
    if (!article && data.client) meta.append(create('span',{text:data.client}));
    copy.append(meta);
  }
  if (data.tags.length) copy.append(create('ul',{className:'preview-tags',attrs:{'aria-label':'Topics',role:'list'}},data.tags.map(tag => create('li',{text:tag}))));
  if (articleCover) copy.append(articleCover);
  if (data.body) copy.append(article ? renderArticleMarkdown(document,data.body,publicOrigin) : editorialBody(data.body));
  if (article && data.structuredBody?.blocks?.length) {
    const blocks=create('div',{className:'preview-article-body'});
    blocks.innerHTML=renderArticleBlocks(data.structuredBody,{origin:publicOrigin,previewMediaOrigin:location.origin,lang});
    mountArticleCharts(blocks);
    mountArticleInteractions(blocks);
    mountReferenceInteractions(blocks);
    copy.append(blocks);
  }
  const href = actionHref(data.actionUrl);
  if (href && data.actionLabel) copy.append(create('a',{className:'button button--primary',text:data.actionLabel,attrs:{href,target:'_blank',rel:'noopener noreferrer'}}));
}

function paintPreview() {
  const editor = state.editor;
  const preview = $('editor-preview');
  if (!preview || !editor) return;
  const translation = editor.data.localizations[editor.lang];
  const data = {...editor.data,...translation};
  const cover = mediaImage(data.cover,data.coverDecorative ? '' : data.coverAlt);
  const art = create('div',{className:'preview-art'});
  if (cover) art.append(cover);
  else art.append(create('div',{className:'preview-placeholder',text:'No cover image'}));
  const title = create('h3',{text:data.title || 'Untitled ' + kinds[state.kind].singular});
  const description = create('p',{text:data.summary || ''});
  const editorial = isEditorial(state.kind);
  const article = state.kind === 'articles';
  const copy = create('div',{className:'preview-copy',attrs:{lang:editor.lang,dir:rtlLocales.has(editor.lang) ? 'rtl' : 'ltr'}},[title]);
  const category = state.kind === 'products' ? productCategorySelection(editor).category?.label ?? data.category : data.category;
  if (article) copy.append(create('p',{text:data.byline || 'Yasin Sarveghad'}));
  if (category || data.platform) copy.append(create('span',{className:'chip',text:[category,data.platform].filter(Boolean).join(' · ')}));
  if (data.summary) copy.append(description);
  if (editorial) previewEditorial(copy,data,editor.lang,article && cover ? art : null);
  else {
    if (data.body) copy.append(create('p',{className:'preview-body',text:data.body}));
    if (state.kind !== 'pages') {
      const price = data.price === null || !Number.isFinite(data.price) ? 'By quote' : data.price === 0 ? 'Free' : priceFormat.format(data.price);
      copy.append(create('strong',{className:'preview-price',text:price}));
    }
    if (data.includes.length) copy.append(create('ul',{},data.includes.map(line => create('li',{text:String(line)}))));
    if (data.planNotes) copy.append(create('p',{className:'preview-notes',text:data.planNotes}));
  }
  if (data.gallery.length) {
    const images = data.gallery.map((url,index) =>
      mediaImage(url,translation?.galleryAlt?.[index] ?? editor.data.galleryAlt?.[index])).filter(Boolean);
    const gallery = create('div',{className:'preview-gallery'},images);
    if (gallery.childNodes.length) copy.append(gallery);
  }
  const live = publicUrl(editor.record);
  if (live) copy.append(create('a',{className:'button button--quiet',text:'View published ' + kinds[state.kind].singular,
    attrs:{href:live,target:'_blank',rel:'noopener noreferrer'}}));
  if(article){
    $('editor-title').textContent=data.title||'New article';
    const hero=[create('h2',{text:data.title||'Untitled article'}),create('strong',{text:data.byline||'Yasin Sarveghad'})];
    if(data.summary)hero.push(create('p',{text:data.summary}));
    if(cover)hero.push(cover.cloneNode());
    if(data.body)hero.push(renderArticleMarkdown(document,data.body,publicOrigin));
    const fallback=editor.lang!=='en' && (!translation?.title || (!translation?.body&&editor.data.body) || (!translation?.structuredBody?.blocks?.length&&editor.data.structuredBody?.blocks?.length));
    if(fallback){
      const note=create('p',{className:'studio-fallback',text:'Translation incomplete · Original content shown for reference only.'});
      hero.unshift(note);copy.prepend(note.cloneNode(true));
    }
    $('editor-fields').querySelector('.article-block-editor')?.updateHero(hero);
  }
  preview.replaceChildren(...(article ? [copy] : [art,copy]));
  if(article && copy.querySelector('.preview-gallery img')) journalGallery(copy.querySelector('.preview-gallery'));
}

function publicUrl(record) {
  const live = record?.published || record?.base;
  if (!live || live.enabled === false || record.pending === 'unpublish') return null;
  if (isEditorial(record.kind)) return new URL(kinds[record.kind].publicPath + encodeURIComponent(record.slug) + '/',publicOrigin).href;
  if (record.kind === 'products') {
    const url = new URL(record.base ? '/templates/' + encodeURIComponent(record.slug) + '/' : '/templates/product/',publicOrigin);
    if (!record.base) url.searchParams.set('item',record.slug);
    return url.href;
  }
  if (record.kind === 'services' && record.base) return new URL('/services/' + encodeURIComponent(record.slug) + '/',publicOrigin).href;
  return null;
}

$('editor-preview-button')?.addEventListener('click',() => {
  paintPreview();
  if(state.kind==='articles'){
    const open=!$('editor-view').classList.contains('studio-reading');
    studioPreview(open);
    if(!open){focus($('editor-preview-button'));return}
  }
  const preview = $('editor-preview');
  preview.scrollIntoView?.({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  focus(preview);
});

function mediaControls() {
  const pending = state.editor.record?.pending;
  const upload = create('input',{attrs:{id:'media-upload',type:'file',accept:mediaTypes.join(','),disabled:pending ? '' : null}});
  const uploadLabel = create('label',{className:'field'},[create('span',{text:'Upload image'}),upload]);
  const uploadStatus = create('small',{attrs:{id:'media-status',role:'status'}});
  const mediaList = create('div',{className:'media-grid',attrs:{id:'media-list'}});
  const button = create('button',{className:'button button--quiet',text:'Upload',attrs:{type:'button',disabled:pending ? '' : null}});
  button.addEventListener('click',() => void uploadMedia(upload,button));
  return create('div',{className:'media-selector'},[uploadLabel,button,uploadStatus,mediaList]);
}

function useMedia(item, target) {
  const editor = state.editor;
  if (!editor || editor.busy || editor.record?.pending || !imageUrl(item.url)) return;
  const gallery = $('field-gallery');
  if (target === 'cover') {
    updateCover(editor,item.url);
    $('field-cover').value = editor.data.cover;
  } else {
    if (!gallery || editor.data.gallery.includes(item.url)) return;
    if (editor.data.gallery.length >= 8) return status('media-status','The gallery can contain up to 8 images.',true);
    updateGallery(editor,[...editor.data.gallery,item.url]);
    gallery.value = editor.data.gallery.join('\n');
  }
  updateDirty();
  paintPreview();
  status('media-status',target === 'cover' ? 'Cover selected.' : 'Added to gallery.');
}

function insertArticleMedia(item) {
  const editor = state.editor;
  if (state.kind !== 'articles' || !editor || editor.busy || editor.record?.pending) return;
  const image = articleImageMarkdown(item.url,publicOrigin);
  if (!image) return status('media-status','This image URL cannot be used in the article.',true);
  const body = [editor.data.body.trimEnd(),image].filter(Boolean).join('\n\n');
  if (body.length > fieldLimits.body) return status('media-status','Adding the image would exceed the article length limit.',true);
  editor.data.body = body;
  editor.tab = 'content';
  updateDirty();
  paintFields();
  paintPreview();
  const control = $('field-body');
  focus(control);
  const caption = body.length - image.length + 2;
  control.setSelectionRange(caption,caption);
  status('editor-save-status','Add a short description between the brackets. Leave them empty if the image is decorative.');
}

function paintMedia() {
  const target = $('media-list');
  if (!target || !state.media) return;
  if (!state.media.length) {
    target.replaceChildren(message('Uploaded images will appear here.'));
    return;
  }
  target.replaceChildren(...state.media.map(item => {
    const photo = mediaImage(item.url);
    const cover = create('button',{className:'button button--quiet',text:'Use as cover',attrs:{type:'button'}});
    cover.addEventListener('click',() => useMedia(item,'cover'));
    const buttons = [cover];
    if (state.kind !== 'pages') {
      const gallery = create('button',{className:'button button--quiet',text:'Add to gallery',attrs:{type:'button'}});
      gallery.addEventListener('click',() => useMedia(item,'gallery'));
      buttons.push(gallery);
    }
    if (state.kind === 'articles') {
      const insert = create('button',{className:'button button--quiet',text:'Insert in article',attrs:{type:'button'}});
      insert.addEventListener('click',() => insertArticleMedia(item));
      buttons.push(insert);
    }
    return create('div',{className:'media-card'},[...(photo ? [photo] : []),create('strong',{text:item.name || 'Image'}),...buttons]);
  }));
}

async function refreshMedia() {
  const target = $('media-list');
  if (!target) return;
  if (state.media) { paintMedia(); return; }
  target.replaceChildren(message('Loading images…'));
  const epoch = state.epoch;
  const load = ++state.mediaLoad;
  try {
    const {items} = await request('/media');
    if (state.epoch !== epoch || load !== state.mediaLoad) return;
    if (!Array.isArray(items)) throw new ApiError('The media library could not be read.');
    state.media = items.filter(item => imageUrl(item.url));
    paintMedia();
  } catch (error) {
    if (state.epoch !== epoch || load !== state.mediaLoad) return;
    if (!await requireSession(error,'media-status')) {
      status('media-status',error.message,true);
      target.replaceChildren(message('The media library could not be loaded.',() => void refreshMedia()));
    }
  }
}

async function uploadMedia(input, button) {
  const file = input.files[0];
  const editor = state.editor;
  if (!file) return status('media-status','Choose an image to upload.',true);
  if (!mediaTypes.includes(file.type)) return status('media-status','Choose a WebP, PNG, JPEG, AVIF or GIF image.',true);
  if (editor.busy || editor.record?.pending) return;
  setEditorBusy(true);
  button.disabled = true;
  status('media-status','Uploading…');
  const data = new FormData();
  data.set('file',file);
  try {
    const {item} = await request('/media',{method:'POST',body:data});
    if (state.editor !== editor) return;
    if (!item || !imageUrl(item.url)) throw new ApiError('The server did not return an image URL.');
    state.mediaLoad++;
    state.media = [item,...(state.media || []).filter(entry => entry.id !== item.id)];
    input.value = '';
    paintMedia();
    status('media-status','Image uploaded. Choose where to use it.');
  } catch (error) {
    if (!await requireSession(error,'media-status')) status('media-status',error.message,true);
  } finally {
    if (state.editor === editor) setEditorBusy(false);
    button.disabled = false;
  }
}

function editorValidation() {
  const {data,slug} = state.editor;
  if (!data.title.trim()) return ['content','title','Enter a title.'];
  if (state.kind === 'services' && Object.keys(state.editor.priceInputErrors || {}).length) return ['pricing','planPrices','Enter a positive whole amount; rial values must be divisible by 10.'];
  if (slug.length > fieldLimits.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return ['content','slug','Use up to 64 lowercase letters, digits and hyphens for the slug.'];
  if (reservedSlugs.has(slug)) return ['content','slug','That slug is reserved. Choose another.'];
  if (state.kind === 'articles' && ['all-posts','topics','fa','assets','fonts'].includes(slug)) return ['content','slug','That Journal slug is reserved. Choose another.'];
  if (data.price !== null && (!Number.isFinite(data.price) || data.price < 0 || data.price > 1000000)) return ['pricing','price','Enter a valid price between 0 and 1,000,000 USD.'];
  if (data.cover && !imageUrl(data.cover)) return ['media','cover','Image URLs must use https or a site-relative path.'];
  if (data.gallery.length > 8) return ['media','gallery','Use up to 8 gallery images.'];
  if (data.gallery.some(url => !imageUrl(url))) return ['media','gallery','Each gallery URL must use https or a site-relative path.'];
  if (isEditorial(state.kind)) {
    if (data.date && !parsedDate(data.date)) return ['pricing','date','Enter a valid calendar date.'];
    if (data.actionUrl && !actionHref(data.actionUrl)) return ['pricing','actionUrl','Use a site-relative path or an HTTPS URL.'];
    for (const [locale, text] of [['en',data],...Object.entries(data.localizations)]) {
      if (text.tags?.length > 12 || text.tags?.some(tag => tag.length > 80)) return ['pricing','tags','Use up to 12 topics, each 80 characters or fewer.',locale];
    }
  }
  return null;
}

function endpoint(editor) {
  return '/content/' + state.kind + '/' + encodeURIComponent(editor.slug);
}

async function newDraftRevision(path) {
  let item;
  try { ({item} = await request(path)); }
  catch (error) { if (error.statusCode === 404) return 0; throw error; }
  if (item?.base || item?.draft || item?.published || item?.pending) throw new ApiError('This slug is already in use. Choose another or edit the existing entry.');
  return item?.revision ?? 0;
}

function setRecord(editor, record) {
  editor.record = record;
  editor.slugEdited = true;
  editor.data = blankFields(currentData(record));
  editor.dirty = false;
  if (!state.items) return;
  const index = state.items.findIndex(item => item.kind === record.kind && item.slug === record.slug);
  if (index >= 0) state.items[index] = record;
  else state.items.push(record);
}

async function mutateEditor({method, suffix = '', data, success, remove = false, confirm = ''}) {
  const editor = state.editor;
  if (!editor || editor.busy || editor.saving || !editor.revisionKnown) return;
  if (confirm && !await confirmChange(confirm)) return;
  if (state.editor !== editor || editor.busy) return;
  const path = endpoint(editor) + suffix;
  setEditorBusy(true);
  status('editor-save-status','Saving…');
  let saved = false;
  try {
    const revision = editor.record?.revision ?? await newDraftRevision(path);
    const response = await request(path,{method,body:{revision,...(data ? {data} : {})}});
    saved = true;
    if (state.editor !== editor) return;
    if (remove) {
      state.items = state.items?.filter(item => item.kind !== state.kind || item.slug !== editor.slug) || null;
      state.editor = null;
      openScreen('catalog');
      status('admin-status',success);
      return;
    }
    let record = response.item;
    if (!record) {
      if (!await refreshContent({quiet:true}) || state.editor !== editor) return;
      record = state.items.find(item => item.kind === state.kind && item.slug === editor.slug);
    }
    if (!record) throw new ApiError('The updated entry could not be read.');
    setRecord(editor,record);
    paintEditor();
    status('editor-save-status',!state.publicationAvailable && method === 'PUT' ? success + ' Publishing is unavailable.' : success);
    focus($('editor-save-status'));
  } catch (error) {
    if (await requireSession(error,'editor-save-status')) return;
    if (suffix && !saved) {
      const {item} = await request(endpoint(editor)).catch(() => ({}));
      if (item?.pending && state.editor === editor) {
        setRecord(editor,item);
        paintEditor();
        status('editor-save-status',error.message + ' Retry the pending publication to continue.',true);
        focus($('editor-save-status'));
        return;
      }
    }
    if (saved || error.statusCode === 409) {
      editor.revisionKnown = false;
      status('editor-save-status', saved
        ? 'The server accepted the change, but its latest version could not be read. Reload the content before editing again.'
        : 'This entry changed in another session. Copy any unsaved text, then reload the latest version before editing.',true);
      const reload = create('button',{className:'button button--quiet',text:'Reload latest version',attrs:{type:'button'}});
      $('editor-save-status').append(' ',reload);
      reload.addEventListener('click',async () => {
        if (!await canLeaveEditor()) return;
        reload.disabled = true;
        const ok = await refreshContent();
        if (!ok) { reload.disabled = false; return; }
        const record = state.items.find(item => item.kind === state.kind && item.slug === editor.slug);
        state.editor = null;
        if (record) openEditor(record.kind,record);
        else openScreen('catalog');
      });
      focus(reload);
    } else {
      status('editor-save-status',error.message,true);
    }
  } finally {
    if (state.editor === editor) setEditorBusy(false);
  }
}

$('editor-form').addEventListener('submit',event => {
  event.preventDefault();
  if (!state.editor || state.editor.busy || state.editor.record?.pending) return;
  collectGalleryUrls(state.editor);
  const error = editorValidation();
  if (error) {
    const [tab,key,message,lang = 'en'] = error;
    state.editor.tab = tab;
    state.editor.lang = lang;
    paintFields();
    status('editor-save-status',message,true);
    focus($('field-' + key));
    return;
  }
  void mutateEditor({method:'PUT',data:state.editor.data,success:'Draft saved.'});
});

$('editor-publish')?.addEventListener('click',() => {
  if (state.kind === 'articles' && !state.editor?.record?.pending) {
    const data = state.editor.data;
    const hasButtonText = [data,...Object.values(data.localizations)].some(copy => copy.actionLabel?.trim());
    if (Boolean(data.actionUrl?.trim()) !== hasButtonText) {
      state.editor.tab = 'pricing';
      state.editor.lang = 'en';
      paintFields();
      status('editor-save-status','Add both button text and a destination, or clear both before publishing.',true);
      focus($(hasButtonText ? 'field-actionUrl' : 'field-actionLabel'));
      return;
    }
  }
  const incomplete=state.kind==='articles'?Object.entries(state.editor.data.localizations).filter(([,c])=>!c.title?.trim()||!(c.body?.trim()||c.structuredBody?.blocks?.some(b=>b.text?.trim()||b.url||b.points?.length||b.images?.some(image=>image.url)||b.tabs?.some(tab=>tab.text?.trim())||b.nodes?.length||referenceHasContent(b)||b.type==='calculator'&&[b.requests,b.minutes,b.adoption].every(Number.isFinite)))).map(([key])=>key):[];
  const message=incomplete.length?'Incomplete translations ('+incomplete.join(', ')+') will use original content where missing. Publish them with this article?':'Publish the saved draft to the public site?';
  void mutateEditor({method:'POST',suffix:'/publish',success:'Published.',confirm:message});
});
$('editor-unpublish')?.addEventListener('click',() => {
  const hasBase = Boolean(state.editor?.record?.base);
  void mutateEditor({method:'POST',suffix:'/unpublish',success:hasBase ? 'The original site version is active again.' : 'Removed from the public site.',
    confirm:hasBase ? 'Withdraw this published edit? The original version will be visible again and the draft stays in the admin.' : 'Unpublish this entry? Its draft stays in the admin.'});
});
$('editor-restore')?.addEventListener('click',() => {
  const data = state.editor?.record?.published;
  if (data) void mutateEditor({method:'PUT',data,success:'The published version is now your draft.',confirm:'Replace the draft with a copy of the published version?'});
});
$('editor-delete')?.addEventListener('click',() => {
  void mutateEditor({method:'DELETE',remove:true,success:'Draft deleted.',confirm:'Delete this draft permanently?'});
});

window.addEventListener('beforeunload',event => {
  if (!state.editor?.dirty && !expiredEditor && !operations?.dirty()) return;
  event.preventDefault();
  event.returnValue = '';
});

void startSession();
