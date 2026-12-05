(() => {
  'use strict';

  function create(entries, { id, firstOpen = false, exclusive = false }) {
    const group = document.createElement('div');
    group.className = 'concept-faq';

    entries.forEach(([question, answer], index) => {
      const item = document.createElement('div');
      const questionId = `${id}-question-${index}`;
      const answerId = `${id}-answer-${index}`;
      item.className = 'concept-faq-item';
      item.innerHTML = `<h3><button type="button" id="${questionId}" aria-controls="${answerId}">
        <span class="concept-faq-question"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>
      </button></h3><div class="concept-faq-body" id="${answerId}" role="region" aria-labelledby="${questionId}"><div><p></p></div></div>`;
      item.querySelector('.concept-faq-question').textContent = question;
      item.querySelector('p').textContent = answer;
      setExpanded(item, firstOpen && index === 0);
      group.append(item);
    });

    group.addEventListener('click', event => {
      const button = event.target.closest('button[aria-controls]');
      if (!button) return;
      const item = button.closest('.concept-faq-item');
      const open = button.getAttribute('aria-expanded') === 'false';
      const previous = exclusive && open && group.querySelector('button[aria-expanded="true"]');
      if (previous) setExpanded(previous.closest('.concept-faq-item'), false);
      setExpanded(item, open);
    });

    return group;
  }

  function setExpanded(item, open) {
    const button = item.querySelector('button');
    const body = item.querySelector('.concept-faq-body');
    button.setAttribute('aria-expanded', String(open));
    body.inert = !open;
    body.setAttribute('aria-hidden', String(!open));
  }

  window.ConceptFAQ = { create };

  const main = document.getElementById('main');
  if (window.PortfolioHome || !main?.querySelector('#faq')) return;

  fetch('faq-data.json').then(response => response.json()).then(entries => {
    function prepare() {
      const accordion = main.querySelector('#faq [data-framer-name="Accordion"]');
      if (!accordion || !entries.length || accordion.querySelector('.concept-faq')) return;
      accordion.append(create(entries, { id: 'faq', firstOpen: true }));
      accordion.classList.add('has-concept-faq');
    }

    function check() {
      if (!performance.getEntriesByName('framer-hydration-effects-end').length) {
        setTimeout(check, 100);
        return;
      }
      prepare();
      new MutationObserver(prepare).observe(main, { childList: true, subtree: true });
    }

    check();
  });
})();
