import type {ComputedRecipe} from './core';
import {resolveIngredient} from './ingredient-catalog';
import {formatQuantity} from './schema';
import {markNode,bindInteraction} from './interaction';
import type {Interaction,InteractionOptions} from './interaction';
const ns='http://www.w3.org/2000/svg';
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
type Rect={x:number;y:number;w:number;h:number};
export function responsiveGraph(model:ComputedRecipe,availableWidth:number,timed=false){
 const width=Math.max(timed?Math.max(680,model.actions.length*115):260,Math.floor(availableWidth)),left=timed?44:8,gap=12,usable=width-left-8;
 const cols=Math.max(1,Math.floor((usable+gap)/150)),cw=(usable-gap*(cols-1))/cols;
 const svg=el('svg',{width,height:1,role:'img','aria-label':model.recipe.title});svg.style.display='block';svg.style.width='100%';svg.style.height='auto';if(timed){svg.style.minWidth=width+'px';svg.style.maxWidth='none';}
 const edges=el('g',{}),nodes=el('g',{});svg.append(edges,nodes);
 const boxes=new Map<string,Rect>(),inputs=new Map<string,Rect>();const depth=new Map<string,number>();
 const actions=model.actions;
 for(const a of actions)depth.set(a.id,1+Math.max(0,...a.after.map(id=>depth.get(id)??0)));
 const keys=[...new Set(actions.map(a=>timed?a.start:depth.get(a.id)!))].sort((a,b)=>a-b);
 function text(parent:SVGElement,x:number,y:number,value:string,w:number,size=13){const t=el('text',{x,y,'font-size':size,'text-anchor':'middle',fill:'#172554'});const limit=Math.max(4,Math.floor(w/(size*.58)));t.textContent=value.length>limit?value.slice(0,limit-1)+'…':value;const title=el('title',{});title.textContent=value;t.append(title);parent.append(t);}
 function box(r:Rect,label:string,kind:'ingredient'|'action',id:string,ingredients:string[],sub:string,final=false){const g=el('g',{});markNode(g,kind,id,ingredients,label);g.append(el('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:7,fill:kind==='ingredient'?'#e2e8f0':final?'#fde68a':'#ccfbf1',stroke:'#0d9488'}));const ingredient=kind==='ingredient'?model.scaledIngredients.find(v=>v.id===id):undefined;const resolved=ingredient?resolveIngredient(ingredient,model.recipe):undefined;
 if(resolved?.image){const img=el('image',{x:r.x+r.w/2-22,y:r.y+3,width:44,height:44,href:resolved.image});g.append(img);}
 else if(resolved?.emoji)text(g,r.x+r.w/2,r.y+35,resolved.emoji,r.w-12,24);
 const offset=resolved?.image||resolved?.emoji?48:0;text(g,r.x+r.w/2,r.y+offset+(sub?16:24),resolved?.label??label,r.w-12);if(sub)text(g,r.x+r.w/2,r.y+offset+31,sub,r.w-12,11);nodes.append(g);}
 function edge(from:Rect,to:Rect,id:string,ingredients:string[]){const x=from.x+from.w/2,y=from.y+from.h,tx=to.x+to.w/2,ty=to.y,mid=ty-7;const p=el('polyline',{points:[x+','+y,x+','+mid,tx+','+mid,tx+','+ty].join(' '),fill:'none',stroke:'#0d9488','stroke-width':1.5});p.setAttribute('data-recipe-edge',id);p.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));edges.append(p);}
 if(timed){
 const ids=model.scaledIngredients.map(i=>i.id),pitch=112,ncols=Math.max(1,Math.floor((width-16)/pitch));let top=12;
 for(let k=0;k<ids.length;k+=ncols){const row=ids.slice(k,k+ncols);let h=42;row.forEach((id,j)=>{const i=model.scaledIngredients.find(v=>v.id===id)!;const d=resolveIngredient(i,model.recipe);const r={x:(width-row.length*pitch)/2+j*pitch+4,y:top,w:pitch-8,h:d.image||d.emoji?88:42};h=Math.max(h,r.h);box(r,i.label,'ingredient',id,[id],formatQuantity(i.quantity));});top+=h+8;}
 const times=[...new Set(actions.flatMap(a=>[a.start,a.end]))].sort((a,b)=>a-b);const step=Math.max(130,(width-80)/Math.max(1,times.length));const axisWidth=Math.max(width,80+step*times.length);svg.style.minWidth=axisWidth+'px';svg.setAttribute('width',String(axisWidth));
 const x=(t:number)=>40+times.indexOf(t)*step;const lanes:number[]=[];const sorted=[...actions].sort((a,b)=>a.start-b.start||a.end-b.end);const axisY=top+20;
 for(const t of times){text(edges,x(t),axisY,t+' min',100,11);edges.lastElementChild?.setAttribute('fill','var(--rv-time-text,#64748b)');}
 for(const a of sorted){let lane=lanes.findIndex(end=>end<=x(a.start));if(lane<0)lane=lanes.length;const w=Math.max(116,x(a.end)-x(a.start)-12);lanes[lane]=x(a.start)+w+8;const r={x:x(a.start),y:axisY+18+lane*68,w,h:48};boxes.set(a.id,r);box(r,a.label,'action',a.id,a.ingredients,a.start+'–'+a.end+' min',a.id===model.recipe.final);}
 for(const a of actions){const b=boxes.get(a.id)!;for(const id of a.after){const p=boxes.get(id)!;const e=el('polyline',{points:[(p.x+p.w)+','+(p.y+24),(b.x-6)+','+(p.y+24),(b.x-6)+','+(b.y+24),b.x+','+(b.y+24)].join(' '),fill:'none',stroke:'#0d9488','stroke-width':1.5});e.setAttribute('data-recipe-edge',a.id);e.setAttribute('data-recipe-ingredients',JSON.stringify(actions.find(v=>v.id===id)!.ingredients));edges.append(e);}}
 const height=axisY+28+lanes.length*68;svg.setAttribute('height',String(height));svg.setAttribute('viewBox','0 0 '+axisWidth+' '+height);return svg;
 }
 let y=12;
 for(const key of keys){
 const row=actions.filter(a=>(timed?a.start:depth.get(a.id))===key);
 if(timed){const t=el('text',{x:38,y:y+12,'text-anchor':'end','font-size':11,fill:'var(--rv-time-text, #64748b)'});t.textContent=key+'m';edges.append(t,el('line',{x1:left,y1:y,x2:width-8,y2:y,stroke:'var(--rv-time-grid, #cbd5e1)','stroke-dasharray':'4 4'}));}
 for(let offset=0;offset<row.length;offset+=cols){
 const batch=row.slice(offset,offset+cols);let maxHeight=0;
 batch.forEach((a,i)=>{const x=left+(usable-(batch.length*cw+(batch.length-1)*gap))/2+i*(cw+gap);const direct=model.ingredientOrder.filter(id=>a.direct.includes(id));const icols=Math.max(1,Math.floor((cw+6)/112)),iw=(cw-6*(icols-1))/icols;const heights=direct.map(id=>{const i=model.scaledIngredients.find(v=>v.id===id);const d=i?resolveIngredient(i,model.recipe):undefined;return d?.image||d?.emoji?88:42;});const rowHeights=Array.from({length:Math.ceil(direct.length/icols)},(_,j)=>Math.max(...heights.slice(j*icols,(j+1)*icols)));const groupHeight=rowHeights.reduce((sum,h)=>sum+h+6,0);
 if(direct.length)edges.append(el('rect',{x:x-3,y:y-3,width:cw+6,height:groupHeight+2,rx:8,fill:'none',stroke:'#94a3b8','stroke-dasharray':'3 3'}));
 direct.forEach((id,j)=>{const count=Math.min(icols,direct.length-Math.floor(j/icols)*icols);const inset=(cw-(count*iw+(count-1)*6))/2;const r={x:x+inset+(j%icols)*(iw+6),y:y+rowHeights.slice(0,Math.floor(j/icols)).reduce((sum,h)=>sum+h+6,0),w:iw,h:heights[j]};const ingredient=model.scaledIngredients.find(v=>v.id===id);box(r,ingredient?.label??id,'ingredient',id,[id],formatQuantity(ingredient?.quantity)??'');inputs.set(a.id+'\\0'+id,r);});
 const r={x,y:y+groupHeight+12,w:cw,h:48};boxes.set(a.id,r);box(r,a.label,'action',a.id,a.ingredients,a.start+'–'+a.end+' min',a.id===model.recipe.final);maxHeight=Math.max(maxHeight,groupHeight+60);
 });y+=maxHeight+30;
 }
 }
 for(const a of actions){const to=boxes.get(a.id)!;for(const id of a.direct){const from=inputs.get(a.id+'\\0'+id);if(from)edge(from,to,a.id,[id]);}for(const id of a.after){const from=boxes.get(id);if(from)edge(from,to,a.id,actions.find(v=>v.id===id)!.ingredients);}}
 svg.setAttribute('height',String(y));svg.setAttribute('viewBox','0 0 '+width+' '+y);return svg;
}
/** Observe the actual host width; keep the interaction controller across reflows. */
export function mountResponsiveGraph(host:HTMLElement,model:ComputedRecipe,timed:boolean,interaction:Interaction,options?:InteractionOptions){
 const panel=document.createElement('section');panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Ingredient details');panel.style.cssText='position:fixed;z-index:1000;width:min(280px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;padding:14px;border:1px solid #64748b;border-radius:12px;background:var(--surface,#fff);color:var(--text,#172554);box-shadow:0 8px 30px #0004;overflow-wrap:anywhere';
 let anchor:Element|null=null;
 const position=()=>{if(panel.hidden)return;const pin=interaction.pinned;if(!pin||!host.getClientRects().length||host.hidden){panel.hidden=true;return;}const candidates=Array.from(host.querySelectorAll('[data-recipe-kind="ingredient"]')).filter(n=>n.getAttribute('data-recipe-id')===pin.id);const target=anchor&&candidates.includes(anchor)?anchor:candidates[0];if(!target){panel.hidden=true;return;}const b=target.getBoundingClientRect(),h=host.getBoundingClientRect();if(b.bottom<h.top||b.top>h.bottom||b.bottom<0||b.top>innerHeight){panel.hidden=true;return;}const w=panel.offsetWidth;const x=b.right+w+10<innerWidth?b.right+8:b.left-w-8>=0?b.left-w-8:Math.max(12,Math.min(b.left,innerWidth-w-12));const y=x>=b.right||x+w<=b.left?b.top:b.bottom+8;panel.style.left=Math.max(12,x)+'px';panel.style.top=Math.max(12,Math.min(y,innerHeight-panel.offsetHeight-12))+'px';};
 const capture=(e:Event)=>{const target=e.target instanceof Element?e.target.closest('[data-recipe-kind="ingredient"]'):null;if(target)anchor=target;};host.addEventListener('click',capture,true);host.addEventListener('keydown',capture,true);
 const outside=(e:PointerEvent)=>{if(!panel.hidden&&e.target instanceof Node&&!panel.contains(e.target)&&!host.contains(e.target))interaction.select(null);};document.addEventListener('pointerdown',outside);
 document.body.append(panel);window.addEventListener('scroll',position,true);window.addEventListener('resize',position);
 const unsubscribe=interaction.subscribe(()=>{const pin=interaction.pinned;panel.replaceChildren();panel.hidden=true;if(options?.mode==='none'||model.recipe.ingredientDetails?.enabled===false||pin?.kind!=='ingredient')return;const i=model.scaledIngredients.find(x=>x.id===pin.id);if(!i)return;const d=resolveIngredient(i,model.recipe);panel.hidden=false;const heading=document.createElement('strong');heading.textContent=d.label;const close=document.createElement('button');close.textContent='Close';close.style.float='right';close.onclick=()=>interaction.select(null);panel.append(close,heading);const line=(v:string)=>{const p=document.createElement('p');p.textContent=v;panel.append(p);};line([d.category,formatQuantity(i.quantity)].filter(Boolean).join(' · '));if(model.recipe.ingredientDetails?.showNutrition!==false){const n=d.nutrition;if(!n)line('Nutrition unavailable for this ingredient.');else{line('Nutrition per '+n.basis.amount+' '+n.basis.unit);for(const [label,value,unit] of [['Energy',n.energyKcal,'kcal'],['Protein',n.proteinG,'g'],['Fat',n.fatG,'g'],['Carbohydrates',n.carbohydrateG,'g']] as const)line(label+': '+(value===undefined?'Unknown':value+' '+unit));if(n.source)line('Source: '+n.source);}}position();});
 let cleanup=()=>{},lastWidth=0;const render=()=>{const style=getComputedStyle(host);const width=Math.floor(host.clientWidth-parseFloat(style.paddingLeft||'0')-parseFloat(style.paddingRight||'0'));if(width<=0||width===lastWidth)return;lastWidth=width;cleanup();const svg=responsiveGraph(model,width,timed);host.replaceChildren(svg);cleanup=bindInteraction(svg,interaction,options);position();};
 let frame=0;let settle:ReturnType<typeof setTimeout>;const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render);};const rotate=()=>{schedule();clearTimeout(settle);settle=setTimeout(schedule,250);};const observer=new ResizeObserver(schedule);observer.observe(host);window.addEventListener('resize',schedule);window.addEventListener('orientationchange',rotate);window.visualViewport?.addEventListener('resize',schedule);render();return ()=>{unsubscribe();panel.remove();host.removeEventListener('click',capture,true);host.removeEventListener('keydown',capture,true);document.removeEventListener('pointerdown',outside);window.removeEventListener('scroll',position,true);window.removeEventListener('resize',position);observer.disconnect();cancelAnimationFrame(frame);clearTimeout(settle);window.removeEventListener('resize',schedule);window.removeEventListener('orientationchange',rotate);window.visualViewport?.removeEventListener('resize',schedule);cleanup();};
}
