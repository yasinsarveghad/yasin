export function mountSiteSettings({social, kai, request, confirmChange}) {
  const remove = kai.querySelector('[data-remove-kai-key]');
  const keyState = kai.querySelector('#kai-key-state');
  let load;
  let socialState, kaiState;

  function status(form, message, error = false) {
    const node = form.querySelector('[role=status]');
    node.textContent = message;
    node.toggleAttribute('data-error', error);
  }

  function displaySocial(result) {
    socialState = result;
    for (const field of social.querySelectorAll('input[type=url]')) field.value = result.links[field.name] || '';
  }

  function displayKai(result) {
    kaiState = result;
    kai.elements.apiKey.value = '';
    kai.elements.enabled.checked = result.enabled;
    remove.disabled = !result.hasKey;
    keyState.textContent = result.available
      ? (result.hasKey ? 'Key saved securely. Leave the field blank to keep it.' : 'No API key saved.')
      : 'Secure storage is unavailable.';
  }

  async function get(form, path, display, signal) {
    const controls = form.querySelector('fieldset');
    controls.disabled = true;
    status(form, 'Loading…');
    try {
      const result = await request(path, {signal});
      if (signal.aborted) return;
      display(result);
      controls.disabled = form === kai && !result.available;
      status(form, '');
    } catch (error) {
      if (!signal.aborted) status(form, error.message, true);
    }
  }

  async function save(form, path, payload, display, success) {
    const signal = load?.signal;
    if (!signal || signal.aborted) return;
    const controls = form.querySelector('fieldset');
    controls.disabled = true;
    status(form, 'Saving…');
    try {
      const result = await request(path, {method:'PUT',body:payload,signal});
      if (signal.aborted) return;
      display(result);
      status(form, success);
    } catch (error) {
      if (!signal.aborted) status(form, error.message, true);
    } finally {
      if (!signal.aborted) controls.disabled = false;
    }
  }

  social.addEventListener('submit', event => {
    event.preventDefault();
    if (!socialState) return;
    const links = Object.fromEntries(new FormData(social));
    void save(social,'/site-settings/socials',{revision:socialState.revision,links},displaySocial,
      'Saved. The live footer updates within 30 seconds.');
  });

  kai.addEventListener('submit', event => {
    event.preventDefault();
    if (!kaiState) return;
    const apiKey = kai.elements.apiKey.value.trim();
    const update = {revision:kaiState.revision, enabled:kai.elements.enabled.checked};
    if (apiKey) update.apiKey = apiKey;
    void save(kai,'/site-settings/kai',update,displayKai,'Kai settings saved.');
  });

  remove.addEventListener('click', async () => {
    if (!kaiState?.hasKey) return;
    const {revision} = kaiState;
    if (!await confirmChange('Remove the saved OpenAI key and disable live Kai replies?',{title:'Remove OpenAI key?',action:'Remove key'})) return;
    if (kaiState?.revision !== revision) return;
    await save(kai,'/site-settings/kai',{revision,enabled:false,removeKey:true},displayKai,'API key removed.');
  });

  function hide() {
    load?.abort();
    socialState = kaiState = null;
    kai.reset();
  }

  function show() {
    hide();
    load = new AbortController();
    return Promise.all([
      get(social,'/site-settings/socials',displaySocial,load.signal),
      get(kai,'/site-settings/kai',displayKai,load.signal),
    ]);
  }

  return {show,hide};
}
