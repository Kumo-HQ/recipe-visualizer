import test from 'node:test';
import assert from 'node:assert/strict';
import plugin, { recipeVisualizerMarkup as markup } from './recipe-visualizer.mjs';

test('registers a universal Eleventy shortcode', () => {
  plugin({ addShortcode: (name, render) => {
    assert.equal(name, 'recipeVisualizer');
    assert.equal(render, markup);
  } });
});
test('emits a local recipe with an optional hosted display configuration', () => {
  assert.equal(markup('/recipes/soup.json', 'https://example.com/display.json?variant=1&lang=en'),
    '<recipe-visualizer recipe-src="/recipes/soup.json" display-src="https://example.com/display.json?variant=1&amp;lang=en"></recipe-visualizer>');
  assert.equal(markup('/cook/recipes/demo.json'), '<recipe-visualizer recipe-src="/cook/recipes/demo.json"></recipe-visualizer>');
});
test('rejects empty, unsafe or ambiguous sources in either argument', () => {
  for (const source of ['', 'https://', '//example.com/x', 'http://example.com/x', 'javascript:alert(1)', '/\\example.com/x', ' https://example.com/x', 'https://u:p@example.com/x', './local.json']) {
    assert.throws(() => markup(source), /recipeSrc/);
    if (source) assert.throws(() => markup('/recipe.json', source), /displaySrc/);
  }
});
test('escapes HTML attribute characters rather than creating extra attributes', () => {
  assert.match(markup('/recipes/<x>"\'.json'), /&lt;x&gt;&quot;&#39;/);
});
