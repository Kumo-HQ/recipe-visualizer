const viewer = 'https://kumo-hq.github.io/recipe-visualizer/embed/';
function isPublicHttps(input) {
  try {
    const target = new URL(input);
    return target.protocol === 'https:' && !target.username && !target.password;
  } catch {
    return false;
  }
}

// The GitBook backend does not fetch either source. The existing hosted
// viewer loads them in the visitor's browser using its standard JSON loader.
export function recipeViewerUrl(input) {
  if (typeof input !== 'string' || input.length > 8192) return null;
  try {
    const url = new URL(input);
    if (url.username || url.password || url.origin + url.pathname !== viewer || url.hash) return null;
    const recipe = url.searchParams.getAll('src');
    const display = url.searchParams.getAll('displaySrc');
    if (recipe.length !== 1 || !isPublicHttps(recipe[0])) return null;
    if (display.length > 1 || (display.length && !isPublicHttps(display[0]))) return null;
    return url.href;
  } catch {
    return null;
  }
}
