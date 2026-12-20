(() => {
  // Use the same version-pinned engine as the Playground Web Component export.
  const moduleUrl = 'https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js';
  if (window.__kumoRecipeShopifyLoader) return;
  window.__kumoRecipeShopifyLoader = true;
  let modulePromise;
  function loadEngine() {
    if (customElements.get('recipe-visualizer')) return Promise.resolve();
    if (!modulePromise) {
      modulePromise = import(moduleUrl).catch(error => { modulePromise = undefined; throw error; });
    }
    return modulePromise;
  }
  // Event delegation also supports blocks inserted by the Shopify theme editor.
  document.addEventListener('click', async event => {
    const button = event.target instanceof Element && event.target.closest('[data-rv-load]');
    const block = button && button.closest('[data-rv-shopify]');
    if (!block || button.disabled) return;
    const status = block.querySelector('[data-rv-status]');
    const mount = block.querySelector('[data-rv-mount]');
    if (!status || !mount) return;
    button.disabled = true;
    status.textContent = 'Loading recipe…';
    try {
      const raw = block.dataset.rvJson || '';
      if (new TextEncoder().encode(raw).length > 1024 * 1024) throw Error('Recipe JSON too large');
      const data = JSON.parse(raw);
      if (!data || typeof data.recipe !== 'object' || !data.recipe || typeof data.display !== 'object' || !data.display || Array.isArray(data.recipe) || Array.isArray(data.display)) throw Error('Expected combined recipe and display JSON');
      await loadEngine();
      if (!block.isConnected) return;
      const element = document.createElement('recipe-visualizer');
      element.setAttribute('data-rv-follow-host', '');
      element.recipe = data.recipe;
      element.display = data.display;
      element.addEventListener('recipe-ready', () => {
        status.textContent = '';
        button.hidden = true;
      }, {once:true});
      element.addEventListener('recipe-error', () => {
        status.textContent = 'Unable to render the recipe. Check the recipe and display settings.';
        button.hidden = false;
        button.disabled = false;
        element.remove();
      }, {once:true});
      mount.replaceChildren(element);
    } catch {
      status.textContent = 'Unable to load the recipe. Check the recipe JSON or try again.';
      button.disabled = false;
    }
  });
})();
