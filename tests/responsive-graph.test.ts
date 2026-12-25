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

it.each([true,false])('shows a labeled overnight break without skipping the parallel step (timeline=%s)',timed=>{
 const actions:(Step&{rest?:{kind:'overnight';label?:string;minMinutes?:number}})[]=[
  {id:'mix',label:'Mix dough',duration:5,after:[],uses:[]},
  {id:'rest',label:'Chill',duration:0,rest:{kind:'overnight',label:'Refrigerate dough',minMinutes:480},after:['mix'],uses:[]},
  {id:'line',label:'Line tray',duration:2,after:[],uses:[]},
  {id:'bake',label:'Bake',duration:12,after:['rest','line'],uses:[]},
 ];
 const {svg,boxes}=render(actions,timed,330);
 const rest=svg.children[1].children.find(node=>node.attrs.get('data-recipe-rest')==='overnight')!;
 expect(rest.children.map(node=>node.textContent)).toContain('Overnight · ≥ 8 h');
 const mix=boxes.get('mix')!,chill=boxes.get('rest')!,line=boxes.get('line')!,bake=boxes.get('bake')!;
 expect(chill.y).toBeGreaterThan(mix.y+mix.h);
 expect(line.x).not.toBe(chill.x);
 expect(bake.y).toBeGreaterThan(Math.max(chill.y+chill.h,line.y+line.h));
 expect(Number(svg.attrs.get('height'))).toBeLessThan(1000);
});

it.each([true,false])('routes multi-row ingredient wires around parallel action cards (timeline=%s)',timed=>{
 vi.stubGlobal('document',{createElementNS:()=>new SvgNode()});
 // Generic stress fixture: multiple input rows, parallel preparation, grouped
 // ingredients, zero-duration milestones and one final dependency join.
 const input=Array.from({length:16},(_,i)=>({id:'i'+i,label:'Ingredient '+i,quantity:'as needed'}));
 const action=(id:string,duration:number,after:string[],uses:number[])=>({id,label:id,duration,after,uses:uses.map(i=>'i'+i)});
 const actions=[
  action('a',20,[],[0]),action('b',4,[],[1]),action('c',4,[],[2]),
  action('d',3,[],[3,4]),action('e',3,[],[5,6,7]),action('f',3,[],[8,9]),
  action('g',3,['b','e'],[10]),action('h',10,['g'],[11,12]),action('i',0,['h'],[]),
  action('j',2,['i','f'],[]),action('k',3,['j','a','c','b'],[]),action('l',2,['k','d'],[]),
  action('m',0,['l'],[13,14]),action('n',3,[],[15]),action('finish',0,['m','n'],[])
 ];
 const model=compute({title:'Parallel inputs',ingredients:input,actions,final:'finish',iconMode:'none'});
 for(const width of [320,390,1200]){
  const svg=responsiveGraph(model,width,timed) as unknown as SvgNode;
  const boxes=svg.children[1].children.map(n=>{const r=n.children[0].attrs;return {id:n.attrs.get('data-recipe-id'),kind:n.attrs.get('data-recipe-kind'),x:Number(r.get('x')),y:Number(r.get('y')),w:Number(r.get('width')),h:Number(r.get('height'))};});
  const ingredientPaths=svg.children[0].children.filter(n=>n.attrs.has('data-recipe-edge')&&!n.attrs.has('data-recipe-from'));
  if(timed)for(const path of ingredientPaths){expect(path.attrs.get('stroke-opacity')).toBe('1');expect(path.attrs.get('stroke-width')).toBe('1.5');}
  const edges=ingredientPaths.map(e=>({
   to:e.attrs.get('data-recipe-edge'),ids:JSON.parse(e.attrs.get('data-recipe-ingredients')!) as string[],
   points:e.attrs.get('points')!.split(' ').map(p=>p.split(',').map(Number))
  }));
  for(const i of input){const step=actions.find(a=>a.uses.includes(i.id))!;const r=boxes.find(b=>b.id===i.id)!;
   expect(edges.some(e=>e.to===step.id&&e.ids.includes(i.id)&&e.points[0][0]===r.x+r.w/2&&e.points[0][1]===r.y+r.h)).toBe(true);
  }
  const overlap=(a:number,b:number,c:number,d:number)=>Math.min(Math.max(a,b),d)-Math.max(Math.min(a,b),c);
  for(const edge of edges)for(let i=1;i<edge.points.length;i++){
   const [x,y]=edge.points[i-1],[xx,yy]=edge.points[i];
   for(const r of boxes.filter(n=>n.id!==edge.to&&!(n.kind==='ingredient'&&edge.ids.includes(n.id!)))){
    const hidden=x===xx&&x>r.x&&x<r.x+r.w&&overlap(y,yy,r.y,r.y+r.h)>0||y===yy&&y>r.y&&y<r.y+r.h&&overlap(x,xx,r.x,r.x+r.w)>0;
    expect(hidden,'ingredient wire '+edge.ids.join(',')+' crosses '+r.id+' at '+width+'px').toBe(false);
   }
  }
 }
});
