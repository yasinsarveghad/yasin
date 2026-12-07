import {readdir, readFile, writeFile} from 'node:fs/promises';
import {extname, join} from 'node:path';
import {DEFAULT_SITE_ORIGIN, getSiteOrigin} from '../dashboard/worker/site-origin.mjs';

export const siteOrigin = getSiteOrigin(process.env.SITE_ORIGIN);

const stampedExtensions = new Set(['.html', '.xml', '.txt', '.json', '.webmanifest', '.css', '.js', '.mjs', '.svg']);
const deployedOrigin = new RegExp(DEFAULT_SITE_ORIGIN.replaceAll('.', '\\.') + '(?![a-z0-9.:-])', 'gi');

export function withSiteOrigin(content, origin = siteOrigin) {
  return origin === DEFAULT_SITE_ORIGIN ? content : content.replace(deployedOrigin, () => origin);
}

// The checked-in static snapshot contains complete serving files with production metadata.
// Stamp the copied artifact so a deployment never edits the snapshot or leaves mixed origins.
export async function configureStaticOrigin(directory, origin = siteOrigin) {
  if (origin === DEFAULT_SITE_ORIGIN) return;
  for (const entry of await readdir(directory, {withFileTypes:true, recursive:true})) {
    if (!entry.isFile() || !stampedExtensions.has(extname(entry.name))) continue;
    const file = join(entry.parentPath, entry.name);
    const source = await readFile(file, 'utf8');
    const updated = withSiteOrigin(source, origin);
    if (updated !== source) await writeFile(file, updated);
  }
}
