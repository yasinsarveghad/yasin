#!/usr/bin/env python3
"""Crawl the published HTML and its dependencies on a local or deployed host."""

import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.error import HTTPError, URLError
from urllib.parse import quote, unquote, urljoin, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET

CSS_LINKS = re.compile(r'url\(\s*["\']?([^"\'()\s]+)["\']?\s*\)|@import\s+["\']([^"\']+)["\']', re.I)
MEDIA_EXTENSIONS = frozenset('.avif .gif .ico .jpeg .jpg .png .svg .webp .webm .mp4 .woff .woff2 .ttf .otf .pdf'.split())


def css_links(text):
    for match in CSS_LINKS.finditer(text):
        yield match.group(1) or match.group(2), 'asset'


class Document(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.links = []
        self.ids = set()
        self.inline_style = False
        self.base = None
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        if tag == 'a' and attrs.get('name'):
            self.ids.add(attrs['name'])
        if tag == 'base' and attrs.get('href') and self.base is None:
            self.base = attrs['href']
        if tag in ('a', 'area') and attrs.get('href'):
            self.links.append((attrs['href'], 'page' if 'download' not in attrs else 'asset'))
        if tag == 'link' and attrs.get('href'):
            rel = set((attrs.get('rel') or '').split())
            if rel & {'stylesheet', 'icon', 'apple-touch-icon', 'preload', 'modulepreload', 'manifest'}:
                self.links.append((attrs['href'], 'page' if attrs.get('as') == 'document' else 'asset'))
            if rel & {'canonical', 'alternate'}:
                self.links.append((attrs['href'], 'page'))
        if tag in ('img', 'source', 'script', 'video', 'audio', 'track', 'iframe', 'embed') and attrs.get('src'):
            self.links.append((attrs['src'], 'page' if tag == 'iframe' else 'asset'))
        if tag in ('img', 'source', 'link'):
            source_set = attrs.get('srcset') or attrs.get('imagesrcset') or ''
            # Data URI commas are part of the URL. Only collect independently fetched candidates.
            for candidate in re.finditer(r'(?:^|,\s*)((?:data:[^\s]+|[^,\s]+))(?:\s+[^,]+)?', source_set):
                self.links.append((candidate.group(1), 'asset'))
        if tag == 'video' and attrs.get('poster'):
            self.links.append((attrs['poster'], 'asset'))
        if tag == 'object' and attrs.get('data'):
            self.links.append((attrs['data'], 'asset'))
        if tag in ('use', 'image'):
            for name in ('href', 'xlink:href'):
                if attrs.get(name):
                    self.links.append((attrs[name], 'asset'))
        if tag == 'meta':
            if (attrs.get('http-equiv') or '').lower() == 'refresh' and attrs.get('content'):
                match = re.search(r';\s*url\s*=\s*(.*)', attrs['content'], re.I)
                if match:
                    self.links.append((match.group(1).strip(' \'"'), 'page'))
            if attrs.get('property') in ('og:image', 'og:image:secure_url', 'og:video') or attrs.get('name') == 'twitter:image':
                if attrs.get('content'):
                    self.links.append((attrs['content'], 'asset'))
        if attrs.get('style'):
            self.links.extend(css_links(attrs['style']))
        if tag == 'style':
            self.inline_style = True

    def handle_endtag(self, tag):
        if tag == 'style':
            self.inline_style = False

    def handle_data(self, data):
        if self.inline_style:
            self.links.extend(css_links(data))


def origin(url):
    parsed = urlsplit(url)
    return (parsed.scheme + '://' + parsed.netloc) if parsed.netloc else ''


def path_with_query(url):
    path = quote(url.path or '/', safe="/%:@!$&'()*+,;=-._~")
    query = quote(url.query, safe="/%:@!$&'()*+,;=?-._~")
    return urlunsplit(('', '', path, query, ''))


class SameOriginRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if origin(req.full_url) != origin(newurl):
            raise HTTPError(req.full_url, code, 'Cross-origin redirect to ' + newurl, headers, fp)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


@dataclass
class Response:
    status: int
    route: str
    content_type: str = ''
    text: str = ''
    error: str = ''


def fetch(host, path, asset_only=False):
    extension = Path(urlsplit(path).path).suffix.lower()
    if asset_only and extension in MEDIA_EXTENSIONS:
        method = 'HEAD'
    else:
        method = 'GET'
    for attempt in range(2):
        try:
            request = Request(host + path, method=method, headers={'User-Agent': 'Yasin-Portability-Audit/1'})
            with build_opener(SameOriginRedirects).open(request, timeout=15) as response:
                kind = response.headers.get_content_type()
                need_body = kind in ('text/html', 'text/css', 'text/xml', 'application/xml')
                if not need_body and (path.endswith('.css') or path.endswith('.xml')):
                    need_body = True
                text = response.read().decode(response.headers.get_content_charset() or 'utf-8', 'replace') if need_body else ''
                return Response(response.status, path_with_query(urlsplit(response.url)), kind, text)
        except HTTPError as error:
            if method == 'HEAD' and error.code in (405, 501):
                method = 'GET'
                continue
            if error.code in (429, 502, 503, 504) and not attempt:
                continue
            return Response(error.code, path, error=str(error))
        except (URLError, TimeoutError) as error:
            if attempt:
                return Response(0, path, error=str(error))
    raise AssertionError('Request retry exhausted')


@dataclass
class References:
    kinds: set = field(default_factory=set)
    sources: set = field(default_factory=set)
    fragments: dict = field(default_factory=lambda: defaultdict(set))


def sitemap_urls(sitemap):
    return {node.text.strip() for node in ET.fromstring(sitemap).findall('./{*}url/{*}loc') if node.text}


def crawl(host, roots, shared_roots, extra_urls, known_origins, workers):
    references = {}
    responses = {}
    documents = {}
    externals = defaultdict(set)
    redirects = {}
    def add(path, kind, source, fragment=''):
        reference = references.setdefault(path, References())
        reference.kinds.add(kind)
        reference.sources.add(source)
        if fragment and not fragment.startswith(('/', ':~:text=')) and kind == 'page':
            reference.fragments[unquote(fragment.split(':~:text=', 1)[0])].add(source)

    for route in sorted(shared_roots):
        add(route, 'page', '/sitemap.xml' if route in roots else 'Other sitemap')
    add('/robots.txt', 'asset', 'Robots discovery')
    for url in extra_urls:
        parsed = urlsplit(urljoin(host, url))
        add(path_with_query(parsed), 'page', 'Browser links', parsed.fragment)
    with ThreadPoolExecutor(max_workers=workers) as executor:
        while batch := sorted(references.keys() - responses.keys()):
            queue = {path: executor.submit(fetch, host, path, references[path].kinds == {'asset'}) for path in batch}
            for path, request in queue.items():
                result = request.result()
                responses[path] = result
                if result.status != 200:
                    continue
                if result.route != path:
                    redirects[path] = result.route
                base = host + result.route
                if result.content_type == 'text/html':
                    page = Document(result.text)
                    documents[path] = page
                    base = urljoin(base, page.base or '')
                    links = page.links
                elif result.content_type == 'text/css' or urlsplit(path).path.endswith('.css'):
                    links = css_links(result.text)
                else:
                    continue
                for href, kind in links:
                    if not href or href.startswith(('data:', 'blob:', 'mailto:', 'tel:', 'javascript:')):
                        continue
                    target = urljoin(base, href)
                    parsed = urlsplit(target)
                    if parsed.scheme not in ('http', 'https'):
                        continue
                    if origin(target) in known_origins:
                        # A fragment-only SVG reference points to the current document and loads no asset.
                        if not (kind == 'asset' and href.startswith('#')):
                            add(path_with_query(parsed), kind, path, parsed.fragment)
                    else:
                        externals[(kind, target)].add(path)

    issues = []
    for path, response in sorted(responses.items()):
        uses = references[path]
        if response.error:
            issues.append({'path': path, 'status': response.status, 'problem': response.error, 'from': sorted(uses.sources)})
        elif path in shared_roots and response.content_type != 'text/html':
            issues.append({'path': path, 'status': response.status, 'problem': 'Sitemap URL did not return HTML', 'from': sorted(uses.sources)})
        elif 'asset' in uses.kinds and response.content_type == 'text/html' and not urlsplit(path).path.endswith(('.html', '/')):
            issues.append({'path': path, 'status': response.status, 'problem': 'HTML returned for an asset', 'from': sorted(uses.sources)})
        if path in documents:
            for fragment, sources in sorted(uses.fragments.items()):
                if fragment not in documents[path].ids and fragment.lower() != 'top':
                    issues.append({'path': path + '#' + fragment, 'status': response.status, 'problem': 'Anchor missing from initial HTML', 'from': sorted(sources)})
    return {
        'origin': host,
        'sitemapPages': len(roots),
        'pages': len(documents),
        'assets': sum('asset' in uses.kinds for uses in references.values()),
        'requested': len(responses),
        'redirects': redirects,
        'issues': issues,
        'externals': [{'kind': kind, 'url': url, 'from': sorted(sources)} for (kind, url), sources in sorted(externals.items())],
    }, responses


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('local', help='Origin of the locally served public build')
    parser.add_argument('--live', help='Production origin for an optional second crawl')
    parser.add_argument('--workers', type=int, default=8, help='Maximum simultaneous HTTP requests per origin')
    parser.add_argument('--extra-urls', type=Path, help='Also follow these browser-discovered links, one local URL per line')
    parser.add_argument('--report', type=Path, help='Write complete results as JSON')
    args = parser.parse_args()
    local = origin(args.local)
    live = origin(args.live) if args.live else None
    if not local or (args.live and not live) or args.workers < 1:
        parser.error('Provide valid HTTP origins and a positive worker count')
    hosts = [local, live] if live else [local]
    sitemaps = {host: fetch(host, '/sitemap.xml') for host in hosts}
    for host, sitemap in sitemaps.items():
        if sitemap.status != 200:
            parser.error(f'{host}/sitemap.xml returned {sitemap.error}')
    sitemap_links = {host: sitemap_urls(response.text) for host, response in sitemaps.items()}
    if not all(sitemap_links.values()):
        parser.error('Every sitemap must contain page URLs')
    known_origins = set(hosts) | {origin(url) for urls in sitemap_links.values() for url in urls}
    sitemap_paths = {host: {path_with_query(urlsplit(url)) for url in urls} for host, urls in sitemap_links.items()}
    shared_roots = set.union(*sitemap_paths.values())
    extra_urls = []
    if args.extra_urls:
        extra_urls = [url.strip() for url in args.extra_urls.read_text().splitlines() if url.strip()]
        if any(origin(urljoin(local, url)) not in known_origins for url in extra_urls):
            parser.error('Browser links must belong to one of the audited sites')

    results = {}
    responses = {}
    for host in hosts:
        results[host], responses[host] = crawl(host, sitemap_paths[host], shared_roots, extra_urls, known_origins, args.workers)
        result = results[host]
        print(f"{host}: {result['sitemapPages']} sitemap entries, {result['pages']} HTML documents, {result['assets']} asset URLs, {len(result['issues'])} issues", flush=True)
    differences = {}
    if live:
        # An HTML link may be present on just one site even though its target
        # still exists on both. Request those targets on the other site too.
        for host, other in [(local, live), (live, local)]:
            missing = sorted(responses[other].keys() - responses[host].keys())
            with ThreadPoolExecutor(max_workers=args.workers) as executor:
                checked = executor.map(lambda path: fetch(host, path, True), missing)
                responses[host].update(zip(missing, checked))
        differences['liveOnly'] = sorted(path for path, result in responses[live].items()
                                         if result.status == 200 and (path not in responses[local] or responses[local][path].status != 200))
        differences['localOnly'] = sorted(path for path, result in responses[local].items()
                                          if result.status == 200 and (path not in responses[live] or responses[live][path].status != 200))
        for kind, paths in differences.items():
            print(f'{kind}: {len(paths)} URLs', flush=True)
    if args.report:
        args.report.write_text(json.dumps({'sites': results, 'availability': differences}, indent=2, ensure_ascii=False) + '\n')
    else:
        for result in results.values():
            for issue in result['issues']:
                print(f"{issue['path']}: {issue['problem']} ({issue['from'][0]})")
    return int(bool(results[local]['issues'] or differences.get('liveOnly')))


if __name__ == '__main__':
    raise SystemExit(main())
