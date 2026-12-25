export type Selection={kind:'ingredient'|'action';id:string}|null;
export interface InteractionOptions {mode?:'hover-pin'|'hover'|'click'|'none';/** Show nearby ingredient copies in dependency graphs (default true). */ ingredientOverlay?:boolean;highlightScale?:number;dimOpacity?:number;transitionMs?:number;actions?:{id:string;after:string[];ingredients:string[]}[]}
const same=(a:Selection,b:Selection)=>a?.kind===b?.kind&&a?.id===b?.id;
export function createInteraction(){
 let pinned:Selection=null,hovered:Selection=null;const listeners=new Set<(s:Selection)=>void>();
 const notify=()=>{for(const fn of listeners)fn(pinned??hovered);};
 return {get selection(){return pinned??hovered;},get pinned(){return pinned;},select(s:Selection){pinned=s;if(!s)hovered=null;notify();},preview(s:Selection){hovered=s;notify();},toggle(s:Selection){pinned=same(pinned,s)?null:s;notify();},subscribe(fn:(s:Selection)=>void){listeners.add(fn);fn(pinned??hovered);return ()=>{listeners.delete(fn);};}};
}
export type Interaction=ReturnType<typeof createInteraction>;
export function markNode(node:Element,kind:'ingredient'|'action',id:string,ingredients:string[],label:string){
 node.setAttribute('data-recipe-kind',kind);node.setAttribute('data-recipe-id',id);node.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));node.setAttribute('tabindex','0');node.setAttribute('role','button');node.setAttribute('aria-label',label);node.setAttribute('aria-pressed','false');(node as HTMLElement|SVGElement).style.cursor='pointer';
}
export function bindInteraction(root:Element,interaction:Interaction,options:InteractionOptions={}){
 const {mode='hover-pin',highlightScale=1.04,dimOpacity=.22,transitionMs=150}=options;
 const nodes=Array.from(root.querySelectorAll('[data-recipe-kind]'));
 const edges=Array.from(root.querySelectorAll('[data-recipe-edge]'));
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const unsubscribe=interaction.subscribe(s=>{
 if(mode==='none')s=null;
 for(const node of [...nodes,...edges]){
 const action=s?.kind==='action'?options.actions?.find(a=>a.id===s.id):undefined;
 const next=action?options.actions?.filter(a=>a.after.includes(action.id)).map(a=>a.id)??[]:[];
 const exact=node.getAttribute('data-recipe-kind')===s?.kind&&node.getAttribute('data-recipe-id')===s?.id;
 const match=!s||exact||(s.kind==='ingredient'&&JSON.parse(node.getAttribute('data-recipe-ingredients')??'[]').includes(s.id))||(s.kind==='action'&&(node.getAttribute('data-recipe-edge')===s.id||(node.getAttribute('data-recipe-kind')==='ingredient'&&action?.ingredients.includes(node.getAttribute('data-recipe-id')??''))||(node.getAttribute('data-recipe-kind')==='action'&&(next.includes(node.getAttribute('data-recipe-id')??'')||action?.after.includes(node.getAttribute('data-recipe-id')??'')))||(node.getAttribute('data-recipe-from')===s.id)));
 const style=(node as HTMLElement|SVGElement).style;
 const ingredientEdge=node.hasAttribute('data-recipe-edge')&&!node.hasAttribute('data-recipe-from');
 const tableCell=node.tagName.toLowerCase()==='td'||node.tagName.toLowerCase()==='th';
 if(tableCell){style.opacity='1';style.boxShadow=s&&exact?'inset 0 0 0 3px var(--rv-table-highlight,#2563eb)':s&&match?'inset 0 0 0 2px var(--rv-table-highlight,#2563eb)':'';style.filter=s&&!match?'saturate(.45)':'';}else style.opacity=match?'1':String(dimOpacity);
 style.transition=reduced?'none':'opacity '+transitionMs+'ms, transform '+transitionMs+'ms';
 if(nodes.includes(node)){if(highlightScale!==1&&!tableCell){style.transformBox='fill-box';style.transformOrigin='center';style.transform=s&&match?'scale('+highlightScale+')':'';}else style.transform='';node.setAttribute('aria-pressed',String(interaction.pinned!==null&&node.getAttribute('data-recipe-kind')===interaction.pinned.kind&&node.getAttribute('data-recipe-id')===interaction.pinned.id));}
 else {const timelineIngredient=ingredientEdge&&root.hasAttribute('data-recipe-ingredient-focus');style.strokeWidth=s&&match?'2.5':timelineIngredient?'1.5':ingredientEdge?'1':'1.8';if(timelineIngredient)style.strokeOpacity='1';}
 }
 });
 const locate=(target:EventTarget|null)=>{const node=target instanceof Element?target.closest('[data-recipe-kind]'):null;return node&&root.contains(node)?node:null;};
 const read=(node:Element):Selection=>({kind:node.getAttribute('data-recipe-kind') as 'ingredient'|'action',id:node.getAttribute('data-recipe-id')!});
 const hover=mode==='hover'||mode==='hover-pin',click=mode==='click'||mode==='hover-pin';
 function over(event:Event){const e=event as PointerEvent;if(!hover||e.pointerType==='touch')return;const node=locate(e.target);if(node&&node!==locate(e.relatedTarget))interaction.preview(read(node));}
 function out(event:Event){const e=event as PointerEvent;if(!hover||e.pointerType==='touch')return;const node=locate(e.target);if(node&&node!==locate(e.relatedTarget))interaction.preview(null);}
 function activate(event:Event){const node=locate(event.target);if(node&&click){if(touchInput)interaction.preview(null);interaction.toggle(read(node));}}
 function key(event:Event){touchInput=false;const e=event as KeyboardEvent;if(e.key==='Escape')interaction.select(null);else if((e.key==='Enter'||e.key===' ')&&locate(e.target)&&mode!=='none'){e.preventDefault();if(click)activate(e);else interaction.preview(read(locate(e.target)!));}}
 let touchInput=false;
 function pointerDown(event:Event){touchInput=(event as PointerEvent).pointerType==='touch';if(touchInput)interaction.preview(null);}
 function focus(event:Event){const node=locate(event.target);if(hover&&node&&(!touchInput||node.matches(':focus-visible')))interaction.preview(read(node));}
 function blur(event:Event){if(hover&&locate(event.target))interaction.preview(null);}
 root.addEventListener('pointerdown',pointerDown);root.addEventListener('pointerover',over);root.addEventListener('pointerout',out);root.addEventListener('click',activate);root.addEventListener('keydown',key);root.addEventListener('focusin',focus);root.addEventListener('focusout',blur);
 if(mode==='none')for(const node of nodes){node.removeAttribute('tabindex');node.removeAttribute('role');node.removeAttribute('aria-pressed');(node as HTMLElement|SVGElement).style.cursor='default';}
 return ()=>{unsubscribe();root.removeEventListener('pointerdown',pointerDown);root.removeEventListener('pointerover',over);root.removeEventListener('pointerout',out);root.removeEventListener('click',activate);root.removeEventListener('keydown',key);root.removeEventListener('focusin',focus);root.removeEventListener('focusout',blur);};
}
