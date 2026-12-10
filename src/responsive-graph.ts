import type {ComputedRecipe} from './core';
import {resolveIngredient} from './ingredient-catalog';
import {formatQuantity} from './schema';
import {markNode,bindInteraction} from './interaction';
import type {Interaction,InteractionOptions} from './interaction';
const ns='http://www.w3.org/2000/svg';
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
type Rect={x:number;y:number;w:number;h:number};
export function responsiveGraph(model:ComputedRecipe,availableWidth:number,timed=false){
 const width=Math.max(260,Math.floor(availableWidth)),left=44,gap=12,usable=width-left-8;
 const cols=Math.max(1,Math.floor((usable+gap)/150)),cw=(usable-gap*(cols-1))/cols;
 const svg=el('svg',{width,height:1,role:'img','aria-label':model.recipe.title});svg.style.display='block';svg.style.width='100%';svg.style.height='auto';
 const edges=el('g',{}),nodes=el('g',{});svg.append(edges,nodes);
 const boxes=new Map<string,Rect>(),inputs=new Map<string,Rect>();const depth=new Map<string,number>();
 const actions=model.actions;
 const palette=['#2563eb','#9333ea','#c2410c','#047857','#be185d','#0e7490','#854d0e','#4338ca'];
 const stepIndex=new Map(actions.map((a,i)=>[a.id,i]));
 const color=(id:string)=>palette[(stepIndex.get(id)??0)%palette.length];
 function indicator(g:SVGElement,x:number,y:number,id:string){g.append(el('circle',{cx:x,cy:y,r:8,fill:color(id)}));const t=el('text',{x,y:y+3.5,'font-size':10,'font-weight':700,'text-anchor':'middle',fill:'#fff'});t.textContent=String((stepIndex.get(id)??0)+1);g.append(t);}

 for(const a of actions)depth.set(a.id,1+Math.max(0,...a.after.map(id=>depth.get(id)??0)));
 const keys=[...new Set(actions.map(a=>timed?a.start:depth.get(a.id)!))].sort((a,b)=>a-b);
 function text(parent:SVGElement,x:number,y:number,value:string,w:number,size=13){const t=el('text',{x,y,'font-size':size,'text-anchor':'middle',fill:'#172554'});const limit=Math.max(4,Math.floor(w/(size*.58)));t.textContent=value.length>limit?value.slice(0,limit-1)+'…':value;const title=el('title',{});title.textContent=value;t.append(title);parent.append(t);}
 function box(r:Rect,label:string,kind:'ingredient'|'action',id:string,ingredients:string[],sub:string,final=false){const g=el('g',{});markNode(g,kind,id,ingredients,label);g.append(el('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:7,fill:kind==='ingredient'?'#e2e8f0':final?'#fde68a':'#f0fdfa',stroke:kind==='action'?color(id):'#94a3b8','stroke-width':kind==='action'?2:1}));const ingredient=kind==='ingredient'?model.scaledIngredients.find(v=>v.id===id):undefined;const resolved=ingredient?resolveIngredient(ingredient,model.recipe):undefined;
 if(resolved?.image){const img=el('image',{x:r.x+r.w/2-22,y:r.y+3,width:44,height:44,href:resolved.image});g.append(img);}
 else if(resolved?.emoji)text(g,r.x+r.w/2,r.y+35,resolved.emoji,r.w-12,24);
 const offset=kind==='action'?Math.max(0,(r.h-48)/2):resolved?.image||resolved?.emoji?48:0;text(g,r.x+r.w/2,r.y+offset+(sub?16:24),resolved?.label??label,r.w-12);if(sub)text(g,r.x+r.w/2,r.y+offset+31,sub,r.w-12,11);if(kind==='action')indicator(g,r.x+11,r.y+11,id);else{const targets=actions.filter(a=>a.direct.includes(id));targets.forEach((a,j)=>indicator(g,r.x+12+(j%Math.max(1,Math.floor((r.w-8)/20)))*20,r.y+r.h-11-Math.floor(j/Math.max(1,Math.floor((r.w-8)/20)))*20,a.id));}nodes.append(g);}
 function edge(from:Rect,to:Rect,id:string,ingredients:string[]){const x=from.x+from.w/2,y=from.y+from.h,tx=to.x+to.w/2,ty=to.y,mid=ty-7;const p=el('polyline',{points:[x+','+y,x+','+mid,tx+','+mid,tx+','+ty].join(' '),fill:'none',stroke:color(id),'stroke-width':1.8,'stroke-linejoin':'round'});p.setAttribute('data-recipe-edge',id);p.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));edges.append(p);}
 let y=12;
 {const ids=model.scaledIngredients.map(i=>i.id);const ncols=Math.max(1,Math.floor((usable+gap)/112));const w=(usable-gap*(ncols-1))/ncols;for(let k=0;k<ids.length;k+=ncols){const row=ids.slice(k,k+ncols);let h=42;row.forEach((id,j)=>{const i=model.scaledIngredients.find(v=>v.id===id)!;const d=resolveIngredient(i,model.recipe);const r={x:left+(usable-row.length*w-(row.length-1)*gap)/2+j*(w+gap),y,w,h:(d.image||d.emoji?88:42)+20*Math.ceil(actions.filter(a=>a.direct.includes(id)).length/Math.max(1,Math.floor((w-8)/20)))};h=Math.max(h,r.h);inputs.set(id,r);box(r,i.label,'ingredient',id,[id],formatQuantity(i.quantity));});y+=h+gap;}y+=18;}

 for(const key of keys){
 const row=actions.filter(a=>(timed?a.start:depth.get(a.id))===key);
 if(timed){const t=el('text',{x:38,y:y+12,'text-anchor':'end','font-size':11,fill:'var(--rv-time-text, #64748b)'});t.textContent=key+'m';edges.append(t,el('line',{x1:left,y1:y,x2:width-8,y2:y,stroke:'var(--rv-time-grid, #cbd5e1)','stroke-dasharray':'4 4'}));}
 for(let offset=0;offset<row.length;offset+=cols){
 const batch=row.slice(offset,offset+cols);let maxHeight=0;
 batch.forEach((a,i)=>{const x=left+(usable-(batch.length*cw+(batch.length-1)*gap))/2+i*(cw+gap); const r={x,y:y+12,w:cw,h:timed?48+a.duration*4:48};boxes.set(a.id,r);box(r,a.label,'action',a.id,a.ingredients,a.start+'–'+a.end+' min',a.id===model.recipe.final);maxHeight=Math.max(maxHeight,r.h+12);
 });y+=maxHeight+30;
 }
 }
 for(const a of actions){const to=boxes.get(a.id)!;for(const id of a.direct){const from=inputs.get(id);if(from)edge(from,to,a.id,[id]);}for(const id of a.after){const from=boxes.get(id);if(from)edge(from,to,a.id,actions.find(v=>v.id===id)!.ingredients);}}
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
