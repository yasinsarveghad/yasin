(() => {
  const picker = document.querySelector('.language-toggle') ||
    document.querySelector('.shell-preferences [role="group"]');
  if (picker) {
    const options = document.createElement('div');
    const trigger = document.createElement('button');
    options.className = 'language-options';
    options.id = 'portfolio-language-options';
    options.inert = true;
    trigger.type = 'button';
    trigger.className = 'language-trigger';
    trigger.setAttribute('aria-controls', options.id);
    trigger.setAttribute('aria-expanded', 'false');
    picker.classList.add('language-picker');
    picker.querySelectorAll('button').forEach(button => {
      const code = button.dataset.language || button.dataset.shellLang;
      if (!button.querySelector('svg')) {
        const flag = document.createElement('span');
        flag.className = 'flag';
        flag.textContent = code === 'fa' ? '🇮🇷' : '🇬🇧';
        flag.setAttribute('aria-hidden', 'true');
        button.prepend(flag);
      }
      options.append(button);
    });
    picker.append(trigger, options);
    let renderedLanguage;
    const sync = () => {
      const language = document.documentElement.lang;
      if (language === renderedLanguage) return;
      renderedLanguage = language;
      const persian = language === 'fa';
      const active = options.querySelector(persian ? '[data-language="fa"],[data-shell-lang="fa"]' : '[data-language="en"],[data-shell-lang="en"]');
      const flag = active?.querySelector('svg,.flag')?.cloneNode(true);
      const caret = document.createElement('span');
      caret.className = 'language-caret';
      caret.textContent = '⌄';
      caret.setAttribute('aria-hidden', 'true');
      trigger.replaceChildren(...(flag ? [flag, caret] : [caret]));
      options.querySelectorAll('button').forEach(button => { button.hidden = button === active; });

      trigger.setAttribute('aria-label', persian ? 'انتخاب زبان' : 'Choose language');
    };
    const open = value => {
      picker.toggleAttribute('data-open', value);
      options.inert = !value;
      trigger.setAttribute('aria-expanded', String(value));
    };
    trigger.addEventListener('click', () => open(options.inert));
    options.addEventListener('click', () => queueMicrotask(() => { open(false); trigger.focus(); }));
    picker.addEventListener('keydown', event => {
      if (event.key === 'Escape') { open(false); trigger.focus(); }
    });
    document.addEventListener('pointerdown', event => {
      if (!picker.contains(event.target)) open(false);
    });
    new MutationObserver(sync).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
    sync();
  }
})();
