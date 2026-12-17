import {afterEach,expect,it,vi} from 'vitest';
import {compute} from '../src/core';
import {responsiveGraph} from '../src/responsive-graph';

class SvgNode {
 readonly attrs=new Map<string,string>();
 readonly children:SvgNode[]=[];
 readonly style={};
 textContent='';
 setAttribute(name:string,value:string){this.attrs.set(name,value);}
 append(...children:SvgNode[]){this.children.push(...children);}
}

afterEach(()=>vi.unstubAllGlobals());

type Step={id:string;label:string;after:string[];uses:string[];duration:number};
function render(actions:Step[],timed:boolean,width:number){
 vi.stubGlobal('document',{createElementNS:()=>new SvgNode()});
 const model=compute({title:'Dependency test',ingredients:[],actions,final:actions.at(-1)!.id,iconMode:'none'});
 const svg=responsiveGraph(model,width,timed) as unknown as SvgNode;
 const boxes=new Map(svg.children[1].children.map(node=>{
  const r=node.children[0].attrs;
  return [node.attrs.get('data-recipe-id'),{x:Number(r.get('x')),y:Number(r.get('y')),w:Number(r.get('width')),h:Number(r.get('height'))}];
 }));
 return {svg,model,boxes};
}

const cookies:Step[]=[{"id":"oven","duration":0,"after":[],"uses":[],"label":"oven"},{"id":"cream","duration":1,"after":[],"uses":[],"label":"cream"},{"id":"yolk","duration":0,"after":["cream"],"uses":[],"label":"yolk"},{"id":"flour","duration":0,"after":["yolk"],"uses":[],"label":"flour"},{"id":"chips","duration":0,"after":["flour"],"uses":[],"label":"chips"},{"id":"scoop","duration":0,"after":["oven","chips"],"uses":[],"label":"scoop"},{"id":"bake","duration":12,"after":["scoop"],"uses":[],"label":"bake"},{"id":"cool","duration":0,"after":["bake"],"uses":[],"label":"cool"}];
it.each([true,false])('renders cookie dependencies top to bottom (timeline=%s)',timed=>{
 const {model,boxes}=render(cookies,timed,330);
 for(const a of model.actions)for(const p of a.after){
  const before=boxes.get(p)!;
  expect(boxes.get(a.id)!.y).toBeGreaterThan(before.y+before.h);
 }
 expect(model.actions.find(a=>a.id==='bake')).toMatchObject({start:1,end:13,duration:12});
 expect(model.actions.find(a=>a.id==='scoop')!.duration).toBe(0);
});

it('keeps a milestone clear of a parallel timed step that spans its timestamp',()=>{
 const actions:Step[]=[
  {id:'long',label:'Long',duration:5,after:[],uses:[]},
  {id:'short',label:'Short',duration:2,after:[],uses:[]},
  {id:'milestone',label:'Milestone',duration:0,after:['short'],uses:[]},
  {id:'next',label:'Next',duration:2,after:['milestone'],uses:[]},
  {id:'finish',label:'Finish',duration:0,after:['long','next'],uses:[]},
 ];
 const {boxes}=render(actions,true,330);
 const long=boxes.get('long')!,milestone=boxes.get('milestone')!;
 expect(milestone.y).toBeGreaterThan(long.y);
 expect(milestone.x).toBeGreaterThan(long.x+long.w);
 expect(boxes.get('next')!.y).toBeGreaterThan(milestone.y+milestone.h);
});
