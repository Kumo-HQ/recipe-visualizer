import {describe,expect,it} from 'vitest';
import {compute} from '../src/core';
import type {Recipe} from '../src/core';
import {tableTimeline} from '../src/table';

const recipe:Recipe={
 title:'Baked batter',
 ingredients:[{id:'flour',label:'Flour'}],
 actions:[
  {id:'prepare-pan',label:'Prepare pan',duration:0,uses:[],after:[]},
  {id:'mix',label:'Mix',duration:0,uses:['flour'],after:[]},
  {id:'fill',label:'Fill pan',duration:0,uses:[],after:['mix','prepare-pan']},
  {id:'bake',label:'Bake',duration:15,uses:[],after:['fill']},
  {id:'cool',label:'Cool',duration:0,uses:[],after:['bake']},
 ],
 final:'cool',
};
const coordinates=(model:ReturnType<typeof tableTimeline>)=>model.columns.map(
 ({start,end,steps})=>[start,end,steps.map(step=>step.id)],
);

describe('table timeline',()=>{
 it('keeps ingredient-free steps, tied dependencies, and final zero-duration steps visible',()=>{
  const computed=compute(recipe);
  const model=tableTimeline(computed);
  expect(coordinates(model)).toEqual([[0,15,['mix','prepare-pan','fill']],[15,15,['cool']]]);
  expect(computed.actions.find(action=>action.id==='fill')?.duration).toBe(0);
  expect(model.actions.find(action=>action.id==='bake')).toMatchObject({start:0,end:15});
 });
 it('keeps all untimed steps in dependency order when the total duration is zero',()=>{
  const model=tableTimeline(compute({...recipe,actions:recipe.actions.map(a=>({...a,duration:0}))}));
  expect(coordinates(model)).toEqual([[0,0,['mix','prepare-pan','fill','bake','cool']]]);
 });
 it('does not mistake a zero-duration overnight rest for an ordinary milestone',()=>{
  const model=tableTimeline(compute({...recipe,actions:recipe.actions.map(a=>a.id==='fill'
   ? {...a,rest:{kind:'overnight',label:'Refrigerate overnight'}} : a)}));
  expect(model.hasBreaks).toBe(true);
  expect(coordinates(model)).toEqual([[0,10,['mix','prepare-pan']],[10,25,[]],[25,25,['cool']]]);
 });
});

// Small DOM double: inspect the rendered table cells rather than only timeline metadata.
import {afterEach,vi} from 'vitest';
import {table} from '../src/table';
class TableNode {
 readonly attrs=new Map<string,string>();
 readonly children:TableNode[]=[];
 readonly style={setProperty:()=>{}};
 readonly dataset:Record<string,string>={};
 textContent='';className='';rowSpan=1;colSpan=1;
 constructor(readonly tagName:string){}
 append(...children:TableNode[]){this.children.push(...children);}
 setAttribute(k:string,v:string){this.attrs.set(k,v);}
 createTHead(){const n=new TableNode('thead');this.append(n);return n;}
 createTBody(){const n=new TableNode('tbody');this.append(n);return n;}
 insertRow(){const n=new TableNode('tr');this.append(n);return n;}
 insertCell(){const n=new TableNode('td');this.append(n);return n;}
}
afterEach(()=>vi.unstubAllGlobals());
it('connects ingredients first introduced in a zero-minute step to active table cells',()=>{
 vi.stubGlobal('document',{createElement:(tag:string)=>new TableNode(tag)});
 const input:Recipe={title:'Soup',iconMode:'none',ingredients:[{id:'water',label:'Water'},{id:'salt',label:'Salt'},{id:'pepper',label:'Pepper'}],actions:[
  {id:'boil',label:'Simmer',duration:10,after:[],uses:['water']},
  {id:'season',label:'Season',duration:0,after:['boil'],uses:['salt','pepper']},
  {id:'serve',label:'Serve',duration:0,after:['season'],uses:[]},
 ],final:'serve'};
 const rendered=table(compute(input)) as unknown as TableNode;
 const rows=rendered.children.find(n=>n.tagName==='tbody')!.children;
 expect(rows).toHaveLength(input.ingredients.length);
 expect(rows.some(r=>r.children.some(n=>n.tagName==='th'))).toBe(false);
 const activeCells=rows.flatMap(r=>r.children).filter(n=>n.tagName==='td'&&n.className==='active');
 const seasoning=activeCells.filter(n=>n.attrs.get('data-recipe-id')==='season');
 const ingredients=new Set(seasoning.flatMap(n=>JSON.parse(n.attrs.get('data-recipe-ingredients')??'[]') as string[]));
 expect(ingredients.has('salt')).toBe(true);
 expect(ingredients.has('pepper')).toBe(true);
 expect(activeCells.some(n=>n.attrs.get('data-recipe-id')==='serve')).toBe(true);
 const header=rendered.children.find(n=>n.tagName==='thead')!.children[0];
 expect(header.children.map(n=>n.textContent)).toEqual(['Ingredient','0–10 min','10 min','10 min']);
});

it('retains every direct ingredient association in an all-zero chain without artificial time',()=>{
 vi.stubGlobal('document',{createElement:(tag:string)=>new TableNode(tag)});
 const input:Recipe={title:'Assemble',iconMode:'none',ingredients:[
  {id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}
 ],actions:[
  {id:'first',label:'First',duration:0,after:[],uses:['a']},
  {id:'second',label:'Second',duration:0,after:['first'],uses:['b']},
  {id:'third',label:'Third',duration:0,after:['second'],uses:['c']},
 ],final:'third'};
 const model=compute(input);
 const rendered=table(model) as unknown as TableNode;
 const rows=rendered.children.find(n=>n.tagName==='tbody')!.children;
 const cells=rows.flatMap(r=>r.children).filter(n=>n.tagName==='td'&&n.className==='active');
 for(const a of input.actions)for(const id of a.uses)
  expect(cells.some(n=>n.attrs.get('data-recipe-id')===a.id&&JSON.parse(n.attrs.get('data-recipe-ingredients')??'[]').includes(id))).toBe(true);
 expect(model.actions.every(a=>a.start===0&&a.end===0)).toBe(true);
});

it('shows only genuinely ingredient-free milestones in the optional other-steps lane',()=>{
 vi.stubGlobal('document',{createElement:(tag:string)=>new TableNode(tag)});
 const rendered=table(compute({...recipe,iconMode:'none'})) as unknown as TableNode;
 const rows=rendered.children.find(n=>n.tagName==='tbody')!.children;
 expect(rows).toHaveLength(2);
 const extra=rows[1];
 expect(extra.children[0].textContent).toBe('Other steps');
 const free=extra.children.flatMap(c=>c.children).filter(n=>n.attrs.get('data-recipe-kind')==='action');
 expect(free.map(n=>n.attrs.get('data-recipe-id'))).toEqual(['prepare-pan']);
 const active=rows[0].children.filter(n=>n.className==='active');
 expect(active.map(n=>n.attrs.get('data-recipe-id'))).toEqual(['mix','fill','bake','cool']);
});
