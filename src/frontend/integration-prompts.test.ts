import {describe,expect,it} from 'vitest';
import {DEFAULT_INTEGRATION_METHOD,integrationMethods,integrationPrompt,notionGuide,obsidianGuide,standaloneTemplate,npmGuide,npmIntegrationMethods,DEFAULT_NPM_INTEGRATION_METHOD,npmIntegrationPrompt,npmMountExample} from './integration-prompts';

describe('note integration prompts',()=>{
 it('recommends MCP and keeps manual and in-app AI choices',()=>{
  expect(DEFAULT_INTEGRATION_METHOD).toBe('mcp');
  expect(integrationMethods.map(method=>method.id)).toEqual(['mcp','manual','native']);
 });
 it('uses the same official HTML contract for both Notion AI methods',()=>{
  for(const method of ['mcp','native'] as const){
   const prompt=integrationPrompt('notion',method);
   for(const value of [notionGuide,standaloneTemplate,'fill-standalone-html.mjs','recipe-data','display-data','catalog-pr-data','Never generate a new renderer','file-backed embed','manual Playground export','editable JSON sources'])expect(prompt).toContain(value);
  }
  expect(integrationPrompt('notion','mcp')).toContain('connected Notion MCP');
  expect(integrationPrompt('notion','native')).toContain('Use Notion AI');
 });
 it('uses the existing Obsidian plugin and editable Markdown fence',()=>{
  for(const method of ['mcp','native'] as const){
   const prompt=integrationPrompt('obsidian',method);
   for(const value of [obsidianGuide,'language recipe-visualizer','recipe and display keys','Do not generate HTML','preserving other Markdown','manual import'])expect(prompt).toContain(value);
   expect(prompt).not.toContain(standaloneTemplate);
  }
  expect(integrationPrompt('obsidian','mcp')).toContain('connected Obsidian MCP');
  expect(integrationPrompt('obsidian','native')).toContain('installed Obsidian AI');
 });
 it('asks for the recipe first and reuses valid JSON in all AI flows',()=>{
  for(const platform of ['notion','obsidian'] as const)for(const method of ['mcp','native'] as const){
   const prompt=integrationPrompt(platform,method);
   expect(prompt).toContain('first ask only which recipe');
   expect(prompt).toContain('reuse it without repeating research or artwork generation');
   expect(prompt).toContain('Never invent assets or publish private recipes');
  }
 });
});

describe('npm integration',()=>{
 it('recommends coding AI while keeping manual setup',()=>{
  expect(DEFAULT_NPM_INTEGRATION_METHOD).toBe('ai');
  expect(npmIntegrationMethods.map(method=>method.id)).toEqual(['ai','manual']);
 });
 it('uses official npm rendering, separate validated data and safe lifecycle',()=>{
  for(const value of [npmGuide,'@kumo-hq/recipe-visualizer','createRecipeController','mountRecipeView','mountRecipeControls','validateRecipe','validateDisplay','Do not recreate','lockfile','Dispose','mobile layout','Never publish private recipes'])expect(npmIntegrationPrompt).toContain(value);
  for(const value of ['validateRecipe(recipeJSON, { requireAllIngredients: true })','validateDisplay(displayJSON)','createRecipeController(recipe, display)','@kumo-hq/recipe-visualizer/style.css','disposeControls()','disposeView()'])expect(npmMountExample).toContain(value);
 });
});
