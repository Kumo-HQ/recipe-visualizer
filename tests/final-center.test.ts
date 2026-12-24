import {afterEach,expect,it,vi} from 'vitest';
import {compute} from '../src/core';
import {responsiveGraph} from '../src/responsive-graph';
import {timelineGraph} from '../src/timeline-graph';

class SvgNode {
 readonly attrs=new Map<string,string>();
 readonly children:SvgNode[]=[];
 readonly style={};
 textContent='';
 setAttribute(name:string,value:string){this.attrs.set(name,value);}
 append(...nodes:SvgNode[]){this.children.push(...nodes);}
}
afterEach(()=>vi.unstubAllGlobals());
type Action={id:string;label:string;after:string[];uses:string[];duration:number};
const a=(id:string,duration:number,after:string[]=[],uses:string[]=[]):Action=>({id,label:id,duration,after,uses});
const cases=[
 {name:'two-lane positive final',actions:[a('finish',2,['slow','fast'],['i1']),a('slow',10,[],['i2']),a('fast',3,[],['i0'])]},
 {name:'three-lane zero final with crossing milestone',actions:[a('slow',12,[],['i1']),a('middle',8,[],['i2']),a('short',5,[],['i0']),a('mark',0,['short']),a('nextMark',0,['mark']),a('extra',2,['nextMark']),a('finish',0,['slow','middle','extra'])]},
 {name:'even-lane final plus simultaneous zero milestones',actions:[a('slow',10),a('fast',3),a('zero1',0,['slow']),a('zero2',0,['slow']),a('finish',0,['zero1','zero2','fast'])]},
];
it.each(cases)('$name centers final without overlap at desktop and mobile widths',({actions})=>{
 vi.stubGlobal('document',{createElementNS:()=>new SvgNode()});
 const ingredients=Array.from(new Set(actions.flatMap(x=>x.uses))).map(id=>({id,label:id}));
 const model=compute({title:'Final test',ingredients,actions,final:'finish',iconMode:'none'});
 for(const width of [390,1600])for(const timed of [true]){
  const svg=responsiveGraph(model,width,timed) as unknown as SvgNode;
  const all=svg.children[1].children.map(n=>{const r=n.children[0].attrs;return{id:n.attrs.get('data-recipe-id')!,kind:n.attrs.get('data-recipe-kind')!,x:Number(r.get('x')),y:Number(r.get('y')),w:Number(r.get('width')),h:Number(r.get('height'))}});
  const boxes=all.filter(n=>n.kind==='action'),end=boxes.find(b=>b.id==='finish')!,svgWidth=Number(svg.attrs.get('width'));
  expect(end.x+end.w/2).toBeCloseTo(44+(svgWidth-52)/2,6);
  for(const b of boxes)if(b!==end)expect(b.y+b.h).toBeLessThan(end.y);
  for(const [i,b] of boxes.entries())for(const c of boxes.slice(i+1)){
   const overlap=Math.min(b.x+b.w,c.x+c.w)>Math.max(b.x,c.x)&&Math.min(b.y+b.h,c.y+c.h)>Math.max(b.y,c.y);
   expect(overlap,b.id+' overlaps '+c.id).toBe(false);
  }
  const edges=svg.children[0].children.filter(n=>n.attrs.has('data-recipe-edge'));
  expect(edges.filter(n=>n.attrs.has('data-recipe-from')).map(n=>[n.attrs.get('data-recipe-from'),n.attrs.get('data-recipe-edge')]).sort()).toEqual(actions.flatMap(x=>x.after.map(id=>[id,x.id])).sort());
  for(const x of actions)for(const id of x.uses)expect(edges.some(e=>!e.attrs.has('data-recipe-from')&&e.attrs.get('data-recipe-edge')===x.id&&JSON.parse(e.attrs.get('data-recipe-ingredients')!).includes(id))).toBe(true);
 }
});
it('rejects multiple disconnected terminal actions instead of guessing a final',()=>{
 expect(()=>compute({title:'Disconnected',ingredients:[],final:'finish',actions:[a('finish',1),a('other',1)]})).toThrow(/disconnected from final/i);
});

it('exports the same native timeline through the static API with labeled ticks',()=>{
 vi.stubGlobal('document',{createElementNS:()=>new SvgNode()});
 const model=compute({title:'Static timeline',ingredients:[],final:'finish',actions:[a('start',2),a('finish',0,['start'])],iconMode:'none'});
 const svg=timelineGraph(model) as unknown as SvgNode;
 const end=svg.children[1].children.find(n=>n.attrs.get('data-recipe-id')==='finish')!.children[0].attrs;
 expect(Number(end.get('x'))+Number(end.get('width'))/2).toBeCloseTo(44+(Number(svg.attrs.get('width'))-52)/2,6);
 expect(svg.children[0].children.filter(n=>n.attrs.has('data-recipe-time-label')).map(n=>n.textContent)).toEqual(['0m','2m']);
});
