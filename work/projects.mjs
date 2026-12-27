// Confirmed portfolio case studies. Legacy slugs remain stable for existing links.
import {projects as baseProjects} from './case-copy.mjs';
import {caseEurope} from './case-europe.mjs';
import {caseAsia} from './case-asia.mjs';
export const projects = baseProjects.map(project => {
  const foreign={...caseEurope[project.id], ...caseAsia[project.id]};
  // Use concise project focus on the index; image captions belong on the detail page.
  for(const copy of Object.values(foreign)) copy.caption=copy.focus;
  return {...project,...foreign};
});
export const caseLanguages = ['en','fa','es','de','ar','zh-cn','zh-tw'];
export function workEntriesFor(language) {
  return Object.fromEntries(projects.map(p => {
    const c=p[language]??p.en;
    return [p.slug,[c.title,c.intro,[c.brief,...c.story]]];
  }));
}
