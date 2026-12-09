export type Selection={kind:'ingredient'|'action';id:string}|null;
export function createInteraction(){
 let selected:Selection=null;const listeners=new Set<(s:Selection)=>void>();
 return {get selection(){return selected;},select(s:Selection){selected=s;for(const fn of listeners)fn(s);},subscribe(fn:(s:Selection)=>void){listeners.add(fn);fn(selected);return ()=>{listeners.delete(fn);};}};
}
export type Interaction=ReturnType<typeof createInteraction>;
export function markNode(node:Element,kind:'ingredient'|'action',id:string,ingredients:string[],label:string){
 node.setAttribute('data-recipe-kind',kind);node.setAttribute('data-recipe-id',id);node.setAttribute('data-recipe-ingredients',JSON.stringify(ingredients));node.setAttribute('tabindex','0');node.setAttribute('role','button');node.setAttribute('aria-label',label);node.setAttribute('aria-pressed','false');(node as HTMLElement|SVGElement).style.cursor='pointer';
}
export function bindInteraction(root:Element,interaction:Interaction){
 const nodes=Array.from(root.querySelectorAll('[data-recipe-kind]'));
 const edges=Array.from(root.querySelectorAll('[data-recipe-edge]'));
 const unsubscribe=interaction.subscribe(s=>{
 for(const node of [...nodes,...edges]){
 const exact=node.getAttribute('data-recipe-kind')===s?.kind&&node.getAttribute('data-recipe-id')===s?.id;
 const match=!s||exact||(s.kind==='ingredient'&&JSON.parse(node.getAttribute('data-recipe-ingredients')??'[]').includes(s.id))||(s.kind==='action'&&node.getAttribute('data-recipe-edge')===s.id);
 (node as HTMLElement|SVGElement).style.opacity=match?'1':'.22';
 if(nodes.includes(node))node.setAttribute('aria-pressed',String(exact));
 }
 });
 function activate(event:Event){const node=(event.target as Element).closest('[data-recipe-kind]');if(!node||!root.contains(node))return;const kind=node.getAttribute('data-recipe-kind') as 'ingredient'|'action';const id=node.getAttribute('data-recipe-id')!;const old=interaction.selection;interaction.select(old?.kind===kind&&old.id===id?null:{kind,id});}
 function key(event:Event){const e=event as KeyboardEvent;if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e);}else if(e.key==='Escape')interaction.select(null);}
 root.addEventListener('click',activate);root.addEventListener('keydown',key);
 return ()=>{unsubscribe();root.removeEventListener('click',activate);root.removeEventListener('keydown',key);};
}
