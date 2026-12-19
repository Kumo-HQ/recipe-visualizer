import {describe,it,expect} from 'vitest';
import {parseDocuments,runtimeDocuments} from './document';
const recipe={title:'Noodles',ingredients:[{id:'noodle',label:'Noodles',image:{source:'url',value:'https://example.com/img.png'}}],actions:[{id:'cook',label:'Cook',uses:['noodle'],after:[],duration:3,techniques:['boil'],image:{source:'catalog'}}],final:'cook'};
describe('WordPress recipe data and consent',()=>{
 it('accepts combined and separate JSON',()=>{
 const both=parseDocuments(JSON.stringify({recipe,display:{view:'table'}}));
 const separate=parseDocuments(JSON.stringify(recipe),'{"view":"table"}');
 expect(both).toEqual(separate);expect(both.display.view).toBe('table');
 });
 it('rejects invalid JSON and invalid display',()=>{
 expect(()=>parseDocuments('invalid')).toThrow();
 expect(()=>parseDocuments(JSON.stringify(recipe),'{"view":"bogus"}')).toThrow();
 });
 it('keeps saved data unchanged and removes network-triggering artwork/technique fields without opt-in',()=>{
 const doc=parseDocuments(JSON.stringify(recipe),'{"artworkStyle":"cute-cel","controls":{"artworkStyleSwitcher":true}}');
 const before=JSON.stringify(doc);
 const offline=runtimeDocuments(doc.recipe,doc.display,false);
 expect(JSON.stringify(doc)).toBe(before);
 expect(offline.recipe.ingredients[0].image?.source).toBe('emoji');
 expect(offline.recipe.actions[0].techniques).toEqual([]);
 expect(offline.recipe.actions[0].image?.source).toBe('emoji');
 expect(offline.display.controls?.artworkStyleSwitcher).toBe(false);
 expect(runtimeDocuments(doc.recipe,doc.display,true)).toEqual(doc);
 });
});
