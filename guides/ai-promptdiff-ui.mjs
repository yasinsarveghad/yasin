import { mountConnectSwitchLens } from '/concept-02/connect-switch.mjs';

const wordDelay = 70;
const thinkingWords = 3;
const ease = 'cubic-bezier(.22,1,.36,1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const localize = text => globalThis.PortfolioLocaleTranslate?.(text) ?? text;

function typingSegments(answer, language) {
  if (/^zh(?:-|$)/i.test(language) && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(language, {granularity: 'word'});
    return Array.from(segmenter.segment(answer), ({segment}) => segment);
  }
  return answer.match(/\S+\s*/g) ?? [];
}

function mountPromptDiff(root) {
  const get = selector => root.querySelector(selector);
  const tabs = [...root.querySelectorAll('[data-pd-mode]')];
  const tabList = get('[data-pd-switch]');
  const panels = [...root.querySelectorAll('[data-pd-panel]')];
  const viewport = get('[data-pd-viewport]');
  const controls = get('[data-pd-controls]');
  const pause = get('[data-pd-pause]');
  const question = get('[data-pd-question]');
  const reply = get('[data-pd-reply]');
  const answer = get('[data-pd-answer]');
  const thinking = get('[data-pd-thinking]');
  const content = get('[data-pd-content]');
  const caret = get('[data-pd-caret]');
  const live = get('[data-pd-live]');
  const count = get('[data-pd-count] bdi');
  const ingredients = [...root.querySelectorAll('[data-pd-ingredient]')];
  const fragments = [...root.querySelectorAll('[data-pd-fragment]')];
  const variation = get('[data-pd-variation]');
  const language = document.documentElement.lang;
  const basic = localize(get('[data-pd-response="basic"]').content.textContent);
  const detailed = localize(get('[data-pd-response="detailed"]').content.textContent);
  const scenarios = [...root.querySelectorAll('[data-pd-example]')].map(({content}) => ({
    prompt:localize(content.querySelector('span').textContent),
    words:typingSegments(localize(content.querySelector('p').textContent), language),
  }));
  const number = new Intl.NumberFormat(language);
  const choices = new Set();
  const canObserve = typeof IntersectionObserver === 'function';
  let mode = 0;
  let example = 0;
  let visibleWords = 0;
  let userPaused = false;
  let inView = !canObserve;
  let remaining = wordDelay;
  let tickStarted;
  let timer;
  let shouldAnnounce = false;
  let bubblesEntered = false;
  let panelMotion;
  let heightMotion;
  let variationMotion;
  let bubbleMotions = [];

  const activeExample = () => scenarios[example];
  const done = () => visibleWords >= activeExample().words.length;
  function paintChat() {
    const words = activeExample().words;
    const waiting = !done() && visibleWords < thinkingWords;
    thinking.hidden = !waiting;
    content.hidden = waiting;
    caret.hidden = waiting || done();
    answer.textContent = waiting ? '' : words.slice(0, visibleWords).join('');
    pause.setAttribute('aria-pressed', String(userPaused));
    pause.setAttribute('aria-label', localize(userPaused ? pause.dataset.continue : pause.dataset.pause));
    pause.setAttribute('aria-disabled', String(done()));
    root.dataset.pdPhase = done() ? 'done' : waiting ? 'thinking' : 'typing';
  }

  function clearTick(preserve = true) {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    if (preserve) remaining = Math.max(0, remaining - (performance.now() - tickStarted));
  }

  function syncPlayback() {
    const running = mode === 0 && inView && !document.hidden && !userPaused && !reduced.matches && !done();
    root.toggleAttribute('data-pd-running', running);
    if (!running) {
      clearTick();
      return;
    }
    if (!bubblesEntered) revealBubbles();
    if (timer !== undefined) return;
    tickStarted = performance.now();
    timer = setTimeout(() => {
      timer = undefined;
      remaining = wordDelay;
      visibleWords++;
      paintChat();
      if (done() && shouldAnnounce) live.textContent = answer.textContent;
      syncPlayback();
    }, remaining);
  }

  function revealBubbles() {
    bubblesEntered = true;
    for (const animation of bubbleMotions) animation?.cancel();
    bubbleMotions = reduced.matches ? [] : [question, reply].map((bubble,i) => bubble.animate?.(
      [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
      {duration:500,delay:35*i,easing:ease,fill:'backwards'},
    ));
  }

  function begin(next, user = false) {
    clearTick(false);
    example = next;
    userPaused = false;
    remaining = wordDelay;
    visibleWords = reduced.matches ? activeExample().words.length : 0;
    shouldAnnounce = user;
    live.textContent = '';
    question.textContent = activeExample().prompt;
    paintChat();
    if (user) revealBubbles();
    if (user && done()) live.textContent = answer.textContent;
    syncPlayback();
  }

  function resizeFrom(previousHeight) {
    heightMotion?.cancel();
    if (reduced.matches || !previousHeight) return;
    const next = viewport.getBoundingClientRect().height;
    if (Math.abs(next - previousHeight) < 1) return;
    heightMotion = viewport.animate?.([
      {height:`${previousHeight}px`}, {height:`${next}px`},
    ],{duration:360,easing:ease});
  }

  let lens;
  if (typeof ResizeObserver === 'function') lens = mountConnectSwitchLens(tabList, () => tabs[mode]);
  else tabList.setAttribute('data-pd-static','');
  tabList.hidden = false;
  controls.hidden = false;
  lens?.position();
  panels.forEach((panel,index) => {
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tabs[index].id);
    panel.tabIndex = 0;
  });

  function select(next, focus = false) {
    if (next === mode) {
      if (focus) tabs[next].focus();
      return;
    }
    const oldHeight = viewport.getBoundingClientRect().height;
    const oldLens = lens?.bounds();
    const direction = next > mode ? 1 : -1;
    panelMotion?.cancel();
    mode = next;
    tabs.forEach((tab,i) => {
      const selected = i === mode;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    controls.hidden = mode !== 0;
    lens?.position(oldLens);
    resizeFrom(oldHeight);
    if (!reduced.matches) panelMotion = panels[mode].animate?.(
      [{opacity:.25,transform:`translateY(${direction*8}px)`},{opacity:1,transform:'none'}],
      {duration:320,easing:ease},
    );
    if (focus) tabs[mode].focus();
    syncPlayback();
  }

  tabs.forEach((tab,i) => tab.addEventListener('click',() => select(i)));
  tabList.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const rtl = document.documentElement.dir === 'rtl';
    let next;
    switch (event.key) {
      case 'Home': next=0; break;
      case 'End': next=tabs.length-1; break;
      case 'ArrowLeft': next=index+(rtl?1:-1); break;
      case 'ArrowRight': next=index+(rtl?-1:1); break;
      default: return;
    }
    event.preventDefault();
    select((next+tabs.length)%tabs.length,true);
  });

  ingredients.forEach((button,index) => button.addEventListener('click',() => {
    const oldHeight = viewport.getBoundingClientRect().height;
    const enabled = !choices.has(index);
    if (enabled) choices.add(index);
    else choices.delete(index);
    button.setAttribute('aria-pressed',String(enabled));
    fragments[index].hidden = !enabled;
    count.textContent = `${number.format(choices.size)} / ${number.format(ingredients.length)}`;
    const response = choices.size >= 2 ? detailed : basic;
    if (variation.textContent !== response) {
      variationMotion?.cancel();
      variation.textContent = response;
      live.textContent = response;
      if (!reduced.matches) variationMotion = variation.animate?.(
        [{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:500,easing:ease},
      );
    }
    resizeFrom(oldHeight);
  }));

  pause.addEventListener('click',() => {
    if (done() || reduced.matches) return;
    userPaused = !userPaused;
    paintChat();
    syncPlayback();
  });
  get('[data-pd-replay]').addEventListener('click',() => begin(example,true));
  get('[data-pd-next]').addEventListener('click',() => begin((example+1)%scenarios.length,true));
  document.addEventListener('visibilitychange',syncPlayback);
  reduced.addEventListener('change',() => {
    if (reduced.matches) {
      for (const animation of [panelMotion,heightMotion,variationMotion,...bubbleMotions]) animation?.cancel();
      lens?.position();
      visibleWords = activeExample().words.length;
      paintChat();
    }
    syncPlayback();
  });
  if (canObserve) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .15;
      syncPlayback();
    },{threshold:.15});
    observer.observe(root);
  }
  begin(0);
}

document.querySelectorAll('[data-promptdiff]').forEach(mountPromptDiff);
