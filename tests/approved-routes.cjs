const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');

const site = 'https://example.test';

test('both original editions cover every supported compatibility page', async () => {
  const [{approvedRoute}, {localePaths}] = await Promise.all([
    import('../locales/approved-routes.mjs'), import('../locales/locale-paths.mjs'),
  ]);
  for (const code of ['en-US', 'fa-IR']) {
    for (const path of localePaths) {
      const destination = approvedRoute(code, path);
      if (path === 'guides') {
        assert.equal(destination, undefined);
        continue;
      }
      const url = new URL(destination, site);
      assert.equal(url.origin, site);
      const file = join(__dirname, '..', url.pathname.slice(1), 'index.html');
      assert.ok(existsSync(file), file);
      assert.equal(url.searchParams.get('lang'), code.slice(0, 2));
      if (/^services(?:\/|$)/.test(path)) assert.equal(url.hash, '#/' + path);
      if (path.startsWith('guides/')) {
        assert.equal(url.pathname, '/' + path + '/' + (code === 'fa-IR' ? 'fa/' : ''));
      }
      if (/^(templates|journal|work)\/./.test(path)) assert.equal(url.pathname, '/' + path + '/');
    }
  }
  assert.equal(approvedRoute('en-AE', 'services'), undefined);
  assert.equal(approvedRoute('ar-AE', 'services'), undefined);
  assert.equal(approvedRoute('en-US', 'services/retired'), undefined);
  assert.equal(approvedRoute('fa-IR', 'https://external.test/'), undefined);
});

test('original routes keep enquiry, product, filtering and anchor context', async () => {
  const {approvedRoute} = await import('../locales/approved-routes.mjs');
  assert.equal(approvedRoute('EN-us', ''), '/concept-02/?lang=en#/home');
  assert.equal(approvedRoute('fa-IR', '', '', '#faq'), '/concept-02/?lang=fa#faq');
  assert.equal(approvedRoute('en-US', 'services', '', '#content'), '/concept-02/?lang=en#/services');
  assert.equal(approvedRoute('fa-IR', 'services/mobile-apps', '?view=plans&service=mobile-apps'),
    '/concept-02/?view=plans&service=mobile-apps&lang=fa#/services/mobile-apps');
  assert.equal(approvedRoute('fa-IR', 'contact', '?service=software&plan=professional&lang=en'),
    '/concept-02/?service=software&plan=professional&lang=fa#/contact');
  assert.equal(approvedRoute('en-US', 'work/workflow-automation', '?theme=dark', '#project-story'),
    '/work/workflow-automation/?theme=dark&lang=en#project-story');
  assert.equal(approvedRoute('fa-IR', 'guides/ui-ux-design-before-development', '?utm_source=test', '#playground'),
    '/guides/ui-ux-design-before-development/fa/?utm_source=test&lang=fa#playground');
  assert.equal(approvedRoute('en-US', 'guides/ui-ux-design-before-development', '', '#section-2'),
    '/guides/ui-ux-design-before-development/?lang=en');
  assert.equal(approvedRoute('fa-IR', 'templates', '?category=2', '#catalog'), '/templates/?category=saas&lang=fa#market-catalog');
  assert.equal(approvedRoute('en-US', 'templates/aspectly-pro/checkout', '?setup=template&license=studio', '#review'),
    '/templates/aspectly-pro/checkout/?setup=self&license=studio&lang=en#review');
});
