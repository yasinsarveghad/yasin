import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {copyFile, mkdir, readFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
const require = createRequire(import.meta.url);
const {build} = require('../dashboard/node_modules/esbuild');
const [sourceDir, outputDir] = process.argv.slice(2);
if (!sourceDir || !outputDir) throw Error('Pass the private baseline directory and a fresh output directory.');
const root = resolve(new URL('..',import.meta.url).pathname);
const hashes = {
  public:'b14e36f8e2f40937f0bf175a95f073c686166a19a6b209399bc72875f17be740',
  admin:'76301f1be923a00acfff91f0312ba9c0e7f1a1a520f4477db16ddf890ec8a8e8',
};
const editorFiles = {};
for (const file of ['admin.js','admin.css','articles.js','article-blocks.js','article-reference-data.js','article-reference-editorial.js','article-reference-process.js','article-reference-editor.js','article-reference-examples.js','article-reference-data.css','article-reference-editorial.css','article-reference-process.css']) {
  editorFiles[file] = await readFile(join(root,'dashboard/ui',file),'utf8');
}
for (const name of ['public','admin']) {
  const source = join(sourceDir,name+'-current.mjs');
  const hash = createHash('sha256').update(await readFile(source)).digest('hex');
  if (hash !== hashes[name]) throw Error('Unexpected live baseline module hash for '+name);
}
await mkdir(outputDir,{recursive:false,mode:0o700});
for (const name of ['public','admin']) {
  const dest = join(outputDir,name);
  await mkdir(dest,{mode:0o700});
  await copyFile(join(sourceDir,name+'-current.mjs'),join(dest,'baseline.mjs'));
  const imports = name === 'public'
    ? "import worker from '../cms-worker/index.mjs';import {journalPatch} from './journal-patch.mjs';export default journalPatch(original,worker);"
    : "import worker from '../dashboard/worker/index.mjs';import {journalAdminPatch} from './journal-admin-patch.mjs';export default journalAdminPatch(original,worker,"+JSON.stringify(editorFiles)+");";
  await build({stdin:{contents:"import original from './baseline.mjs';"+imports,resolveDir:join(root,'staging-overlay')},outfile:join(dest,'worker.mjs'),bundle:true,external:['./baseline.mjs','node:*'],format:'esm',platform:'browser',conditions:['workerd','worker','browser'],logLevel:'silent'});
}
