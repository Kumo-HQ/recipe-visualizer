import {setArtworkSource} from './catalog-source';
import type {ComputedRecipe} from './core';
import {resolveIngredient} from './ingredient-catalog';
import type {Interaction,InteractionOptions} from './interaction';
import {formatQuantity,iconsEnabled,resolveTheme} from './schema';

const overlayOwners=new WeakMap<Element,HTMLElement>();
/** Clicking a portalled ingredient card is still an interaction inside its graph. */
export function isGraphIngredientOverlayTarget(host:HTMLElement,target:EventTarget|null){
 const panel=target instanceof Element?target.closest('.rv-graph-ingredient-overlay'):null;
 return !!panel&&overlayOwners.get(panel)===host;
}

/** A floating copy of the ingredients. Original graph nodes and edges never move. */
export function mountGraphIngredientOverlay(host:HTMLElement,svg:SVGSVGElement,model:ComputedRecipe,interaction:Interaction,options?:InteractionOptions){
 if(options?.ingredientOverlay===false||options?.mode==='none')return ()=>{};
 const doc=host.ownerDocument,win=doc.defaultView!;
 const theme=resolveTheme(model.recipe),reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const panel=doc.createElement('section');panel.className='rv-graph-ingredient-overlay';panel.hidden=true;
 panel.setAttribute('aria-label','Ingredients for focused step');
 panel.style.cssText='position:fixed;z-index:999;box-sizing:border-box;width:max-content;max-width:420px;overflow:auto;overscroll-behavior:contain;padding:8px;border:1px solid var(--border,#94a3b8);border-radius:12px;background:var(--surface,'+theme.action+');color:var(--text,'+theme.text+');box-shadow:0 5px 20px #0003;font:12px/1.35 system-ui,sans-serif;pointer-events:none';
 // Fixed positioning uses viewport coordinates; an embedded host may establish its
 // own containing block (e.g. Obsidian's scrollable, contained Markdown pane).
 // Portal to the document body just like the pinned details panel.
 const colors=['--surface','--text','--border'];
 const syncColors=()=>{const style=win.getComputedStyle(host);for(const name of colors){const value=style.getPropertyValue(name).trim();if(value)panel.style.setProperty(name,value);else panel.style.removeProperty(name);}};
 syncColors();
 const portal=host.getRootNode();(portal instanceof ShadowRoot?portal:doc.body).append(panel);
 overlayOwners.set(panel,host);
 const nodes=Array.from(svg.querySelectorAll<SVGGElement>('[data-recipe-kind]'));
 const find=(kind:string,id:string)=>nodes.find(n=>n.dataset.recipeKind===kind&&n.dataset.recipeId===id);
 let active:string|undefined,anchor:SVGGElement|undefined,frame=0,animateNext=false;
 const cards=new Map<HTMLElement,string>();
 const hint=doc.createElement('div');hint.hidden=true;hint.style.cssText='position:sticky;bottom:0;padding:5px 2px 0;background:var(--surface,'+theme.action+');font-size:11px;text-align:center';
 const bounds=()=>{
  let left=8,top=8,right=win.innerWidth-8,bottom=win.innerHeight-8;
  for(let e:HTMLElement|null=host;e&&e!==doc.body;e=e.parentElement){
   const r=e.getBoundingClientRect(),style=win.getComputedStyle(e);
   if(e===host||/auto|scroll|hidden|clip/.test(style.overflowX)){left=Math.max(left,r.left+4);right=Math.min(right,r.right-4);}
   if(e===host||/auto|scroll|hidden|clip/.test(style.overflowY)){top=Math.max(top,r.top+4);bottom=Math.min(bottom,r.bottom-4);}
  }
  return {left,top,right,bottom};
 };
 const place=()=>{
  if(!anchor||!host.getClientRects().length||host.hidden||!svg.getClientRects().length){panel.hidden=true;return;}
  const r=anchor.getBoundingClientRect(),v=bounds();
  if(r.bottom<=v.top||r.top>=v.bottom||r.right<=v.left||r.left>=v.right||v.right-v.left<100||v.bottom-v.top<48){panel.hidden=true;return;}
  syncColors();panel.hidden=false;hint.hidden=true;
  const gap=10,wide=Math.min(420,v.right-v.left);
  panel.style.maxWidth=wide+'px';panel.style.maxHeight='none';
  // Prefer above the step, then below; allow a side placement for tall timeline nodes.
  const up=r.top-v.top-gap,down=v.bottom-r.bottom-gap;
  const leftSpace=r.left-v.left-gap,rightSpace=v.right-r.right-gap;
  const preferredHeight=panel.scrollHeight+2;
  let direction:'above'|'below'|'left'|'right'=up>=preferredHeight||up>=down?'above':'below';
  if(Math.max(up,down)<Math.min(preferredHeight,106)&&Math.max(leftSpace,rightSpace)>=152)direction=leftSpace>=rightSpace?'left':'right';
  let room=direction==='above'?up:direction==='below'?down:v.bottom-v.top;
  if(direction==='left'||direction==='right')panel.style.maxWidth=Math.min(wide,direction==='left'?leftSpace:rightSpace)+'px';
  // A very tall action can fill the viewport. Keep the overlay readable at its edge.
  if(room<54)room=Math.min(v.bottom-v.top,Math.max(54,(v.bottom-v.top)*.35));
  panel.style.maxHeight=Math.max(40,room)+'px';
  const w=panel.offsetWidth,h=panel.offsetHeight;
  const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(n,hi));
  let x=(r.left+r.right-w)/2,y=direction==='above'?r.top-h-gap:r.bottom+gap;
  if(direction==='left'||direction==='right'){x=direction==='left'?r.left-w-gap:r.right+gap;y=(r.top+r.bottom-h)/2;}
  panel.style.left=clamp(x,v.left,v.right-w)+'px';panel.style.top=clamp(y,v.top,v.bottom-h)+'px';
  const pinned=interaction.pinned?.kind==='action'&&interaction.pinned.id===active;
  panel.style.pointerEvents=pinned?'auto':'none';
  const overflows=panel.scrollHeight>panel.clientHeight;
  hint.textContent=pinned?'Scroll for more ingredients':'Click the step to view all ingredients';hint.hidden=!overflows;
  panel.tabIndex=pinned&&overflows?0:-1;
  if(animateNext){
   animateNext=false;
   if(!reduced.matches&&typeof panel.animate==='function')for(const [card,id] of cards){
    const origin=find('ingredient',id)?.getBoundingClientRect(),dest=card.getBoundingClientRect();
    // Travel from the original card when visible, otherwise slide down from just above.
    const visible=origin&&origin.bottom>v.top&&origin.top<v.bottom&&origin.right>v.left&&origin.left<v.right;
    const dx=visible?clamp((origin.left+origin.right-dest.left-dest.right)/2,-120,120):0;
    const dy=visible?clamp((origin.top+origin.bottom-dest.top-dest.bottom)/2,-150,0):-18;
    card.animate([{transform:'translate('+dx+'px,'+dy+'px)',opacity:.35},{transform:'translate(0,0)',opacity:1}],{duration:220,easing:'ease-out'});
   }
  }
 };
 const schedule=()=>{win.cancelAnimationFrame(frame);frame=win.requestAnimationFrame(place);};
 function group(title:string,ids:string[]){
  if(!ids.length)return;
  const label=doc.createElement('div');label.textContent=title;label.style.cssText='font-size:11px;font-weight:600;margin:2px 2px 5px';panel.append(label);
  const row=doc.createElement('div');row.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(124px,100%),1fr));gap:5px;margin-bottom:5px';panel.append(row);
  for(const id of ids){
   const ingredient=model.scaledIngredients.find(i=>i.id===id);if(!ingredient)continue;
   const resolved=resolveIngredient(ingredient,model.recipe),card=doc.createElement('div');card.className='rv-graph-ingredient-card';card.dataset.ingredientId=id;
   card.style.cssText='display:flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:5px 7px;border:1px solid '+theme.border+';border-radius:7px;background:'+theme.ingredient+';color:'+theme.text+';overflow-wrap:anywhere';
   if(iconsEnabled(model.recipe,'ingredient')){
    const emoji=(value:string)=>{const span=doc.createElement('span');span.textContent=value;span.setAttribute('aria-hidden','true');span.style.cssText='font-size:23px;width:30px;flex:none;text-align:center';return span;};
    if(resolved.image){const image=doc.createElement('img');image.alt='';image.width=30;image.height=30;image.style.cssText='width:30px;height:30px;object-fit:contain;flex:none';card.append(image);setArtworkSource(image,resolved.image,()=>{if(resolved.fallbackEmoji)image.replaceWith(emoji(resolved.fallbackEmoji));else image.remove();});}
    else if(resolved.emoji)card.append(emoji(resolved.emoji));
   }
   const text=doc.createElement('div');text.style.minWidth='0';
   const name=doc.createElement('strong');name.textContent=resolved.label;name.style.display='block';
   const quantity=doc.createElement('span');quantity.textContent=formatQuantity(ingredient.quantity);text.append(name,quantity);card.append(text);row.append(card);cards.set(card,id);
  }
 }
 const unsubscribe=interaction.subscribe(selection=>{
  const id=selection?.kind==='action'?selection.id:undefined;
  if(id!==active){
   active=id;panel.replaceChildren();cards.clear();anchor=undefined;panel.scrollTop=0;
   const action=model.actions.find(a=>a.id===id);
   if(action&&action.ingredients.length){
    anchor=find('action',action.id);
    const direct=action.ingredients.filter(i=>action.uses.includes(i));
    const carried=action.ingredients.filter(i=>!direct.includes(i));
    panel.style.width=Math.min(420,Math.max(145,18+Math.min(3,Math.max(direct.length,carried.length))*128))+'px';
    panel.setAttribute('aria-label','Ingredients for '+action.label);
    group('Used in this step',direct);group('From previous steps',carried);panel.append(hint);
    animateNext=true;
   }
  }
  place();
 });
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){const target=anchor;target?.focus();interaction.select(null);}};
 panel.addEventListener('keydown',key);
 const scroll=(event:Event)=>{if(!(event.target instanceof Node)||!panel.contains(event.target))schedule();};
 win.addEventListener('scroll',scroll,true);win.addEventListener('resize',schedule);win.visualViewport?.addEventListener('resize',schedule);
 return ()=>{unsubscribe();win.cancelAnimationFrame(frame);win.removeEventListener('scroll',scroll,true);win.removeEventListener('resize',schedule);win.visualViewport?.removeEventListener('resize',schedule);overlayOwners.delete(panel);panel.remove();};
}
