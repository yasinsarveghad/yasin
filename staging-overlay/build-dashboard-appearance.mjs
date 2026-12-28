import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const output=process.argv[2]&&resolve(process.argv[2]);if(!output)throw Error('Provide output directory.');
const root=new URL('../dashboard/ui/',import.meta.url);
const assets={shellCSS:await readFile(new URL('dashboard-shell.css',root),'utf8'),adminCSS:await readFile(new URL('admin.css',root),'utf8'),articleBlocks:await readFile(new URL('article-blocks.js',root),'utf8')};
await mkdir(output,{recursive:true});
await writeFile(join(output,'dashboard-appearance-runtime.mjs'),"import original from './worker.mjs';import {dashboardAppearance} from './dashboard-appearance.mjs';export default dashboardAppearance(original,"+JSON.stringify(assets)+");");
await writeFile(join(output,'dashboard-appearance.mjs'),await readFile(new URL('./dashboard-appearance.mjs',import.meta.url),'utf8'));
