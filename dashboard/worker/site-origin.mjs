export const DEFAULT_SITE_ORIGIN = 'https://yasin.titanaraino.chatgpt.site';

export function getSiteOrigin(value = DEFAULT_SITE_ORIGIN) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('SITE_ORIGIN must be an absolute HTTPS origin.');
  }
  const loopback = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const validHost = /^(?:[a-z0-9.\-]+|\[[0-9a-f:.]+\])$/i.test(url.hostname);
  if (!validHost || (url.protocol !== 'https:' && !loopback) || url.pathname !== '/' ||
      url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_ORIGIN must be an HTTPS origin without a path or credentials (HTTP is allowed on loopback).');
  }
  return url.origin;
}

export function isSiteOrigin(origin, siteOrigin) {
  return origin === siteOrigin || origin === DEFAULT_SITE_ORIGIN;
}

export function siteRelativeURL(value, siteOrigin) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return value;
  try {
    const url = new URL(value);
    if (isSiteOrigin(url.origin, siteOrigin) && !url.username && !url.password && !url.pathname.startsWith('//')) {
      return url.pathname + url.search + url.hash;
    }
  } catch {
    // Preserve content the caller handles or validates separately.
  }
  return value;
}

export function portableContentURLs(data, siteOrigin) {
  if (!data || siteOrigin === DEFAULT_SITE_ORIGIN) return data;
  const result = {...data};
  for (const key of ['cover', 'actionUrl']) {
    if (typeof data[key] === 'string') result[key] = siteRelativeURL(data[key], siteOrigin);
  }
  if (Array.isArray(data.gallery)) result.gallery = data.gallery.map(url => siteRelativeURL(url, siteOrigin));
  return result;
}
