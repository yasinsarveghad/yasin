const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const button of document.querySelectorAll('[data-ai-crew-greet]')) {
  const greeting = document.getElementById(button.getAttribute('aria-controls'));
  if (!greeting) continue;
  const stage = button.parentElement;
  let wakeFrame;
  let wakeTimer;
  let pinned = false;
  let hovered = false;

  function showGreeting() {
    button.setAttribute('aria-expanded', String(pinned));
    greeting.hidden = !pinned && !hovered;
    if (pinned) greeting.removeAttribute('aria-hidden');
    else greeting.setAttribute('aria-hidden', 'true');
  }

  const characters = [...greeting.textContent.trim()].length;
  greeting.style.setProperty('--crew-characters', characters);
  greeting.style.setProperty('--crew-typing-duration', `${characters * 24}ms`);
  button.hidden = false;
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    stage.setAttribute('data-ai-crew-attentive', '');
    showGreeting();
  });
  button.addEventListener('pointermove', event => {
    if (!hovered) return;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--crew-look-x', `${(event.clientX - bounds.left - bounds.width / 2) * .045}px`);
  });
  button.addEventListener('pointerleave', () => {
    hovered = false;
    stage.removeAttribute('data-ai-crew-attentive');
    stage.style.removeProperty('--crew-look-x');
    showGreeting();
  });
  button.addEventListener('click', () => {
    pinned = !pinned;
    showGreeting();
    if (reduced.matches) return;
    stage.removeAttribute('data-ai-crew-wake');
    cancelAnimationFrame(wakeFrame);
    clearTimeout(wakeTimer);
    wakeFrame = requestAnimationFrame(() => {
      stage.setAttribute('data-ai-crew-wake', '');
      wakeTimer = setTimeout(() => stage.removeAttribute('data-ai-crew-wake'), 780);
    });
  });
  button.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !greeting.hidden) {
      pinned = false;
      hovered = false;
      stage.removeAttribute('data-ai-crew-attentive');
      stage.style.removeProperty('--crew-look-x');
      showGreeting();
      event.stopPropagation();
    }
  });
}

const chat = document.querySelector('[data-ai-crew-chat]');
if (chat) setupCrewDemo(chat);

function setupCrewDemo(root) {
  const button = root.querySelector('[data-ai-crew-play]');
  const buttonLabel = button.querySelector('[data-guide-demo-label]');
  const scene = root.querySelector('[data-ai-crew-scene]');
  const speaker = scene.querySelector('[data-ai-crew-speaker]');
  const line = scene.querySelector('[data-ai-crew-line]');
  const live = root.querySelector('[data-ai-crew-live]');
  const lines = [...root.querySelectorAll('[data-ai-crew-transcript]')];
  const readableDelay = 3400;
  let index = 0;
  let state = 'play';
  let timer;
  let hasEntered = false;
  let announce = false;

  function setState(next) {
    state = next;
    const label = button.dataset[reduced.matches ? 'next' : state];
    buttonLabel.textContent = globalThis.PortfolioLocaleTranslate?.(label) ?? label;
    button.toggleAttribute('data-playing', state === 'pause');
    scene.classList.toggle('is-animated', state === 'pause');
  }

  function show(next) {
    index = next;
    const entry = lines[index];
    scene.dataset.speaker = entry.dataset.aiCrewTranscript;
    speaker.textContent = entry.querySelector('strong').textContent;
    line.textContent = entry.querySelector('span').textContent;
    if (announce) live.textContent = `${speaker.textContent}. ${line.textContent}`;
    const characters = [...line.textContent].length;
    line.style.setProperty('--crew-characters', characters);
    line.style.setProperty('--crew-typing-duration', `${Math.min(characters * 16, 1100)}ms`);
    if (state === 'pause') {
      scene.classList.remove('is-animated');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (state === 'pause') scene.classList.add('is-animated');
      }));
    }
  }

  function advance() {
    timer = setTimeout(() => {
      if (index === lines.length - 1) {
        setState('replay');
        return;
      }
      show(index + 1);
      advance();
    }, readableDelay);
  }

  function pause() {
    clearTimeout(timer);
    if (state === 'pause') setState('resume');
  }

  function play(start) {
    setState('pause');
    show(start);
    advance();
  }

  setState('play');
  button.hidden = false;
  button.addEventListener('click', () => {
    hasEntered = true;
    announce = true;
    if (reduced.matches) {
      show((index + 1) % lines.length);
    } else if (state === 'pause') {
      pause();
    } else {
      play(state === 'resume' ? index : 0);
    }
  });
  reduced.addEventListener('change', () => {
    clearTimeout(timer);
    setState(index === 0 ? 'play' : 'resume');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        pause();
        return;
      }
      if (entry.intersectionRatio < .55 || hasEntered || reduced.matches || document.hidden) return;
      hasEntered = true;
      play(0);
    }, {threshold:[0,.55]});
    observer.observe(scene);
  }
}
