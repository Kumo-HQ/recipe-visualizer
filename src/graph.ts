import ELK from 'elkjs/lib/elk.bundled.js';
import type {ComputedRecipe} from './core';
const elk=new ELK();
const ns='http://www.w3.org/2000/svg';
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
export async function graph(model:ComputedRecipe){
 const ingredients=model.ingredientOrder.map(id=>({id:'i:'+id,label:model.recipe.ingredients.find(i=>i.id===id)?.label??id,kind:'ingredient'}));
 const actions=model.actions.map(a=>({id:'a:'+a.id,label:a.label,kind:a.id===model.recipe.final?'final':'action'}));
 const nodes=[...ingredients,...actions];
 const edges=model.actions.flatMap(a=>[...a.after.map(p=>'a:'+p),...a.direct.map(i=>'i:'+i)].map((source,j)=>({id:a.id+':'+j,sources:[source],targets:['a:'+a.id]})));
 const result=await elk.layout({id:'root',layoutOptions:{'elk.algorithm':'layered','elk.direction':'DOWN','elk.edgeRouting':'ORTHOGONAL','elk.layered.nodePlacement.strategy':'BRANDES_KOEPF','elk.layered.nodePlacement.bk.fixedAlignment':'BALANCED','elk.spacing.nodeNode':'28','elk.spacing.edgeNode':'18','elk.layered.spacing.nodeNodeBetweenLayers':'48'},children:nodes.map(n=>({id:n.id,width:Math.max(72,n.label.length*16+24),height:42,layoutOptions:n.kind==='ingredient'?{'elk.layered.layering.layerConstraint':'FIRST'}:n.kind==='final'?{'elk.layered.layering.layerConstraint':'LAST'}:undefined})),edges});
 const svg=el('svg',{viewBox:'0 0 '+result.width+' '+result.height,width:result.width??600,height:result.height??400,class:'recipe-graph',role:'img','aria-label':model.recipe.title});
 for(const edge of result.edges??[])for(const s of edge.sections??[]){const points=[s.startPoint,...(s.bendPoints??[]),s.endPoint];svg.append(el('polyline',{points:points.map(p=>p.x+','+p.y).join(' '),fill:'none',stroke:'#64748b','stroke-width':1.6}));}
 for(const n of result.children??[]){const meta=nodes.find(x=>x.id===n.id)!;const x=n.x??0,y=n.y??0,w=n.width??72,h=n.height??42;svg.append(el('rect',{x,y,width:w,height:h,rx:7,fill:meta.kind==='ingredient'?'#e2e8f0':meta.kind==='final'?'#fde68a':'#ccfbf1',stroke:'#64748b'}));const text=el('text',{x:x+w/2,y:y+h/2+5,'text-anchor':'middle',fill:'#172554','font-size':14});text.textContent=meta.label;svg.append(text);}
 svg.style.display='block'; svg.style.marginInline='auto';
 return svg;
}
