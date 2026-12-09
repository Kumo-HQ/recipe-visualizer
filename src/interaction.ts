export type Selection={kind:'ingredient'|'action';id:string}|null;
const same=(a:Selection,b:Selection)=>a?.kind===b?.kind&&a?.id===b?.id;
export function createInteraction(){
 let pinned:Selection=null,hovered:Selection=null;const listeners=new Set<(s:Selection)=>void>();
 const notify=()=>{for(const fn of listeners)fn(pinned??hovered);};
 return {get selection(){return pinned??hovered;},get pinned(){return pinned;},select(s:Selection){pinned=s;hovered=null;notify();},hover(s:Selection){hovered=s;notify();},toggle(s:Selection){pinned=same(pinned,s)?null:s;notify();},subscribe(fn:(s:Selection)=>void){listeners.add(fn);fn(pinned??hovered);return ()=>{listeners.delete(fn);};}};
}
export type Interaction=ReturnType<typeof createInteraction>;
export function markNode(node:Element,kind:'ingredient'|'action',id:string,ingredients:string[],label:string){
 node.setAttribute('data-recipe-kind',kind);node.setAttribute('data-recipe-id',id);node.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));node.setAttribute('tabindex','0');node.setAttribute('role','button');node.setAttribute('aria-label',label);node.setAttribute('aria-pressed','false');(node as HTMLElement|SVGElement).style.cursor='pointer';
}
export function bindInteraction(root:Element,interaction:Interaction){
 const nodes=Array.from(root.querySelectorAll('[data-recipe-kind]'));
 const edges=Array.from(root.querySelectorAll('[data-recipe-edge]'));
 for(const node of nodes){const style=(node as HTMLElement|SVGElement).style;style.transition='opacity 140ms ease, transform 140ms ease, filter 140ms ease';style.transformOrigin='center';style.transformBox='fill-box';}
 for(const edge of edges)(edge as SVGElement).style.transition='opacity 140ms ease, stroke-width 140ms ease';
 const unsubscribe=interaction.subscribe(s=>{
 for(const node of [...nodes,...edges]){
 const exact=node.getAttribute('data-recipe-kind')===s?.kind&&node.getAttribute('data-recipe-id')===s?.id;
 const match=!s||exact||(s.kind==='ingredient'&&JSON.parse(node.getAttribute('data-recipe-ingredients')??'[]').includes(s.id))||(s.kind==='action'&&node.getAttribute('data-recipe-edge')===s.id);
 const style=(node as HTMLElement|SVGElement).style;style.opacity=match?'1':'.22';
 if(nodes.includes(node)){const active=!!s&&match;style.transform=active?'scale(1.04)':'';style.filter=active?'drop-shadow(0 0 2px #0d9488)':'';node.setAttribute('aria-pressed',String(node.getAttribute('data-recipe-kind')===interaction.pinned?.kind&&node.getAttribute('data-recipe-id')===interaction.pinned?.id));}
 else style.strokeWidth=s&&match?'2.6':'';
 }
 });
 function target(value:EventTarget|null){const node=value instanceof Element?value.closest('[data-recipe-kind]'):null;return node&&root.contains(node)?node:null;}
 function selection(node:Element):Selection{return {kind:node.getAttribute('data-recipe-kind') as 'ingredient'|'action',id:node.getAttribute('data-recipe-id')!};}
 function activate(event:Event){const node=target(event.target);if(node)interaction.toggle(selection(node));}
 function over(event:Event){const e=event as PointerEvent;if(e.pointerType==='touch')return;const node=target(e.target);if(node&&node!==target(e.relatedTarget))interaction.hover(selection(node));}
 function out(event:Event){const e=event as PointerEvent;if(e.pointerType==='touch')return;const node=target(e.target);const next=target(e.relatedTarget);if(node&&node!==next)interaction.hover(next?selection(next):null);}
 function key(event:Event){const e=event as KeyboardEvent;if((e.key==='Enter'||e.key===' ')&&target(e.target)){e.preventDefault();activate(e);}else if(e.key==='Escape')interaction.select(null);}
 root.addEventListener('click',activate);root.addEventListener('keydown',key);root.addEventListener('pointerover',over);root.addEventListener('pointerout',out);
 return ()=>{unsubscribe();root.removeEventListener('click',activate);root.removeEventListener('keydown',key);root.removeEventListener('pointerover',over);root.removeEventListener('pointerout',out);};
}
