import {markets, routeFor} from './markets.mjs';
import {portfolioLocation, primaryAliasPaths, regionalAliasPaths} from './portfolio-routes.mjs';

const entryAsset = '/locales/locale-entry.mjs?v=4';

function renderAlias(origin, fallback) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="${origin}${fallback}">
<link rel="icon" type="image/svg+xml" sizes="any" href="/concept-02/favicon/favicon.svg?v=yasin-4">
<title>Yasin Sarveghad</title>
<style>html{color-scheme:light dark;background:#f5f5f7}@media(prefers-color-scheme:dark){html{background:#1c1c1e}}html[data-entry-pending] body{visibility:hidden}</style>
<script>
  (() => {
    document.documentElement.dataset.entryPending = '';
    let redirected = false;
    const fallback = () => ${JSON.stringify(fallback)} + location.search + location.hash;
    const finish = destination => {
      if (redirected) return;
      redirected = true;
      clearTimeout(timer);
      location.replace(destination || fallback());
    };
    const timer = setTimeout(() => finish(), 2500);
    import(${JSON.stringify(entryAsset)})
      .then(({entryDestination}) => entryDestination(window))
      .then(finish, () => finish());
  })();
</script>
</head>
<body><a href="${fallback}">Continue to Yasin’s portfolio</a></body>
</html>`;
}

export function routeAliasDocuments(origin, knownPaths) {
  const paths = primaryAliasPaths(knownPaths);
  for (const {code} of markets) {
    for (const alias of regionalAliasPaths) paths.push(code.toLowerCase() + '/' + alias);
  }
  return paths.map(alias => {
    const route = '/' + alias + '/';
    const target = portfolioLocation(new URL(route, origin), knownPaths);
    return [route, renderAlias(origin, routeFor(target.market ?? 'en-US', target.path))];
  });
}
