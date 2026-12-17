import {describe,expect,it} from 'vitest';
import {applyDisplay,createRecipeController,exportDisplay,importDisplay,legacyDisplay,validateDisplay,makeEmbedUrl,readDisplaySource,decodeRecipe,encodeRecipe} from '../src/library';
import {example} from '../src/example';
describe('separate display configuration',()=>{
 it('preserves recipe data and legacy behavior',()=>{
  const recipe={...example,iconMode:'steps' as const,theme:{preset:'forest' as const},ingredientDetails:{showNutrition:false}};
  const original=structuredClone(recipe);
  const c=createRecipeController(recipe);
  expect(c.state.icons).toBe('steps');expect(c.state.theme?.preset).toBe('forest');
  c.set({icons:'none',theme:{preset:'ocean'},artworkStyle:'cute-cel'});
  const rendered=applyDisplay(c.recipe,c.display);
  expect(rendered.iconMode).toBe('none');expect(rendered.theme?.preset).toBe('ocean');
  expect(rendered.ingredientDetails?.showNutrition).toBe(false);
  expect(c.recipe).toEqual(original);
  expect(recipe).toEqual(original);
 });
 it('defaults Graph to Timeline without overriding explicit choices',()=>{
  expect(createRecipeController(example,{view:'graph'}).state).toMatchObject({view:'graph',graphLayout:'timeline'});
  const c=createRecipeController(example,{view:'table',graphLayout:'compact'});
  c.set({view:'graph'});expect(c.state).toMatchObject({view:'graph',graphLayout:'compact'});
 });
 it('keeps old controller options and handles timeline alias',()=>{
  const c=createRecipeController(example,{view:'timeline',icons:'ingredients',servings:3});
  expect(c.state).toMatchObject({view:'graph',graphLayout:'timeline',icons:'ingredients',servings:3});
  c.set({graphLayout:'compact'});expect(c.state.graphLayout).toBe('compact');
 });
 it('round trips display separately and validates it',()=>{
  const display={schemaVersion:'1.0' as const,theme:{preset:'warm' as const},controls:{themeSwitcher:true,iconSwitcher:false},view:'gantt' as const};
  expect(importDisplay(exportDisplay(display))).toEqual(display);
  for(const bad of [{schemaVersion:'2.0'},{controls:{themeSwitcher:'yes'}},{servings:-1},{theme:{colors:{text:'red'}}},{artworkStyle:'../oops'},{view:'bogus'}])expect(()=>validateDisplay(bad)).toThrow();
 });
 it('round trips and disables graph ingredient overlays independently of recipes',async()=>{
  const c=createRecipeController(example,{view:'graph',ingredientOverlay:false});
  expect(c.state.ingredientOverlay).toBe(false);
  expect(importDisplay(exportDisplay(c.display)).ingredientOverlay).toBe(false);
  expect(applyDisplay(example,c.display)).not.toHaveProperty('ingredientOverlay');
  c.set({ingredientOverlay:true});expect(c.state.ingredientOverlay).toBe(true);
  expect(()=>validateDisplay({ingredientOverlay:'false'})).toThrow();
  const u=new URL(await makeEmbedUrl('https://example.com/embed/',{recipe:example},{ingredientOverlay:'false'},{ingredientOverlay:true}));
  expect((await readDisplaySource(u.searchParams,new URLSearchParams(u.hash.slice(1)))).ingredientOverlay).toBe(false);
 });
 it('can change artwork style without replacing custom images',()=>{
  const recipe={...example,ingredients:example.ingredients.map((i,n)=>n===0?{...i,image:{source:'url' as const,value:'https://example.com/image.png'}}:i)};
  const visual=applyDisplay(recipe,{artworkStyle:'test-style'});
  expect(visual.ingredients[0].image).toEqual(recipe.ingredients[0].image);
  expect(visual.ingredientImages?.style).toBe('test-style');
  expect(visual.actions[0].image?.style).toBe('test-style');
 });
 it('round trips new links and accepts legacy only links',async()=>{
  const href=await makeEmbedUrl('https://example.com/embed/',{recipe:example},{pr:'42'},{view:'graph',icons:'steps',controls:{themeSwitcher:true}});
  const u=new URL(href),h=new URLSearchParams(u.hash.slice(1));
  expect((await decodeRecipe(h.get('recipe')!)).title).toBe(example.title);
  expect(await readDisplaySource(u.searchParams,h)).toMatchObject({view:'graph',icons:'steps',controls:{themeSwitcher:true}});
  expect(u.searchParams.get('pr')).toBe('42');
  const legacy=new URL('https://example.com/embed/?view=table&tabs=false&iconControls=true#recipe='+await encodeRecipe(example));
  expect(await readDisplaySource(legacy.searchParams,new URLSearchParams(legacy.hash.slice(1)))).toMatchObject({view:'table',controls:{viewSwitcher:false,displaySettings:false,iconSwitcher:true}});
  const remote=new URL(await makeEmbedUrl('https://example.com/embed/',{url:'https://example.com/recipe.json'},{},{url:'https://example.com/display.json'}));
  expect(remote.searchParams.get('displaySrc')).toBe('https://example.com/display.json');
 });
 it('allows explicit query settings to override display configuration',async()=>{
  const u=new URL(await makeEmbedUrl('https://example.com/embed/',{recipe:example},{view:'table',tabs:'false'},{view:'gantt',controls:{themeSwitcher:true}}));
  expect(await readDisplaySource(u.searchParams,new URLSearchParams(u.hash.slice(1)))).toMatchObject({view:'table',controls:{themeSwitcher:true,viewSwitcher:false}});
 });
});
it('keeps existing host style selectors that update recipe.theme and refresh the controller',()=>{
 const recipe={...example,theme:{preset:'forest' as const}} as import('../src/schema').Recipe;
 const c=createRecipeController(recipe,{view:'table'});
 recipe.theme={preset:'ocean'};c.set({});
 expect(c.state.theme?.preset).toBe('ocean');
 c.set({theme:{preset:'warm'}});recipe.theme={preset:'mono'};c.set({});
 expect(c.state.theme?.preset).toBe('warm');
});
