import {describe,expect,it} from 'vitest';
import {standaloneHtml} from '../src/frontend/standalone-html';
import {example} from '../src/example';
describe('standalone HTML export',()=>{
 it('embeds both source documents without allowing recipe strings to close a script element',()=>{
  const recipe={...example,title:'<script>alert(1)</script> & noodles'};
  const display={view:'gantt' as const,controls:{title:false}};
  const html=standaloneHtml(recipe,display,'var RecipeVisualizer={};','body{margin:0}');
  for(const [id,value] of [['recipe-data',recipe],['display-data',display]] as const){
   const data=html.match(new RegExp('<script id="'+id+'" type="application/json">([^]*?)</script>'))![1];
   expect(data).not.toContain('<script>');
   expect(JSON.parse(data)).toEqual(value);
  }
  expect(html).toContain('lib.mountRecipeView');
  expect(html).toContain('lib.mountRecipeControls');
 });
 it('rejects missing or markup-terminating renderer assets',()=>{
  expect(()=>standaloneHtml(example,{},'','body{}')).toThrow();
  expect(()=>standaloneHtml(example,{},'var a="</script>"','body{}')).toThrow();
  expect(()=>standaloneHtml(example,{},'var a=1','</style>')).toThrow();
 });
});
