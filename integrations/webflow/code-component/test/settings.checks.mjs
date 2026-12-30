import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicHttps, overrides} from '../src/settings.mjs';

test('URL settings require absolute HTTPS without credentials', () => {
  assert.equal(publicHttps(' https://example.com/recipe.json?v=1#ignore ', 'Recipe'), 'https://example.com/recipe.json?v=1');
  for (const url of ['http://example.com/a', '//example.com/a', 'data:application/json,{}', 'https://u:p@example.com/a', '/foo', '']) {
    assert.throws(() => publicHttps(url, 'Recipe'), /Recipe: enter a public HTTPS URL/);
  }
});

test('defaults do not overwrite the display file or published renderer defaults', () => {
  assert.deepEqual(overrides('Use recipe settings', 'Use recipe settings'), {});
});

test('explicit editor choices override each field independently', () => {
  assert.deepEqual(overrides('Gantt', 'Dark'), {view:'gantt', colorScheme:'dark'});
  assert.deepEqual(overrides('Table', ''), {view:'table'});
  assert.deepEqual(overrides('', 'Auto'), {colorScheme:'auto'});
  assert.deepEqual(overrides('Graph', 'Light'), {view:'graph', colorScheme:'light'});
});
