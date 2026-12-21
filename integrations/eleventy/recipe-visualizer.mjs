// Eleventy shortcode for the shared Recipe Visualizer browser renderer.
function escapeAttr(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, (char) => entities[char]);
}

function source(value, label) {
  if (typeof value !== 'string' || !value.trim() || /[\\\u0000-\u0020\u007f]/.test(value)) {
    throw new TypeError(label + ' must be an absolute HTTPS URL or a root-relative path.');
  }
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    // Emit the same actionable error for malformed URLs.
  }
  throw new TypeError(label + ' must be an absolute HTTPS URL or a root-relative path.');
}

export function recipeVisualizerMarkup(recipeSrc, displaySrc = '') {
  const recipe = escapeAttr(source(recipeSrc, 'recipeSrc'));
  const display = displaySrc ? ' display-src="' + escapeAttr(source(displaySrc, 'displaySrc')) + '"' : '';
  return '<recipe-visualizer recipe-src="' + recipe + '"' + display + '></recipe-visualizer>';
}

export default function recipeVisualizer(eleventyConfig) {
  eleventyConfig.addShortcode('recipeVisualizer', recipeVisualizerMarkup);
}
