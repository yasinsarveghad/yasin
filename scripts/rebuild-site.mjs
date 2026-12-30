import {execFileSync} from 'node:child_process';
import {cp, mkdir, mkdtemp, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {configureStaticOrigin} from './site-origin.mjs';

const source = fileURLToPath(new URL('../', import.meta.url));
const output = process.argv[2] && resolve(process.argv[2]);
if (!output) throw new Error('Usage: node scripts/rebuild-site.mjs <empty-output-directory>');
await mkdir(output, {recursive: true});
if ((await readdir(output)).length) throw new Error(`Output directory must be empty: ${output}`);

const publicFiles = ['.nojekyll', '404.html', 'favicon.ico', 'index.html', 'robots.txt', 'sitemap.xml'];
const publicDirectories = [
  'cloud-companions', 'concept-01', 'concept-02', 'design-system', 'guides', 'journal',
  'kaviyan-concept', 'privacy', 'services', 'sidefolio', 'templates', 'work',
];
const generators = ['work/build.mjs', 'guides/build.mjs', 'journal/build.mjs', 'services/build-mobile.mjs', 'locales/build.mjs'];
const renderModules = new Set([
  ...generators,
  'guides/service-guides-a.mjs', 'guides/service-guides-b.mjs', 'guides/website-guide-content.mjs',
  ...['ai-promptdiff', 'aoutive', 'dashboard-arvio', 'design', 'experience', 'mobile-glow', 'motion-janeb',
    'operations', 'related-guide-content', 'related-guides-expandable', 'systems', 'website-marquee',
    'website-related-services', 'website-tools', 'website', 'zenvix'].map(name => `guides/layouts/${name}.mjs`),
  'work/project-details.mjs', 'work/projects.mjs', 'work/case-copy.mjs', 'work/case-europe.mjs', 'work/case-asia.mjs',
]);

const stage = await mkdtemp(join(tmpdir(), 'yasin-rebuild-'));
try {
  const inputs = [
    ...publicFiles, ...publicDirectories, 'locales', 'scripts/site-origin.mjs', 'dashboard/worker/site-origin.mjs',
  ];
  await Promise.all(inputs.map(name => cp(join(source, name), join(stage, name), {recursive: true})));
  for (const script of generators) {
    execFileSync(process.execPath, [script], {cwd: stage, stdio: 'inherit'});
  }

  const generated = join(stage, 'dist');
  for (const name of [...publicFiles, ...publicDirectories]) {
    await cp(join(stage, name), join(generated, name), {
      recursive: true,
      force: false,
      filter: file => {
        const path = relative(stage, file).split(sep).join('/');
        const renderNotes = path.startsWith('guides/') && path.endsWith('.md');
        return !renderNotes && !renderModules.has(path) && (path === '.nojekyll' || !basename(file).startsWith('.'));
      },
    });
  }
  // Reference blocks share the same stylesheet source as the Studio.
  for(const name of ['data','editorial','process']) await cp(join(source,'dashboard/ui/article-reference-'+name+'.css'),join(generated,'journal/article-reference-'+name+'.css'));
  await configureStaticOrigin(generated);
  for (const entry of await readdir(generated)) {
    await cp(join(generated, entry), join(output, entry), {recursive: true, force: false, errorOnExist: true});
  }
  console.log(`Rebuilt static site from source in ${output}`);
} finally {
  await rm(stage, {recursive: true, force: true});
}
