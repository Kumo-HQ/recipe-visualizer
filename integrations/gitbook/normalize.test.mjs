import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipeViewerUrl } from './normalize.mjs';

const base = 'https://kumo-hq.github.io/recipe-visualizer/embed/';
const recipe = 'src=https%3A%2F%2Fexample.com%2Frecipe.json';
test('accepts a direct viewer URL with hosted recipe and separate display file', () => {
  const url = base + '?' + recipe + '&displaySrc=https%3A%2F%2Fexample.com%2Fdisplay.json&view=table';
  assert.equal(recipeViewerUrl(url), url);
});
test('rejects foreign iframe origins and non-viewer paths', () => {
  for (const url of ['https://example.com/?'+recipe, base.replace('/embed/','/playground/')+'?'+recipe, 'http://kumo-hq.github.io/recipe-visualizer/embed/?'+recipe, 'https://a@kumo-hq.github.io/recipe-visualizer/embed/?'+recipe]) {
    assert.equal(recipeViewerUrl(url), null);
  }
});
test('rejects unsafe or ambiguous sources and inline fragments', () => {
  for (const query of ['', '?src=javascript%3Aalert(1)', '?src=http%3A%2F%2Fexample.com', '?src=https%3A%2F%2Fu%3Ap%40example.com', '?'+recipe+'&'+recipe, '?'+recipe+'&displaySrc=file%3A%2F%2Ftmp%2Fa', '?'+recipe+'#recipe=private', '?'+recipe+'&q='+ 'a'.repeat(8192)]) {
    assert.equal(recipeViewerUrl(base+query), null);
  }
});
