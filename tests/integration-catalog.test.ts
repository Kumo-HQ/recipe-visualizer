import {describe,expect,it} from 'vitest';
import {integrationCardIcons,integrationCategories,providerBrandIcons,providerCatalog,readProviderCatalog} from '../src/frontend/integration-catalog';

const manifest={
 name:'Example platform',
 category:'developer-sites',
 description:'Use an interactive recipe on a static site.',
 method:'Build-time component',
 availability:'Manual install',
 setup:['Install the pinned renderer.','Add the recipe to a page.'],
 requirements:'No provider account or API key is needed.',
};
const parse=(value:unknown,id='example')=>readProviderCatalog({['integrations/'+id+'/catalog.json']:value});

describe('independent integration manifests',()=>{
 it('discovers and alphabetizes entries with provider-specific instructions',()=>{
  const entries=readProviderCatalog({
   '../integrations/some-notes/catalog.json':{...manifest,name:'Notes app',category:'notes'},
   '../integrations/another/catalog.json':{...manifest,name:'A site'},
  });
  expect(entries.map(item=>[item.id,item.category,item.setup])).toEqual([
   ['another','developer-sites',manifest.setup],['some-notes','notes',manifest.setup],
  ]);
  expect(entries[0].readme).toBe('integrations/another/README.md');
 });
 it('allows nested Markdown instructions within the provider folder',()=>{
  expect(parse({...manifest,readme:'integrations/example/docs/SETUP.md'})[0].readme).toBe('integrations/example/docs/SETUP.md');
 });
 it.each(['https://example.com/README.md','//example.com/README.md','integrations/example/../other/README.md','integrations/example/guide.md?x=1','integrations/other/README.md'])('rejects unsafe guide path %s',readme=>{
  expect(()=>parse({...manifest,readme})).toThrow(/README path/);
 });
 it('rejects invalid categories, unknown keys, icons and missing steps',()=>{
  expect(()=>parse({...manifest,category:'unknown'})).toThrow(/manifest values/);
  expect(()=>parse({...manifest,documentation:'unused'})).toThrow(/manifest fields/);
  expect(()=>parse({...manifest,icon:'../../outside'})).toThrow(/manifest values/);
  expect(()=>parse({...manifest,setup:[]})).toThrow(/manifest values/);
 });
 it('reserves category page fragments and rejects duplicate IDs',()=>{
  expect(()=>parse(manifest,'category-notes')).toThrow(/integration ID/);
  expect(()=>readProviderCatalog({'../example/catalog.json':manifest,'../../example/catalog.json':manifest})).toThrow(/duplicate integration ID/);
 });
 it('puts AI and automation directly below notes and knowledge',()=>{
  expect(integrationCategories.map(c=>c.id)).toEqual(['notes','automation','website-builders','cms-commerce','developer-sites']);
 });
 it('uses provider artwork before a generic icon',()=>{
  expect(integrationCardIcons('astro')).toEqual(['astro']);
  expect(integrationCardIcons('webflow',undefined,['webflow'])).toEqual(['webflow']);
  expect(integrationCardIcons('astro','custom-mark')).toEqual(['custom-mark']);
  expect(integrationCardIcons('unknown')).toEqual(['web']);
 });
 it('checks actual discovered setup guides and referenced icons exist',()=>{
  const guides=Object.keys(import.meta.glob('../integrations/**/*.md',{query:'?raw'}));
  const icons=Object.keys(import.meta.glob('../public/integration-icons/*.svg',{query:'?url'}));
  for(const icon of providerBrandIcons){
   expect(icons).toContain('../public/integration-icons/'+icon+'.svg');
  }
  for(const provider of providerCatalog){
   expect(guides).toContain('../'+provider.readme);
   for(const icon of integrationCardIcons(provider.id,provider.icon))expect(icons).toContain('../public/integration-icons/'+icon+'.svg');
  }
 });
});
