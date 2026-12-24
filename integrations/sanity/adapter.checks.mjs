import test from 'node:test';
import assert from 'node:assert/strict';
import {WEB_COMPONENT_SCRIPT, renderRecipe, publicSource} from './render.mjs';

const fixture = {_type:'recipeVisualizer', title:'Lemon <tea>', recipeUrl:'https://example.com/recipe.json?x=1&y=2#ignored', displayUrl:'https://example.com/display.json'};
test('renders current shared element with separate, escaped HTTPS sources', () => {
  const html = renderRecipe(fixture);
  assert.match(WEB_COMPONENT_SCRIPT, /@0\.1\.32\/recipe-visualizer-element\.js/);
  assert.match(html, /<recipe-visualizer[^>]*recipe-src="https:\/\/example\.com\/recipe\.json\?x=1&amp;y=2"/);
  assert.match(html, /display-src="https:\/\/example\.com\/display\.json"/);
  assert.match(html, /Lemon &lt;tea&gt;/);
  assert.doesNotMatch(html, /#ignored|<iframe|<script/);
});
test('rejects invalid source protocols, credentials and malformed CMS values', () => {
  for (const invalid of ['http://example.com/recipe.json','https://a:b@example.com/recipe.json','javascript:alert(1)',0,false,{},'/recipe.json','  ']) {
    assert.equal(publicSource(invalid),null);
    assert.match(renderRecipe({...fixture,recipeUrl:invalid}), /unavailable/);
    assert.match(renderRecipe({...fixture,displayUrl:invalid}), /unavailable/);
  }
  assert.match(renderRecipe(null), /unavailable/);
  assert.match(renderRecipe({...fixture,_type:'block'}), /unavailable/);
});
test('optional display and caption fallback; repeated blocks need one script', () => {
  for (const displayUrl of [undefined,null,'']) {
    const html = renderRecipe({...fixture,title:'   ',displayUrl});
    assert.match(html,/Interactive recipe/);
    assert.doesNotMatch(html,/display-src=/);
  }
  const html = renderRecipe({...fixture,title:'<img onerror="alert(1)">'}).repeat(2);
  assert.doesNotMatch(html,/<img|<script/);
  assert.equal((html.match(/<recipe-visualizer /g)||[]).length,2);
});
