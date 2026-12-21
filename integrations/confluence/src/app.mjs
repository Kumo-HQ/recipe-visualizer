const VIEWER = 'https://kumo-hq.github.io/recipe-visualizer/embed/';
const PUBLIC_JSON_LIMIT = 8192;

function publicHttps(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function viewerLink(input) {
  if (typeof input !== 'string' || input.length > PUBLIC_JSON_LIMIT) return null;
  try {
    const url = new URL(input.trim());
    // No arbitrary iframe origins, credentials, routes, or inline recipe payloads.
    if (url.origin + url.pathname !== VIEWER || url.username || url.password ||
        !publicHttps(url.searchParams.get('src')) ||
        (url.searchParams.has('displaySrc') && !publicHttps(url.searchParams.get('displaySrc'))) ||
        new URLSearchParams(url.hash.slice(1)).has('recipe')) return null;
    return url.href;
  } catch {
    return null;
  }
}


export async function start(doc, view, router) {
  const status = doc.querySelector('#status');
  const config = doc.querySelector('#configuration');
  const input = doc.querySelector('#url');
  const save = doc.querySelector('#save');
  const cancel = doc.querySelector('#cancel');
  const region = doc.querySelector('#recipe');
  const error = (message) => { status.textContent = message; };
  try {
    const ctx = await view.getContext();
    const value = ctx.extension?.config?.recipeUrl;
    if (ctx.extension?.macro?.isConfiguring) {
      config.hidden = false;
      input.value = typeof value === 'string' ? value : '';
      config.addEventListener('submit', async (event) => {
        event.preventDefault();
        const safe = viewerLink(input.value);
        if (!safe) {
          error('Enter a Direct link from the Recipe Visualizer Playground using public JSON.');
          input.focus();
          return;
        }
        save.disabled = true;
        error('Saving…');
        try {
          await view.submit({config:{recipeUrl:safe}});
        } catch {
          error('Confluence could not save this configuration. Try again.');
        } finally {
          save.disabled = false;
        }
      });
      cancel.addEventListener('click', () => {
        void view.close().catch(() => error('Could not close the editor.'));
      });
      error('');
      return;
    }
    const safe = viewerLink(value);
    if (!safe) { error('Edit this macro to add a Recipe Visualizer Direct link.'); return; }
    const frame = doc.createElement('iframe');
    frame.title = 'Interactive Recipe Visualizer';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.referrerPolicy = 'no-referrer';
    frame.src = safe;
    const link = doc.createElement('a');
    link.href = safe;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open interactive recipe in a new tab';
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      void router.open(safe).catch(() => error('Could not open the viewer in a new tab.'));
    });
    region.replaceChildren(frame, link);
    error('');
  } catch {
    error('Unable to connect to Confluence. Reload the page to retry.');
  }
}
