import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WEB_COMPONENT_SCRIPT, renderRecipe, publicSource} from './render.mjs';
import migration from './migration.cjs';

const fixture={sys:{id:'test-recipe',contentType:{sys:{id:'recipeVisualizer'}}},fields:{title:'Lemon <tea>',recipeUrl:'https://example.com/recipe.json?x=1&y=2#ignored',displayUrl:'https://example.com/display.json'}};
test('renders current shared element with separate, escaped HTTPS sources',()=>{
  const html=renderRecipe(fixture);
  assert.match(WEB_COMPONENT_SCRIPT,/@0\.1\.32\/recipe-visualizer-element\.js/);
  assert.match(html,/<recipe-visualizer[^>]*recipe-src="https:\/\/example\.com\/recipe\.json\?x=1&amp;y=2"/);
  assert.match(html,/display-src="https:\/\/example\.com\/display\.json"/);
  assert.match(html,/Lemon &lt;tea&gt;/);
  assert.doesNotMatch(html,/#ignored|<iframe|<script/);
});
test('rejects invalid source protocols, credentials, malformed or localized fields',()=>{
  for(const invalid of ['http://example.com/recipe.json','https://a:b@example.com/recipe.json','javascript:alert(1)','https://','https://example.com:bad/x','https://example.com\\@evil.test/x','https://example.com/x y',0,false,{},'/recipe.json','  ']){
    assert.equal(publicSource(invalid),null);
    for(const field of ['recipeUrl','displayUrl']){
      assert.match(renderRecipe({...fixture,fields:{...fixture.fields,[field]:invalid}}),/unavailable/);
    }
  }
  assert.match(renderRecipe(null),/unavailable/);
  assert.match(renderRecipe({...fixture,sys:{contentType:{sys:{id:'article'}}}}),/unavailable/);
  assert.match(renderRecipe({fields:{recipeUrl:{'en-US':fixture.fields.recipeUrl}}}),/unavailable/);
});
test('optional display and caption fallback; repeated entries need only one script',()=>{
  for(const displayUrl of [undefined,null,'']){
    const html=renderRecipe({...fixture,fields:{...fixture.fields,title:'  ',displayUrl}});
    assert.match(html,/Interactive recipe/);
    assert.doesNotMatch(html,/display-src=/);
  }
  const html=renderRecipe({...fixture,fields:{...fixture.fields,title:'<img onerror="alert(1)">'}}).repeat(2);
  assert.doesNotMatch(html,/<img|<script/);
  assert.equal((html.match(/<recipe-visualizer /g)||[]).length,2);
});
test('migration creates the caption, required recipe and optional display fields',()=>{
 const fieldMap={}; const models={};
 migration({createContentType(id,model){models[id]=model;return {createField(name,field){fieldMap[name]=field;}};}});
 assert.equal(models.recipeVisualizer.displayField,'title');
 assert.equal(fieldMap.title.required,true);
 assert.equal(fieldMap.recipeUrl.required,true);
 assert.equal(fieldMap.displayUrl.required,undefined);
 for (const name of ['recipeUrl','displayUrl']) {
   const {pattern,flags}=fieldMap[name].validations[0].regexp;
   const regex=new RegExp(pattern,flags);
   assert(regex.test('https://example.com/recipe.json?x=1&y=2#test'));
   for(const invalid of ['http://example.com/x','https://a:b@example.com/x','https://example.com\\@evil.test/x','https://','https://example.com/x y']) assert.equal(regex.test(invalid),false);
 }
 assert.equal(new RegExp(fieldMap.title.validations[0].regexp.pattern).test('   '),false);
});
test('public fixture has complete catalog IDs, direct ingredient usage, step icons and a zero-minute final',()=>{
 const recipe=JSON.parse(readFileSync(new URL('./fixtures/recipe.json',import.meta.url)));
 const display=JSON.parse(readFileSync(new URL('./fixtures/display.json',import.meta.url)));
 assert.equal(recipe.ingredients.length,4);
 assert.equal(recipe.actions.length,5);
 assert(recipe.ingredients.every(i=>i.catalogId&&recipe.actions.some(a=>a.uses.includes(i.id))));
 assert(recipe.actions.every(a=>a.techniques?.length));
 assert.equal(recipe.actions.find(a=>a.id===recipe.final).duration,0);
 assert.equal(display.icons,'all');
 assert.equal(display.ingredientImages.source,'catalog');
 assert.equal(display.interaction,'hover-pin');
});
