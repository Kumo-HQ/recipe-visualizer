import {resolveTheme} from './schema';
import {markNode} from './interaction';
import {formatQuantity} from './schema';
import type {ComputedRecipe} from './core';
import {responsiveGraph} from './responsive-graph';
import {planLayout} from './layout';
const ns='http://www.w3.org/2000/svg';
type Point={x:number;y:number};
type Rect={x:number;y:number;w:number;h:number};
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
export function renderGraph(model:ComputedRecipe, timed:boolean){
 if(timed||model.actions.some(a=>a.rest))return responsiveGraph(model,720,timed);
 const plan=planLayout(model);const ids=plan.ingredientOrder,top=100;const {width,lane}=plan;
 const actions=model.actions;
 const times=[...new Set([0,...actions.flatMap(a=>[a.start,a.end])])].sort((a,b)=>a-b);
 const positions=new Map<number,number>([[times[0],top]]);
 for(let i=1;i<times.length;i++)positions.set(times[i],positions.get(times[i-1])!+Math.max(68,(times[i]-times[i-1])*7));
 const y=(t:number)=>positions.get(t)!;
 const bottom=timed?y(times.at(-1)!)+100:top+(Math.max(...plan.nodes.map(n=>n.level))-1)*78+72;
 const svg=el('svg',{viewBox:'0 0 '+width+' '+bottom,width,height:bottom,role:'img','aria-label':model.recipe.title+' timeline'});
 svg.style.display='block';svg.style.marginInline='auto';
 const theme=resolveTheme(model.recipe);
 const line=(points:Point[],color=theme.palette[0],dash='')=>{const node=el('polyline',{points:points.map(p=>p.x+','+p.y).join(' '),fill:'none',stroke:color,'stroke-width':1.6,'stroke-linejoin':'round','stroke-dasharray':dash});svg.append(node);return node;};
 let parent:SVGElement=svg;
 const label=(x:number,y:number,value:string,size=14,anchor='middle',maxWidth?:number)=>{const t=el('text',{x,y,'font-size':size,'text-anchor':anchor,fill:theme.text});t.textContent=value;parent.append(t);if(maxWidth){const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d');if(ctx){ctx.font=size+'px sans-serif';if(ctx.measureText(value).width>maxWidth){let short=value;while(short.length>1&&ctx.measureText(short+'…').width>maxWidth)short=short.slice(0,-1);t.textContent=short+'…';const title=el('title',{});title.textContent=value;t.append(title);}}}};
 const boxes=new Map<string,Rect>();
 const final=model.recipe.final;
 for(const a of actions){
 const n=plan.nodes.find(n=>n.id===a.id)!;const w=n.width;
 const h=timed&&a.duration?Math.max(48,y(a.end)-y(a.start)-16):48;
 boxes.set(a.id,{x:n.center-w/2,y:timed?y(a.start)+(a.id===final?12:4):top+(n.level-1)*78,w,h});
 }
 if(timed)for(const t of times){line([{x:52,y:y(t)},{x:width-8,y:y(t)}],'var(--rv-time-grid, #cbd5e1)','4 4');label(45,y(t)+4,t+'m',12,'end');svg.lastElementChild!.setAttribute('data-recipe-time-label','');svg.lastElementChild!.setAttribute('fill','var(--rv-time-text, #172554)');}
 if(timed)line([{x:52,y:top},{x:52,y:y(times.at(-1)!)}],'var(--rv-time-axis, #94a3b8)');
 // Keep direct ingredient paths in their original lanes until the target time.
 // Route dependencies through the gap immediately before the target.
 for(const a of actions){const b=boxes.get(a.id)!;const cx=b.x+b.w/2;
 const inputs=[...a.after.map(id=>{const p=boxes.get(id)!;return {x:p.x+p.w/2,y:p.y+p.h,ingredients:actions.find(a=>a.id===id)!.ingredients};}),...a.direct.map(id=>({x:lane(id),y:64,ingredients:[id]}))];
 const join=b.y-8;
 for(const p of inputs){const edge=line([p,{x:p.x,y:join},{x:cx,y:join},{x:cx,y:b.y}]);edge.setAttribute('data-recipe-edge',a.id);edge.setAttribute('data-recipe-ingredients',JSON.stringify(p.ingredients));}
 }
 for(const id of ids){const x=lane(id),name=model.recipe.ingredients.find(i=>i.id===id)?.label??id;const group=el('g',{});svg.append(group);parent=group;markNode(group,'ingredient',id,[id],name);group.append(el('rect',{x:x-(plan.pitch-16)/2,y:16,width:plan.pitch-16,height:48,rx:7,fill:theme.ingredient,stroke:theme.border}));const quantity=formatQuantity(model.scaledIngredients.find(i=>i.id===id)?.quantity);label(x,quantity?35:45,name,13,'middle',plan.pitch-26);if(quantity)label(x,53,quantity,11,'middle',plan.pitch-26);}
 for(const a of actions){const b=boxes.get(a.id)!;const cx=b.x+b.w/2;const group=el('g',{});svg.append(group);parent=group;markNode(group,'action',a.id,a.ingredients,a.label);group.append(el('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:7,fill:a.id===final?theme.final:theme.action,stroke:theme.palette[actions.indexOf(a)%theme.palette.length]}));label(cx,b.y+b.h/2-4,a.label,13,'middle',b.w-12);label(cx,b.y+b.h/2+13,a.start===a.end?a.start+' min':a.start+'–'+a.end+' min',11);if(a.note){const title=el('title',{});title.textContent=a.note;group.append(title);}}
 return svg;
}
export function timelineGraph(model:ComputedRecipe){return renderGraph(model,true);}

