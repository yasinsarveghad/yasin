import {mountConnectSwitchLens} from '/concept-02/connect-switch.mjs';
import {mountGlassAction} from '/concept-02/glass-action.mjs?v=1';
import {mountGuideMotion} from './guide-motion.mjs?v=3';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 700px)');
const contents = document.querySelector('.guide-toc');

function setContentsLayout() {
  contents.open = !compact.matches;
}
setContentsLayout();
compact.addEventListener('change', setContentsLayout);
contents.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!compact.matches || !link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const heading = document.getElementById(link.hash.slice(1))?.querySelector('h2');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
  contents.open = false;
});

const compare = document.querySelector('[data-guide-compare]');
const track = compare.querySelector('[data-guide-tabs]');
const tabs = [...track.querySelectorAll('[data-guide-type]')];
const panels = [...compare.querySelectorAll('[data-guide-panel]')];
let activeTab = tabs[0];
let panelMotion;

track.setAttribute('role', 'tablist');
track.setAttribute('aria-labelledby','guide-choose');
for (const [index,tab] of tabs.entries()) {
  tab.setAttribute('role','tab');
  tab.setAttribute('aria-controls',panels[index].id);
  panels[index].setAttribute('role','tabpanel');
  panels[index].setAttribute('aria-labelledby',tab.id);
  panels[index].tabIndex = 0;
}
const lens = mountConnectSwitchLens(track, () => activeTab);

function select(tab, initial = false) {
  const before = initial ? undefined : lens.bounds();
  panelMotion?.cancel();
  activeTab = tab;
  tabs.forEach((option, index) => {
    const selected = tab === option;
    option.setAttribute('aria-selected', String(selected));
    option.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
  });
  lens.position(before);
  if (!initial && !reducedMotion.matches) {
    panelMotion = panels[tabs.indexOf(tab)].animate(
      [{opacity:.76,translate:'0 7px'},{opacity:1,translate:'none'}],
      {duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
  }
}
track.hidden = false;
select(activeTab,true);
track.addEventListener('click', event => {
  const tab = event.target.closest('[role=tab]');
  if (tab && tab !== activeTab) select(tab);
});
track.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const direction = document.documentElement.dir === 'rtl' ? -1 : 1;
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
    (index + tabs.length + (event.key === 'ArrowRight' ? direction : -direction)) % tabs.length;
  select(tabs[next]);
  tabs[next].focus();
});

const story = document.querySelector('[data-guide-story]');
const steps = [...story.querySelectorAll('[data-guide-step]')];
const scenes = [...story.querySelectorAll('[data-guide-scene]')];
const storyLabel = story.querySelector('[data-guide-story-label]');
const storyProgress = story.querySelector('[data-guide-story-progress]');
const pinnedLayout = matchMedia('(min-width: 760px) and (min-height: 540px) and (pointer: fine)');
let activeScene = -1;
let scrollFrame = 0;
let storyVisible = !('IntersectionObserver' in window);
let sceneMotion = [];

function showScene(next, animate) {
  const outgoing = scenes[activeScene];
  const incoming = scenes[next];
  for (const motion of sceneMotion) motion.cancel();
  sceneMotion = [];
  activeScene = next;
  scenes.forEach((scene, index) => {
    scene.hidden = index !== next && (!animate || scene !== outgoing);
    scene.dataset.current = String(index === next);
  });
  steps.forEach((step, index) => {
    if (index === next) step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
    step.dataset.current = String(index === next);
  });
  storyLabel.textContent = steps[next].querySelector('.guide-card-label').textContent;
  storyProgress.style.setProperty('--guide-story-progress', String((next + 1) / steps.length));
  if (!animate) return;
  const timing = {duration:420,easing:'cubic-bezier(.22,1,.36,1)'};
  sceneMotion = [
    incoming.animate([{opacity:0,translate:'0 11px',scale:.99},{opacity:1,translate:'none',scale:1}], timing),
    outgoing.animate([{opacity:1,scale:1},{opacity:0,scale:.98}], timing),
  ];
  sceneMotion[1].onfinish = () => {
    if (scenes[activeScene] !== outgoing) outgoing.hidden = true;
  };
}

function updateStory() {
  scrollFrame = 0;
  if (!pinnedLayout.matches || !storyVisible) return;
  const midpoint = innerHeight * .57;
  let next = 0;
  for (let index = 1; index < steps.length; index++) {
    if (steps[index].getBoundingClientRect().top <= midpoint) next = index;
  }
  if (next !== activeScene) showScene(next, activeScene >= 0 && !reducedMotion.matches && !!Element.prototype.animate);
}
function requestStoryFrame() {
  if (pinnedLayout.matches && storyVisible && !scrollFrame) scrollFrame = requestAnimationFrame(updateStory);
}
function syncStoryLayout() {
  story.toggleAttribute('data-guide-pinned', pinnedLayout.matches);
  if (pinnedLayout.matches) {
    requestStoryFrame();
  } else {
    if (activeScene >= 0) showScene(0, false);
    activeScene = -1;
    for (const step of steps) {
      step.removeAttribute('data-current');
      step.removeAttribute('aria-current');
    }
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    storyVisible = entry.isIntersecting;
    requestStoryFrame();
  });
  observer.observe(story);
}
window.addEventListener('scroll', requestStoryFrame, {passive:true});
window.addEventListener('resize', requestStoryFrame);
window.addEventListener('pageshow', requestStoryFrame);
pinnedLayout.addEventListener('change', syncStoryLayout);
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  panelMotion?.cancel();
  lens.position();
  if (activeScene >= 0) showScene(activeScene,false);
});
syncStoryLayout();

mountGuideMotion();

for (const checklist of document.querySelectorAll('.guide-ready-check')) {
  const visual = checklist.closest('.guide-decision-visual');
  const meter = visual?.querySelector('.guide-ready-meter');
  const progress = visual?.querySelector('progress');
  const readiness = visual?.querySelector('[data-guide-readiness]');
  const checks = [...checklist.querySelectorAll('input[type="checkbox"]')];
  if (!readiness || !progress || !checks.length) continue;

  const number = new Intl.NumberFormat(document.documentElement.lang);
  const update = () => {
    const count = checks.filter(check => check.checked).length;
    const ready = count === checks.length;
    progress.value = count;
    visual.dataset.ready = String(ready);
    const template = ready ? readiness.dataset.readyAll : readiness.dataset.readySome;
    const status = (globalThis.PortfolioLocaleTranslate?.(template) || template || '{count}/{total}')
      .replaceAll('{count}',number.format(count)).replaceAll('{total}',number.format(checks.length));
    if (readiness.textContent !== status) readiness.textContent = status;
  };
  progress.max = checks.length;
  if (meter) meter.hidden = false;
  checklist.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
}
document.querySelectorAll('[data-guide-glass]').forEach(action => mountGlassAction(action).catch(()=>{}));
