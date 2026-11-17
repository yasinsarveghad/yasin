/* Keep the mirrored catalog and product URLs on this site. */
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname.startsWith('/concept-02')) return;
  if (/^\/templates(?:\/[a-z0-9-]+)?\/?$/.test(url.pathname)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  location.assign(new URL(url.pathname + url.search + url.hash, 'https://marketlypremium.framer.website'));
}, true);
const order = document.createElement('a');
order.className = 'market-home-return market-order-return';
order.textContent = 'Order preview ↗';
document.body.append(order);
function syncOrderLink() {
  const productPath = location.pathname.match(/^\/templates\/([a-z0-9-]+)\/?$/);
  document.body.toggleAttribute('data-product-page', !!productPath);
  order.hidden = !productPath;
  if (productPath) order.href = '/concept-02/?order-preview=1#/store/' + productPath[1];
}
syncOrderLink();
const pageTitle = document.querySelector('title');
if (pageTitle) new MutationObserver(syncOrderLink).observe(pageTitle, {childList:true, subtree:true});
window.addEventListener('popstate', syncOrderLink);
