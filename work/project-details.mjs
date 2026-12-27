import {projects} from './projects.mjs';
// Retain the existing public template's detail contract; all localized case copy has one source.
export const details = Object.fromEntries(projects.map(p => [p.id, [
  [p.en.medium,p.fa.medium],[p.en.tools,p.fa.tools],[p.en.outcome,p.fa.outcome],
  ...p.en.highlights.map((h,i)=>[h.title,p.fa.highlights[i].title,h.description,p.fa.highlights[i].description])
]]));
