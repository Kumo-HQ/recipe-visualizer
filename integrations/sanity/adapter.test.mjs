import test from 'node:test';
import assert from 'node:assert/strict';
import {WEB_COMPONENT_SCRIPT, renderRecipe} from './render.mjs';

test('renders the shared element with separate sanitized HTTPS sources', () => {
  const html = renderRecipe(fixture);
  assert.match(WEB_COMPONENT_SCRIPT, /@0\.1\.20\/recipe-visualizer-element\.js/);
  assert.match(html, /<recipe-visualizer[^>]*recipe-src="https:\/\/example\.com\/recipe\.json\?x=1&amp;y=2"/);
  assert.match(html, /display-src="https:\/\/example\.com\/display\.json"/);
  assert.match(html, /Lemon &lt;tea&gt;/);
  assert.doesNotMatch(html, /#ignored|<iframe|<script/);
});

test('rejects unauthorized protocols and credential-bearing URLs', () => {
  assert.match(renderRecipe(invalidFixture('http://example.com/recipe.json')), /unavailable/);
  assert.match(renderRecipe(invalidFixture('https://a:b@example.com/recipe.json')), /unavailable/);
  assert.match(renderRecipe(invalidFixture('javascript:alert(1)')), /unavailable/);
  assert.match(renderRecipe(null), /unavailable/);
});
const fixture={_type:'recipeVisualizer',...{title:'Lemon <tea>', recipeUrl:'https://example.com/recipe.json?x=1&y=2#ignored', displayUrl:'https://example.com/display.json'}};
const invalidFixture=(recipeUrl)=>({...fixture,recipeUrl});
