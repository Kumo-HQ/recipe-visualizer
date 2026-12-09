import type {ComputedRecipe} from './core';
const ns='http://www.w3.org/2000/svg';
type Point={x:number;y:number};
type Rect={x:number;y:number;w:number;h:number};
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
export function timelineGraph(model:ComputedRecipe){
 const ids=model.ingredientOrder, pitch=112, left=80, top=110;
 const width=left+Math.max(1,ids.length)*pitch+24;
 const actions=model.actions;
 const times=[...new Set([0,...actions.flatMap(a=>[a.start,a.end])])].sort((a,b)=>a-b);
 const positions=new Map<number,number>([[times[0],top]]);
 for(let i=1;i<times.length;i++)positions.set(times[i],positions.get(times[i-1])!+Math.max(68,(times[i]-times[i-1])*7));
 const y=(t:number)=>positions.get(t)!;
 const bottom=y(times.at(-1)!)+100;
 const svg=el('svg',{viewBox:'0 0 '+width+' '+bottom,width,height:bottom,role:'img','aria-label':model.recipe.title+' timeline'});
 svg.style.display='block';svg.style.marginInline='auto';
 const line=(points:Point[],color='#0d9488',dash='')=>svg.append(el('polyline',{points:points.map(p=>p.x+','+p.y).join(' '),fill:'none',stroke:color,'stroke-width':1.6,'stroke-linejoin':'round','stroke-dasharray':dash}));
 const label=(x:number,y:number,value:string,size=14,anchor='middle')=>{const t=el('text',{x,y,'font-size':size,'text-anchor':anchor,fill:'#172554'});t.textContent=value;svg.append(t);};
 const lane=(id:string)=>left+(ids.indexOf(id)+.5)*pitch;
 const boxes=new Map<string,Rect>();
 const final=model.recipe.final;
 for(const a of actions){
 const xs=a.ingredients.map(lane);const center=xs.length?(Math.min(...xs)+Math.max(...xs))/2:(left+width)/2;
 const w=Math.max(88,a.label.length*15+22);
 const h=a.duration?Math.max(30,y(a.end)-y(a.start)-16):34;
 boxes.set(a.id,{x:center-w/2,y:y(a.start)+(a.id===final?12:4),w,h});
 }
 for(const t of times){line([{x:52,y:y(t)},{x:width-8,y:y(t)}],'#cbd5e1','4 4');label(45,y(t)+4,t+'m',12,'end');}
 line([{x:52,y:top},{x:52,y:y(times.at(-1)!)}],'#94a3b8');
 // Keep direct ingredient paths in their original lanes until the target time.
 // Route dependencies through the gap immediately before the target.
 for(const a of actions){const b=boxes.get(a.id)!;const cx=b.x+b.w/2;
 const inputs=[...a.after.map(id=>{const p=boxes.get(id)!;return {x:p.x+p.w/2,y:p.y+p.h};}),...a.direct.map(id=>({x:lane(id),y:64}))];
 const join=b.y-8;
 for(const p of inputs)line([p,{x:p.x,y:join},{x:cx,y:join},{x:cx,y:b.y}]);
 }
 for(const id of ids){const x=lane(id),name=model.recipe.ingredients.find(i=>i.id===id)?.label??id;svg.append(el('rect',{x:x-48,y:16,width:96,height:48,rx:7,fill:'#e2e8f0',stroke:'#94a3b8'}));label(x,45,name,13);}
 for(const a of actions){const b=boxes.get(a.id)!;const cx=b.x+b.w/2;svg.append(el('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:7,fill:a.id===final?'#fde68a':'#ccfbf1',stroke:'#0d9488'}));label(cx,b.y+b.h/2+(a.duration? -2:5),a.label);if(a.duration)label(cx,b.y+b.h/2+15,a.duration+' min',11);if(a.note){const title=el('title',{});title.textContent=a.note;svg.append(title);}}
 return svg;
}
