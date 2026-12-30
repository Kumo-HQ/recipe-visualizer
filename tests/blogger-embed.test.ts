import { expect, it } from 'vitest';
import template from '../integrations/blogger/iframe.html?raw';
import recipe from '../integrations/blogger/fixtures/recipe.json?raw';
import display from '../integrations/blogger/fixtures/display.json?raw';
import { normalizeRecipe } from '../src/schema';

it('keeps Blogger sample art entirely in the public Cooking Catalog', () => {
  const parsed = normalizeRecipe(JSON.parse(recipe));
  expect(parsed.ingredients.map(i => i.catalogId)).toEqual(['cherry-tomato', 'basil', 'olive-oil']);
  expect(parsed.actions.map(a => a.techniques)).toEqual([['cut'], ['toss'], ['drizzle']]);
  for (const row of [...parsed.ingredients, ...parsed.actions]) {
    expect(row.image).toEqual({ source: 'catalog', fallback: 'none' });
  }
  expect(JSON.parse(display)).toMatchObject({ icons: 'all' });
});

it('keeps a standalone fallback link matching the hosted Blogger iframe', () => {
  const iframe = /<iframe src="([^"]+)"/.exec(template)?.[1];
  const fallback = /<a href="([^"]+)"/.exec(template)?.[1];
  expect(iframe).toBeDefined();
  expect(fallback).toBe(iframe);
  const url = new URL(iframe!.replaceAll('&amp;', '&'));
  expect(url.origin + url.pathname).toBe('https://kumo-hq.github.io/recipe-visualizer/embed/');
  expect(url.searchParams.get('src')).toBe('https://example.com/recipe.json');
  expect(url.searchParams.get('displaySrc')).toBe('https://example.com/display.json');
  expect(template).not.toMatch(/<script|data:/i);
});
