import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');
test('Theme block targets a section, uses escaped merchant settings and loads on interaction',async()=>{
 const liquid=await read('./extensions/recipe-visualizer/blocks/recipe-visualizer.liquid');
 const schema=JSON.parse(liquid.match(/{% schema %}([\s\S]*?){% endschema %}/)[1]);
 assert.equal(schema.target,'section');
 assert.equal(schema.javascript,'recipe-loader.js');
 assert.ok(schema.settings.some(s=>s.id==='recipe_json'&&s.type==='textarea'));
 assert.match(liquid,/block\.settings\.recipe_json \| escape/);
 assert.match(liquid,/request\.design_mode/);
 const loader=await read('./extensions/recipe-visualizer/assets/recipe-loader.js');
 const shared=await read('../../src/frontend/web-component-html.ts');
 const pin=shared.match(/WEB_COMPONENT_VERSION='([^']+)'/)[1];
 assert.ok(loader.includes('@'+pin+'/recipe-visualizer-element.js'));
 assert.match(loader,/document\.addEventListener\('click'/);
 assert.doesNotMatch(loader,/innerHTML|eval\(/);
});
