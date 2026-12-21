// The frontend renders this fragment; load WEB_COMPONENT_SCRIPT once per page.
const moduleUrl = 'https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js';
export const WEB_COMPONENT_SCRIPT = `<script type="module" src="${moduleUrl}"></script>`;
const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function publicSource(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    url.hash = '';
    return url.href;
  } catch { return null; }
}
export function renderRecipeFields(fields) {
  const recipe = publicSource(fields?.recipeUrl);
  const display = publicSource(fields?.displayUrl);
  if (!recipe || (fields?.displayUrl && !display)) return '<p>Recipe visualization is unavailable.</p>';
  const title = typeof fields?.title === 'string' && fields.title.trim() ? fields.title : 'Interactive recipe';
  return `<figure><figcaption>${escapeHtml(title)}</figcaption><recipe-visualizer style="display:block" recipe-src="${escapeHtml(recipe)}"${display ? ` display-src="${escapeHtml(display)}"` : ''}><p>Recipe visualization requires JavaScript.</p></recipe-visualizer></figure>`;
}

export function renderRecipe(block) { return renderRecipeFields(block?._type === 'recipeVisualizer' ? block : null); }
