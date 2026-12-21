import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4321/recipe-astro/';
const load = name => readFile(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8');
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_EXECUTABLE});
try {
  const page = await browser.newPage({viewport: {width: 390, height: 844}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://recipes.example/**', async route => {
    const recipe = route.request().url().endsWith('/recipe.json');
    await route.fulfill({
      headers: {'access-control-allow-origin': '*'},
      contentType: 'application/json',
      body: await load(recipe ? 'recipe' : 'display'),
    });
  });
  const visualizer = page.locator('recipe-visualizer');
  for (const path of ['', 'hosted/']) {
    const response = await page.goto(new URL(path, base).href);
    assert.equal(response.status(), 200);
    await visualizer.getByRole('heading', {name: 'Lemon tea'}).waitFor();
    await visualizer.getByRole('table').waitFor();
    await visualizer.getByRole('button', {name: 'Graph', exact: true}).click();
    assert.equal(await visualizer.getByRole('button', {name: 'Graph', exact: true}).getAttribute('aria-pressed'), 'true');
  }
  await page.route('https://recipes.example/recipe.json', route => route.fulfill({
    headers: {'access-control-allow-origin': '*'},
    contentType: 'application/json',
    body: ' '.repeat(1024 * 1024 + 1),
  }));
  await page.reload();
  await visualizer.getByText(/exceeds the size limit/).waitFor();
  assert.deepEqual(errors, []);
  console.log('Passed: local and hosted recipes; Graph switch; oversized JSON rejected.');
} finally {
  await browser.close();
}
