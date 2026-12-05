import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {guideSetA} from '../../guides/service-guides-a.mjs';
import {guideSetB} from '../../guides/service-guides-b.mjs';
import {websiteGuide} from '../../guides/website-guide-content.mjs';
import {projects} from '../../work/projects.mjs';

const guides = {websites: websiteGuide, ...guideSetA, ...guideSetB};

// Read the same bilingual service records used by the existing guide builder.
function loadServiceData(file, record) {
  const code = readFileSync(new URL('../../concept-02/' + file, import.meta.url), 'utf8');
  return runInNewContext(code + '\n' + record);
}

const catalog = loadServiceData('service-catalog.js', 'serviceCatalog');
const details = loadServiceData('services-page.js', 'serviceDetails');

const editorial = {
  en: {
    choices: 'Choose a starting point',
    workflow: 'Follow an example',
    review: 'Review the first version',
    prepare: 'What to bring to the project',
    operations: 'Plan a pilot',
  },
  fa: {
    choices: 'نقطهٔ شروع مناسب را انتخاب کنید',
    workflow: 'یک نمونه را دنبال کنید',
    review: 'نسخهٔ اول را بررسی کنید',
    prepare: 'برای شروع پروژه چه بیاوریم؟',
    operations: 'یک اجرای آزمایشی برنامه‌ریزی کنید',
  },
};

const withTitle = (title, body) => `${title}${/[.!?؟]$/.test(title) ? '' : '.'} ${body}`;

function guideSections(guide, labels) {
  const sections = guide.essentials.map(([title, principle, example]) => [title, [principle, example]]);
  sections.push(
    [guide.chooseHeading ?? labels.choices, guide.types.map(({label, title, body}) => withTitle(label, withTitle(title, body)))],
    [guide.exampleHeading ?? labels.workflow, guide.workflow.map(([step, title, body]) => withTitle(step, withTitle(title, body)))],
    [guide.decision.title ?? labels.review, [guide.decision.lead, ...guide.decision.rows.map(([title, body]) => withTitle(title, body))]],
    [guide.prepareHeading ?? labels.prepare, guide.prepare.map(([title, body]) => withTitle(title, body))],
  );
  if (guide.pilot) {
    sections.push([guide.pilot.title ?? labels.operations, [
      guide.pilot.lead,
      ...guide.pilot.items.map(([,body]) => body),
    ]]);
  }
  return sections;
}

export function getExistingCopy(lang) {
  const persian = lang === 'fa';
  const items = catalog.map(([id, name, nameFa, summary, summaryFa]) => {
    const editorialGuide = guides[id][lang];
    const service = details[id];
    const get = row => row[persian ? 1 : 0];
    return [id, {
      name: persian ? nameFa : name,
      summary: persian ? summaryFa : summary,
      intro: get(service.intro),
      outcomes: service.outputs.map(get),
      brief: service.brief.map(get),
      guide: {
        title: editorialGuide.title,
        description: editorialGuide.lead,
        sections: guideSections(editorialGuide, editorial[lang]),
        faq: editorialGuide.faq,
      },
    }];
  });
  const entries = projects.map(({slug, [lang]: project}) => {
    const title = slug === 'ys-ai-syndicate'
      ? (persian ? 'محیط مدیریت عملیات هوش مصنوعی' : 'AI operations workspace')
      : project.title;
    return [slug, [title, project.intro, [project.brief, ...project.story]]];
  });
  return {services: Object.fromEntries(items), workEntries: Object.fromEntries(entries)};
}

const {services, workEntries} = getExistingCopy('en');

export default {
  ui: {
    home: 'Home',
    services: 'Services',
    guides: 'Guides',
    store: 'Store',
    work: 'Work',
    journal: 'Journal',
    about: 'About',
    contact: 'Connect',
    market: 'Market',
    language: 'Language',
    skip: 'Skip to content',
    marketSelect: 'Choose your language and market',
    menu: 'Menu',
    light: 'Light appearance',
    dark: 'Dark appearance',
    view: 'View details',
    related: 'Related guides',
    next: 'Next',
    less: 'Show less',
    all: 'All',
    service: 'Service',
    guide: 'Guide',
    readGuide: 'Read the guide',
    project: 'Discuss a project',
    close: 'Close',
    privacy: 'Privacy',
    available: 'Available for projects',
    byQuote: 'By quote',
    back: 'Back',
  },
  home: {
    title: 'AI & product development',
    lead: 'Yasin Sarveghad designs and develops websites, AI assistants and connected tools around the work your business needs to get done.',
    heading: 'From the first click to the follow-up.',
    detail: 'Help customers understand what you offer and take the next step. Give your team the information and tools it needs to follow through.',
    cta: 'Explore services',
  },
  about: {
    title: 'Yasin Sarveghad',
    lead: 'Independent designer and developer working across digital products, AI systems and workflow automation.',
    paragraphs: [
      'When a customer lands on your site, it should be easy to find the right option and know what to do next. When they send a request, your team should have the context it needs to follow up. Yasin designs and develops that whole journey.',
      'An AI assistant can answer routine questions using approved information, then pass more complex requests to a person with a conversation summary. That keeps decisions which need judgment with your team.',
      'A good project starts with one concrete example. Show the current site, a task people repeat or a handoff that breaks. That gives us a way to define the smallest useful first release and agree how to judge it.',
    ],
  },
  request: {
    title: 'Tell me about your project',
    lead: 'Describe what you want to build or what should work better. A short example is enough to start.',
    name: 'Your name',
    email: 'Your email',
    details: 'Project details',
    service: 'Which service are you interested in?',
    optional: 'Optional',
    prepare: 'Prepare email draft',
    status: 'Your draft is ready. Review it and send it from your email app.',
    copy: 'Copy draft',
    copied: 'Draft copied.',
  },
  store: {
    title: 'Design template store',
    lead: 'Start with a layout that suits your offer. Compare website templates for shops, service businesses and software products.',
    groups: ['E-commerce', 'Services', 'SaaS'],
    itemLabel: 'View template',
    showcase: 'Explore templates by category',
  },
  journal: {
    title: 'Journal',
    lead: 'Practical notes on AI systems, automation and digital design.',
    entries: [
      ['Start with the process.', 'A useful AI system begins with a defined need: what should improve, who will use it, and where human judgment belongs.', [
        'Pick a recurring task and trace a recent example from start to finish. Identify the information people collect, the decisions they make and the system where the outcome gets recorded. Pay particular attention to the exceptions that take longer than the routine cases.',
        'Make a list of decisions that can be reversed and decisions that have lasting consequences. A draft can be easy to revise. A decision that affects a customer may need explicit review. Give the reviewer the source material and a clear way to correct the recommendation.',
        'Run a pilot against recent examples and compare the time and correction rate to the existing process. Include the effort spent reviewing and fixing outputs. Use the results to decide which cases to automate next.',
      ]],
      ['Connect with intention.', 'Mapping inputs, handoffs, and exceptions helps turn a collection of tools into a coherent workflow.', [
        'Write down what starts the workflow and which system should hold its final result. For each handoff, specify the fields the next step needs and who owns incomplete or conflicting information.',
        'Give each job a stable identifier. Before creating a record, use that identifier to check whether the same job has already completed. Keep enough context with failures that an operator can fix the cause and rerun the affected step.',
        'Try an incomplete submission, a repeated event and a temporary outage. A useful workflow tells the operator what happened, whether any writes completed and where to resume.',
      ]],
      ['Make the next step clear.', 'A website should help people understand the offer and take a useful next step. Design and automation should support that journey.', [
        'Decide what a visitor should understand after the first screen. Put the offer in the heading and use the supporting copy to explain who it serves. Choose an image that adds evidence or context.',
        'Name the next step using the outcome the visitor can expect. If it opens a project brief, say so. Keep the action near the information that helps the visitor decide whether to take it.',
        'Show what happened after the visitor submits information. Preserve entered details if something fails, give people a clear recovery path and test the flow with a keyboard and on a narrow screen.',
      ]],
    ],
  },
  work: {
    title: 'Selected work',
    lead: 'Design and system studies across AI, automation and digital products. Explore the question behind each project and how the design addresses it.',
    entries: workEntries,
  },
  services,
};
