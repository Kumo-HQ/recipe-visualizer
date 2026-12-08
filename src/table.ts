import type {ComputedRecipe} from './core';
export function table(model:ComputedRecipe):HTMLTableElement {
 const t=document.createElement('table'); t.className='recipe-table';
 const header=t.createTHead(); const h=header.insertRow(); h.insertCell().textContent='材料';
 const actions=[...model.actions].sort((a,b)=>a.start-b.start||a.end-b.end);
 for(const a of actions){const c=h.insertCell();c.textContent=a.label+' · '+a.start+'–'+a.end+' min';}
 const body=t.createTBody(); const rows=model.ingredientOrder.map(id=>{const r=body.insertRow();r.insertCell().textContent=model.recipe.ingredients.find(i=>i.id===id)?.label??id;return r;});
 const entered=new Set<string>(); const groups=new Map<string,string>();
 for(const a of actions){
 for(const id of a.ingredients){entered.add(id);groups.set(id,a.id);}
 let i=0;while(i<rows.length){const id=model.ingredientOrder[i];const group=groups.get(id);let j=i+1;
 if(group)while(j<rows.length&&groups.get(model.ingredientOrder[j])===group)j++;
 const c=rows[i].insertCell();c.rowSpan=j-i;
 if(group){c.className=group===a.id?'active':'carried';c.textContent=group===a.id?a.label+(a.note?' · '+a.note:''):'↪';}
 i=j;
 }
 }
 return t;
}
