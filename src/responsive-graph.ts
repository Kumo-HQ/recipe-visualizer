import {avoidsNodes,earlyIngredientRoute,orthogonalDetour} from './orthogonal-route';
import {setArtworkSource} from './catalog-source';
import {resolveTheme} from './schema';
import {fitGraphLabel,wrapGraphLabel} from './graph-label';
import {appendTechniques,resolveStepArt} from './technique-catalog';
import {displaySchedule,overnightLabel} from './core';
import type {ComputedRecipe} from './core';
import {resolveIngredient} from './ingredient-catalog';
import {formatQuantity,iconsEnabled} from './schema';
import {markNode,bindInteraction} from './interaction';
import {mountGraphIngredientOverlay,isGraphIngredientOverlayTarget} from './graph-ingredient-overlay';
import type {Interaction,InteractionOptions} from './interaction';
const ns='http://www.w3.org/2000/svg';
function el<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
type Rect={x:number;y:number;w:number;h:number};
export function responsiveGraph(model:ComputedRecipe,availableWidth:number,timed=false){
 const {actions,hasBreaks}=displaySchedule(model);const focused=timed;
 const scheduled=actions.filter(a=>a.span>0).sort((a,b)=>a.start-b.start||a.end-b.end);
 const milestones=new Map<number,typeof actions>();
 for(const a of actions)if(a.span===0){const group=milestones.get(a.start)??[];group.push(a);milestones.set(a.start,group);}
 // A timed card crossing a milestone's timestamp needs a separate horizontal lane.
 const separateMilestones=[...milestones.keys()].some(t=>scheduled.some(a=>a.start<t&&t<a.end));
 const parallel=scheduled.reduce((max,a)=>Math.max(max,scheduled.filter(b=>b.start<=a.start&&b.end>a.start).length),1);
 const width=Math.max(260,(parallel+Number(separateMilestones))*180+52,Math.floor(availableWidth)),left=44,gap=12,usable=width-left-8;
 const svg=el('svg',{width,height:1,role:'img','aria-label':model.recipe.title});svg.style.display='block';svg.style.width='100%';svg.style.height='auto';if(width>availableWidth){svg.style.minWidth=width+'px';svg.style.maxWidth='none';}
 const edges=el('g',{}),nodes=el('g',{});svg.append(edges,nodes);
 const boxes=new Map<string,Rect>(),inputs=new Map<string,Rect>();
 const theme=resolveTheme(model.recipe);const palette=theme.palette;
 const stepIndex=new Map(actions.map((a,i)=>[a.id,i]));
 const color=(id:string)=>palette[(stepIndex.get(id)??0)%palette.length];
 function indicator(g:SVGElement,x:number,y:number,id:string){g.append(el('circle',{cx:x,cy:y,r:8,fill:color(id)}));const t=el('text',{x,y:y+3.5,'font-size':10,'font-weight':700,'text-anchor':'middle',fill:'#fff'});t.textContent=String((stepIndex.get(id)??0)+1);g.append(t);}

 function text(parent:SVGElement,x:number,y:number,value:string,w:number,size=13){const t=el('text',{x,y,'font-size':size,'text-anchor':'middle',fill:theme.text});t.textContent=fitGraphLabel(value,w,size);const title=el('title',{});title.textContent=value;t.append(title);parent.append(t);}
 function box(r:Rect,label:string,kind:'ingredient'|'action',id:string,ingredients:string[],sub:string,final=false){const g=el('g',{});markNode(g,kind,id,ingredients,label);const rest=kind==='action'&&actions.find(a=>a.id===id)?.rest;if(rest)g.setAttribute('data-recipe-rest','overnight');g.append(el('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:7,...(rest?{'stroke-dasharray':'5 3'}:{}),fill:kind==='ingredient'?theme.ingredient:final?theme.final:theme.action,stroke:kind==='action'?color(id):theme.border,'stroke-width':kind==='action'?2:1}));const ingredient=kind==='ingredient'?model.scaledIngredients.find(v=>v.id===id):undefined;const resolved=ingredient?resolveIngredient(ingredient,model.recipe):undefined; if(resolved&&!iconsEnabled(model.recipe,'ingredient')){resolved.image=undefined;resolved.emoji=undefined;}
 if(resolved?.image){const img=el('image',{x:r.x+r.w/2-22,y:r.y+3,width:44,height:44,preserveAspectRatio:'xMidYMid meet'});g.append(img);setArtworkSource(img,resolved.image,()=>{img.remove();if(resolved.fallbackEmoji)text(g,r.x+r.w/2,r.y+35,resolved.fallbackEmoji,r.w-12,24);});}
 else if(resolved?.emoji)text(g,r.x+r.w/2,r.y+35,resolved.emoji,r.w-12,24);
 if(kind==='action'&&iconsEnabled(model.recipe,'action')){const action=actions.find(a=>a.id===id);if(action)void resolveStepArt(focused&&action.id===model.recipe.final&&action.duration===0&&action.label.trim().toLowerCase()==='serve'&&!action.techniques?.length&&!action.image?{...action,techniques:['serve']}:action).then(art=>{const size=22;art.slice(0,3).forEach((v,j)=>{const x=r.x+r.w-6-size*(j+1),y=r.y+r.h-size-3;if(v.url){const img=el('image',{x,y,width:size,height:size,preserveAspectRatio:'xMidYMid meet'});g.append(img);setArtworkSource(img,v.url,()=>{img.remove();if(v.fallbackEmoji)text(g,x+size/2,y+size-3,v.fallbackEmoji,size,18);});}else if(v.emoji)text(g,x+size/2,y+size-3,v.emoji,size,18);});});}

 const offset=kind==='action'?Math.max(0,(r.h-48)/2):resolved?.image||resolved?.emoji?48:0;
 if(kind==='action'&&focused&&!rest&&r.h>=44){const maxLines=Math.max(1,Math.min(3,Math.floor((r.h-16)/12)));const shown=wrapGraphLabel(label,r.w-28,12,maxLines);const top=Math.max(12,(r.h-(shown.length*12+20))/2+10);shown.forEach((line,i)=>text(g,r.x+r.w/2,r.y+top+i*12,line,r.w-24,12));if(sub)text(g,r.x+r.w/2,r.y+Math.min(r.h-8,top+shown.length*12+2),sub,r.w-50,11);}
 else{text(g,r.x+r.w/2,r.y+offset+(sub?16:24),resolved?.label??label,r.w-12);if(sub)text(g,r.x+r.w/2,r.y+offset+31,sub,r.w-12,11);}if(kind==='action')indicator(g,r.x+11,r.y+11,id);else{const targets=actions.filter(a=>a.direct.includes(id));targets.forEach((a,j)=>indicator(g,r.x+12+(j%Math.max(1,Math.floor((r.w-8)/20)))*20,r.y+r.h-11-Math.floor(j/Math.max(1,Math.floor((r.w-8)/20)))*20,a.id));}nodes.append(g);}
 let y=12;
 {const ids=model.scaledIngredients.map(i=>i.id).sort((a,b)=>{const rank=(id:string)=>{const targets=actions.filter(v=>v.direct.includes(id));return targets.length?Math.min(...targets.map(v=>v.start)):Infinity;};const first=(id:string)=>actions.findIndex(v=>v.direct.includes(id));return (rank(a)-rank(b))||(first(a)-first(b));});const ncols=Math.max(1,Math.floor((usable+gap)/(focused?144:112)));const w=(usable-gap*(ncols-1))/ncols;for(let k=0;k<ids.length;k+=ncols){const row=ids.slice(k,k+ncols);let h=42;row.forEach((id,j)=>{const i=model.scaledIngredients.find(v=>v.id===id)!;const d=resolveIngredient(i,model.recipe);const r={x:left+(usable-row.length*w-(row.length-1)*gap)/2+j*(w+gap),y,w,h:(iconsEnabled(model.recipe,'ingredient')&&(d.image||d.emoji)?88:42)+20*Math.ceil(actions.filter(a=>a.direct.includes(id)).length/Math.max(1,Math.floor((w-8)/20)))};h=Math.max(h,r.h);inputs.set(id,r);box(r,i.label,'ingredient',id,[id],formatQuantity(i.quantity));});y+=h+gap;}y+=18;}

 {
 const origin=y+16+actions.filter(a=>a.direct.length>0).length*8;
 const lanes:number[]=[];
 const assigned=new Map<string,number>();
 for(const a of scheduled){let lane=lanes.findIndex(end=>end<=a.start);if(lane<0)lane=lanes.length;lanes[lane]=a.end;assigned.set(a.id,lane);}
 const count=Math.max(1,lanes.length)+Number(separateMilestones),flowWidth=focused?Math.min(usable,count*310):usable,flowLeft=left+(usable-flowWidth)/2,pitch=flowWidth/count,w=Math.min(focused?244:156,pitch-48);
 const columns=Array.from({length:count},(_,i)=>i).sort((a,b)=>Math.abs(a-(count-1)/2)-Math.abs(b-(count-1)/2)||a-b);
 const x=(lane:number)=>flowLeft+(focused?columns[lane]:lane)*pitch+(pitch-w)/2;
 const times=[...new Set(actions.flatMap(a=>[a.start,a.end]))].sort((a,b)=>a-b);
 const scale=Math.max(8,48/Math.min(...scheduled.map(a=>a.span),6));
 const before=new Map<number,number>(),after=new Map<number,number>();
 let cursor=origin;
 for(const [i,t] of times.entries()){
  if(i>0)cursor+=timed?(t-times[i-1])*scale:72;
  before.set(t,cursor);
  // Add display space only; timestamps and computed durations stay unchanged.
  cursor+=(milestones.get(t)?.length??0)*68;
  after.set(t,cursor);
 }
 if(timed&&hasBreaks){
  const notice=el('text',{x:left,y:origin-12,'font-size':11,fill:'var(--rv-time-text,var(--text,#64748b))'});
  notice.textContent='Overnight breaks are not to scale';edges.append(notice);
 }
 if(timed&&!hasBreaks)for(const t of times){const ty=before.get(t)!;const label=el('text',{x:38,y:ty+4,'text-anchor':'end','font-size':11,fill:'var(--rv-time-text,var(--text,#64748b))'});label.textContent=t+'m';label.setAttribute('data-recipe-time-label','');edges.append(label,el('line',{x1:left,y1:ty,x2:width-8,y2:ty,stroke:'var(--rv-time-grid,var(--rv-stepper-border,#cbd5e1))','stroke-dasharray':'4 4'}));}
 // Every other action must be an ancestor of recipe.final (compute rejects
 // disconnected actions), so the final can be centered after its predecessors
 // without introducing overlap, even with an even number of parallel lanes.
 const finalX=left+(usable-w)/2;
 for(const a of scheduled){const start=after.get(a.start)!;boxes.set(a.id,{x:focused&&a.id===model.recipe.final?finalX:x(assigned.get(a.id)!),y:start,w,h:timed?before.get(a.end)!-start-4:48});}
 for(const [t,group] of milestones)group.forEach((a,i)=>boxes.set(a.id,{x:focused&&a.id===model.recipe.final?finalX:separateMilestones?x(count-1):finalX,y:before.get(t)!+8+i*68,w,h:48}));
 for(const a of [...actions].sort((a,b)=>boxes.get(a.id)!.y-boxes.get(b.id)!.y)){
  const sub=a.rest?overnightLabel(a):a.duration===0?'':timed&&!hasBreaks?a.start+'–'+a.end+' min':a.duration+' min';
  box(boxes.get(a.id)!,a.rest?.label??a.label,'action',a.id,a.ingredients,sub,a.id===model.recipe.final);
 }
 y=cursor+16;
 }
 const obstacles=[...inputs.values(),...boxes.values()];
 const occupied:number[][][]=[];
 function route(from:Rect,to:Rect,id:string,ingredients:string[],fromId?:string){
 const x=from.x+from.w/2,sy=from.y+from.h,tx=to.x+to.w/2,ty=to.y;
 const candidates:number[][][]=[];
 if(sy<=ty){candidates.push([[x,sy],[x,ty-6],[tx,ty-6],[tx,ty]],[[x,sy],[x,sy+6],[tx,sy+6],[tx,ty]]);}
 if(x===tx)candidates.push([[x,sy],[tx,ty]]);
 for(const f of [.5,.2,.8,.1,.9]){const mid=sy+(ty-sy)*f;candidates.push([[x,sy],[x,mid],[tx,mid],[tx,ty]]);}
 const channels=[x,tx,8,width-8,...obstacles.flatMap(r=>[r.x-6,r.x+r.w+6])].filter(v=>v>=4&&v<=width-4);
 for(const c of channels)candidates.push([[x,sy],[x,sy+3],[c,sy+3],[c,ty-3],[tx,ty-3],[tx,ty]]);
 const simplify=(p:number[][])=>{const out:number[][]=[];for(const q of p){const a=out.at(-1),b=out.at(-2);if(a&&a[0]===q[0]&&a[1]===q[1])continue;if(a&&b&&((a[0]===b[0]&&a[0]===q[0]&&(a[1]-b[1])*(q[1]-a[1])>=0)||(a[1]===b[1]&&a[1]===q[1]&&(a[0]-b[0])*(q[0]-a[0])>=0)))out.pop();out.push(q);}return out;};
 const segments=(p:number[][])=>p.slice(1).map((q,i)=>[p[i],q]);
 const overlap=(a:number,b:number,c:number,d:number)=>Math.max(0,Math.min(Math.max(a,b),Math.max(c,d))-Math.max(Math.min(a,b),Math.min(c,d)));
 const score=(p:number[][])=>{let cost=(p.length-2)*90;for(const [a,b] of segments(p)){cost+=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);for(const r of obstacles){if(r===from||r===to)continue;if(a[0]===b[0]?a[0]>r.x-2&&a[0]<r.x+r.w+2&&overlap(a[1],b[1],r.y-2,r.y+r.h+2)>0:a[1]>r.y-2&&a[1]<r.y+r.h+2&&overlap(a[0],b[0],r.x-2,r.x+r.w+2)>0)cost+=100000;}
 for(const [c,d] of occupied){if(a[0]===b[0]&&c[0]===d[0]&&Math.abs(a[0]-c[0])<4)cost+=overlap(a[1],b[1],c[1],d[1])*1.5;else if(a[1]===b[1]&&c[1]===d[1]&&Math.abs(a[1]-c[1])<4)cost+=overlap(a[0],b[0],c[0],d[0])*5;else if(a[0]===b[0]&&c[1]===d[1]&&a[0]>Math.min(c[0],d[0])&&a[0]<Math.max(c[0],d[0])&&c[1]>Math.min(a[1],b[1])&&c[1]<Math.max(a[1],b[1]))cost+=35;else if(a[1]===b[1]&&c[0]===d[0]&&c[0]>Math.min(a[0],b[0])&&c[0]<Math.max(a[0],b[0])&&a[1]>Math.min(c[1],d[1])&&a[1]<Math.max(c[1],d[1]))cost+=35;}}
 return cost;};
 const ranked=candidates.map(simplify).map(p=>({p,cost:score(p)})).sort((a,b)=>a.cost-b.cost);
 const blockers=obstacles.filter(r=>r!==from&&r!==to);
 // Keep the preferred shared-bus paths when they are clear. If every candidate
 // crosses a node, use the visibility grid instead of hiding a wire behind a card.
 const clearPath=ranked.find(v=>avoidsNodes(v.p,blockers));
 const detour=clearPath?undefined:orthogonalDetour([x,sy],[tx,ty],blockers,width);
 const points=clearPath?.p??(detour?simplify(detour):ranked[0].p);occupied.push(...segments(points));
 const p=el('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:focused&&fromId?'var(--rv-flow-edge,var(--text,#475569))':color(id),'stroke-width':focused&&fromId?2:1.2,'stroke-linejoin':'round','stroke-opacity':.85,...(focused&&!fromId?{'stroke-dasharray':'3 3'}:{})});p.setAttribute('data-recipe-edge',id);if(fromId)p.setAttribute('data-recipe-from',fromId);p.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));edges.append(p);
 }
 for(const a of actions){const to=boxes.get(a.id)!;for(const id of a.after){const from=boxes.get(id);if(from)route(from,to,a.id,actions.find(v=>v.id===id)!.ingredients,id);}}
 for(const a of actions){const to=boxes.get(a.id)!;const sources=a.direct.map(id=>({id,r:inputs.get(id)})).filter(v=>v.r!==undefined);
 if(!sources.length)continue;
 const bottom=Math.max(...Array.from(inputs.values()).map(r=>r.y+r.h)),tx=to.x+to.w/2;
 const group=actions.filter(v=>v.direct.length>0).indexOf(a);
 const bus=bottom+8+group*8;
 const wire=(points:number[][],ids:string[])=>{const p=el('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color(a.id),'stroke-width':1.2,'stroke-linejoin':'round','stroke-opacity':.85,...(focused?{'stroke-dasharray':'3 3'}:{})});p.setAttribute('data-recipe-edge',a.id);p.setAttribute('data-recipe-ingredients',JSON.stringify(ids));edges.append(p);occupied.push(...points.slice(1).map((q,i)=>[points[i],q]));};
 // A singleton source otherwise uses the generic router, which can delay the
 // alignment until just above the action. Prefer an early visible bus turn
 // only when the complete source-to-target route avoids all intervening cards.
 if(focused&&sources.length===1){const source=sources[0],points=earlyIngredientRoute(source.r!,to,bus,obstacles,width);
 if(points){wire(points,[source.id]);continue;}}
 const clear=sources.length>1&&bus<to.y-4;
 if(clear){
 const ports:number[]=[];
 for(const v of sources){const r=v.r!,x=r.x+r.w/2;const blocked=obstacles.some(o=>o!==r&&o.y>=r.y+r.h&&o.y<bus&&x>o.x-2&&x<o.x+o.w+2);const port=blocked?r.x-4:x;ports.push(port);const points=blocked?[[x,r.y+r.h],[x,r.y+r.h+3],[port,r.y+r.h+3],[port,bus]]:[[x,r.y+r.h],[x,bus]];
 if(avoidsNodes(points,obstacles.filter(o=>o!==r)))wire(points,[v.id]);
 else route(r,{x:port,y:bus,w:0,h:0},a.id,[v.id]);}
 const sorted=[...new Set([...ports,tx])].sort((a,b)=>a-b);for(let i=1;i<sorted.length;i++){const l=sorted[i-1],h=sorted[i];wire([[l,bus],[h,bus]],sources.filter((v,j)=>Math.min(ports[j],tx)<=l&&Math.max(ports[j],tx)>=h).map(v=>v.id));}
 const trunk={x:tx,y:bus,w:0,h:0};route(trunk,to,a.id,a.direct);
 }else for(const v of sources)route(v.r!,to,a.id,[v.id]);
 }
 svg.setAttribute('height',String(y));svg.setAttribute('viewBox','0 0 '+width+' '+y);return svg;
}
/** Observe the actual host width; keep the interaction controller across reflows. */
export function mountDetails(host:HTMLElement,model:ComputedRecipe,interaction:Interaction,options?:InteractionOptions){
 const panel=document.createElement('section');panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Recipe details');panel.style.cssText='position:fixed;z-index:1000;width:min(280px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;padding:14px;border:1px solid #64748b;border-radius:12px;background:var(--surface,#fff);color:var(--text,#172554);box-shadow:0 8px 30px #0004;overflow-wrap:anywhere';
 function addArt(host:HTMLElement,url:string,prepend=false,fallbackEmoji?:string){const img=document.createElement('img');img.alt='';img.width=48;img.height=48;img.style.cssText='width:48px;height:48px;min-width:48px;max-width:48px;min-height:48px;max-height:48px;object-fit:contain;object-position:center;vertical-align:middle;'+(prepend?'float:left;margin-right:8px':'');if(prepend)host.prepend(img);else host.append(img);setArtworkSource(img,url,()=>{if(!fallbackEmoji){img.remove();return;}const e=document.createElement('span');e.textContent=fallbackEmoji;e.style.fontSize='32px';img.replaceWith(e);});}
 let anchor:Element|null=null;
 let moved:{x:number;y:number}|null=null,lastPin='',drag:{id:number;x:number;y:number;left:number;top:number}|null=null,collapsed=false;
 const mobile=()=>matchMedia('(max-width: 700px), (pointer: coarse)').matches;
 const clamp=(x:number,y:number)=>{const w=panel.offsetWidth,h=panel.offsetHeight;panel.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';panel.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';};
 const header=(title:HTMLElement,close:HTMLButtonElement)=>{const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:6px;position:sticky;top:0;background:var(--surface,#fff);z-index:1;padding:4px 0 8px;border-bottom:1px solid #94a3b855;touch-action:none;cursor:grab;user-select:none';title.style.flex='1';const grip=document.createElement('span');grip.textContent='⠿';grip.setAttribute('aria-hidden','true');const toggle=document.createElement('button');toggle.type='button';toggle.textContent='−';toggle.setAttribute('aria-label','Minimize details');toggle.setAttribute('aria-expanded','true');close.style.float='none';bar.append(grip,title,toggle,close);panel.append(bar);toggle.onclick=()=>{collapsed=!collapsed;toggle.textContent=collapsed?'+':'−';toggle.setAttribute('aria-label',collapsed?'Expand details':'Minimize details');toggle.setAttribute('aria-expanded',String(!collapsed));for(const child of Array.from(panel.children))if(child!==bar)(child as HTMLElement).hidden=collapsed;position();};bar.addEventListener('pointerdown',e=>{if((e.target as Element).closest('button')||e.button!==0)return;const b=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:b.left,top:b.top};bar.setPointerCapture(e.pointerId);e.preventDefault();});bar.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;clamp(drag.left+e.clientX-drag.x,drag.top+e.clientY-drag.y);moved={x:panel.offsetLeft,y:panel.offsetTop};});const end=(e:PointerEvent)=>{if(drag?.id===e.pointerId)drag=null;};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);bar.addEventListener('lostpointercapture',end);};
 const position=()=>{if(panel.hidden)return;const pin=interaction.pinned;if(!pin||!host.getClientRects().length||host.hidden){panel.hidden=true;return;}panel.style.maxHeight=mobile()?'min(38dvh, 320px)':'calc(100vh - 24px)';if(moved){clamp(moved.x,moved.y);return;}if(mobile()){clamp(innerWidth-panel.offsetWidth-12,innerHeight-panel.offsetHeight-16);return;}const candidates=Array.from(host.querySelectorAll('[data-recipe-kind]')).filter(n=>n.getAttribute('data-recipe-id')===pin.id&&n.getAttribute('data-recipe-kind')===pin.kind);const target=anchor&&candidates.includes(anchor)?anchor:candidates[0];if(!target){panel.hidden=true;return;}const b=target.getBoundingClientRect(),h=host.getBoundingClientRect();if(b.bottom<h.top||b.top>h.bottom||b.bottom<0||b.top>innerHeight){panel.hidden=true;return;}const w=panel.offsetWidth;const x=b.right+w+10<innerWidth?b.right+8:b.left-w-8>=0?b.left-w-8:Math.max(12,Math.min(b.left,innerWidth-w-12));const y=x>=b.right||x+w<=b.left?b.top:b.bottom+8;panel.style.left=Math.max(12,x)+'px';panel.style.top=Math.max(12,Math.min(y,innerHeight-panel.offsetHeight-12))+'px';};
 const capture=(e:Event)=>{const target=e.target instanceof Element?e.target.closest('[data-recipe-kind]'):null;if(target)anchor=target;};host.addEventListener('click',capture,true);host.addEventListener('keydown',capture,true);
 const outside=(e:PointerEvent)=>{const target=e.composedPath()[0];if(!mobile()&&!panel.hidden&&target instanceof Node&&!panel.contains(target)&&!host.contains(target)&&!isGraphIngredientOverlayTarget(host,target))interaction.select(null);};document.addEventListener('pointerdown',outside);
 const portal=host.getRootNode();(portal instanceof ShadowRoot?portal:document.body).append(panel);window.addEventListener('scroll',position,true);window.addEventListener('resize',position);
 const unsubscribe=interaction.subscribe(()=>{const pin=interaction.pinned;const key=pin?pin.kind+':'+pin.id:'';if(key===lastPin&&!panel.hidden)return;if(key!==lastPin){collapsed=false;lastPin=key;}if(!pin)moved=null;panel.replaceChildren();panel.hidden=true;if(host.hidden||!host.getClientRects().length||options?.mode==='none'||model.recipe.ingredientDetails?.enabled===false||!pin)return;if(pin.kind==='action'){const a=model.actions.find(x=>x.id===pin.id);if(!a)return;panel.hidden=false;const title=document.createElement('strong');title.textContent=a.label;const close=document.createElement('button');close.textContent='Close';close.style.float='right';close.onclick=()=>interaction.select(null);header(title,close);if(iconsEnabled(model.recipe,'action')){const art=document.createElement('span');art.style.cssText='float:left;margin-right:8px';panel.append(art);void resolveStepArt(a).then(entries=>{if(!art.isConnected)return;for(const v of entries){if(v.url)addArt(art,v.url,false,v.fallbackEmoji);else if(v.emoji){const e=document.createElement('span');e.textContent=v.emoji;e.style.fontSize='32px';art.append(e);}}if(!art.childElementCount)art.remove();position();});}const line=(v:string)=>{const p=document.createElement('p');p.textContent=v;panel.append(p);};if(a.rest)line(overnightLabel(a)+(a.rest.label?' · '+a.rest.label:''));else if(a.duration>0)line('Duration: '+a.duration+' min'+(model.actions.some(s=>s.rest)?'':' · '+a.start+'–'+a.end+' min'));if(a.note)line(a.note);if(a.instructions)line(a.instructions);const names=(ids:string[])=>ids.map(id=>model.actions.find(x=>x.id===id)?.label??id).join(', ');line('Ingredients: '+(model.scaledIngredients.filter(i=>a.ingredients.includes(i.id)).map(i=>resolveIngredient(i,model.recipe).label+' '+formatQuantity(i.quantity)).join(', ')||'None'));line('Previous: '+(names(a.after)||'None'));line('Next: '+(names(model.actions.filter(x=>x.after.includes(a.id)).map(x=>x.id))||'Final step'));if(a.techniques?.length){const details=document.createElement('div');panel.append(details);void appendTechniques(details,a.techniques,model.recipe.locale,false).then(()=>position());}position();return;}const i=model.scaledIngredients.find(x=>x.id===pin.id);if(!i)return;const d=resolveIngredient(i,model.recipe);panel.hidden=false;const heading=document.createElement('strong');heading.textContent=d.label;const close=document.createElement('button');close.textContent='Close';close.style.float='right';close.onclick=()=>interaction.select(null);header(heading,close);if(iconsEnabled(model.recipe,'ingredient')){if(d.image)addArt(panel,d.image,false,d.fallbackEmoji);else if(d.emoji){const art=document.createElement('span');art.textContent=d.emoji;art.style.cssText='float:left;font-size:32px;margin-right:8px';panel.append(art);}}const line=(v:string)=>{const p=document.createElement('p');p.textContent=v;panel.append(p);};line([d.category,formatQuantity(i.quantity)].filter(Boolean).join(' · '));if(model.recipe.ingredientDetails?.showNutrition!==false){const n=d.nutrition;if(!n)line('Nutrition unavailable for this ingredient.');else{line('Nutrition per '+n.basis.amount+' '+n.basis.unit);for(const [label,value,unit] of [['Energy',n.energyKcal,'kcal'],['Protein',n.proteinG,'g'],['Fat',n.fatG,'g'],['Carbohydrates',n.carbohydrateG,'g']] as const)line(label+': '+(value===undefined?'Unknown':value+' '+unit));if(n.source)line('Source: '+n.source);}}position();});
 return {position,dispose:()=>{unsubscribe();panel.remove();host.removeEventListener('click',capture,true);host.removeEventListener('keydown',capture,true);document.removeEventListener('pointerdown',outside);window.removeEventListener('scroll',position,true);window.removeEventListener('resize',position);}};
}
export function mountResponsiveGraph(host:HTMLElement,model:ComputedRecipe,timed:boolean,interaction:Interaction,options?:InteractionOptions){
 const details=mountDetails(host,model,interaction,options);const position=details.position;
 const control=document.createElement('div');control.className='rv-ingredient-connection-control';control.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;color:inherit;font:inherit;font-size:13px;line-height:1.4;border-bottom:1px solid var(--rv-stepper-border,#94a3b8)';
 const locale=model.recipe.locale??'en';const zh=locale.startsWith('zh');const simplified=locale==='zh-CN'||locale==='zh-Hans';const messages=simplified?{legend:'实线：步骤流程 · 虚线：食材连接（悬停或选择以高亮）',toggle:'显示全部食材连接'}:zh?{legend:'實線：步驟流程 · 虛線：食材連接（懸停或選取以突顯）',toggle:'顯示全部食材連接'}:{legend:'Solid paths: cooking flow · Dotted paths: ingredient connections (hover or select to highlight)',toggle:'Show all ingredient connections'};
 const legend=document.createElement('span');legend.textContent=messages.legend;
 const toggle=document.createElement('button');toggle.type='button';toggle.setAttribute('aria-label',messages.toggle);const check=document.createElement('span');check.setAttribute('aria-hidden','true');toggle.append(check,document.createTextNode(' '+messages.toggle));toggle.setAttribute('aria-pressed','false');toggle.style.cssText='font:inherit;color:inherit;background:transparent;border:1px solid var(--rv-stepper-border,#94a3b8);border-radius:8px;padding:8px 12px;cursor:pointer';control.append(legend);if(options?.mode!=='none')control.append(toggle);const focused=timed;let showAll=!focused||options?.mode==='none';
 const update=()=>{toggle.setAttribute('aria-pressed',String(showAll));check.textContent=showAll?'☑':'☐';toggle.style.background=showAll?'var(--rv-control-active,#dbeafe)':'transparent';toggle.style.color=showAll?'var(--rv-control-active-text,#172554)':'inherit';if(focused)host.style.setProperty('--rv-ingredient-edge-opacity',showAll?'.85':'.11');};toggle.onclick=()=>{if(options?.mode==='none')return;showAll=!showAll;update();};update();
 let cleanup=()=>{},lastWidth=0;const render=()=>{const style=getComputedStyle(host);const width=Math.floor(host.clientWidth-parseFloat(style.paddingLeft||'0')-parseFloat(style.paddingRight||'0'));if(width<=0||width===lastWidth)return;lastWidth=width;cleanup();const svg=responsiveGraph(model,width,timed);if(focused)svg.setAttribute('data-recipe-ingredient-focus','');host.replaceChildren(...(focused?[control,svg]:[svg]));const unbind=bindInteraction(svg,interaction,{...options,actions:model.actions});const overlay=mountGraphIngredientOverlay(host,svg,model,interaction,options);cleanup=()=>{overlay();unbind();};position();};
 let frame=0;let settle:ReturnType<typeof setTimeout>;const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render);};const rotate=()=>{schedule();clearTimeout(settle);settle=setTimeout(schedule,250);};const observer=new ResizeObserver(schedule);observer.observe(host);window.addEventListener('resize',schedule);window.addEventListener('orientationchange',rotate);window.visualViewport?.addEventListener('resize',schedule);render();return ()=>{details.dispose();observer.disconnect();cancelAnimationFrame(frame);clearTimeout(settle);window.removeEventListener('resize',schedule);window.removeEventListener('orientationchange',rotate);window.visualViewport?.removeEventListener('resize',schedule);cleanup();if(focused)host.style.removeProperty('--rv-ingredient-edge-opacity');};
}
