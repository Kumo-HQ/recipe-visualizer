import {markNode} from './interaction';
import {formatQuantity} from './schema';
import type {ComputedRecipe} from './core';
export function table(model:ComputedRecipe):HTMLTableElement {
 const t=document.createElement('table'); t.className='recipe-table';
 const h=t.createTHead().insertRow(); const heading=document.createElement('th');heading.textContent='材料';h.append(heading);
 const actions=model.actions;
 const times=[...new Set(actions.flatMap(a=>[a.start,a.end]))].sort((a,b)=>a-b);
 const intervals=times.slice(0,-1).map((start,i)=>({start,end:times[i+1]}));
 const finish=times[times.length-1];
 const columns=[...intervals,{start:finish,end:finish}];
 for(const c of columns){const th=document.createElement('th');th.textContent=c.start===c.end?c.start+' min':c.start+'–'+c.end+' min';h.append(th);}
 const body=t.createTBody();const ids=model.ingredientOrder;
 const rows=ids.map(id=>{const row=body.insertRow();const ingredient=model.scaledIngredients.find(i=>i.id===id);const cell=row.insertCell();cell.textContent=[ingredient?.label??id,formatQuantity(ingredient?.quantity)].filter(Boolean).join(' · ');markNode(cell,'ingredient',id,[id],cell.textContent);return row;});
 for(const c of columns){
 const states=ids.map(id=>{
 const candidates=actions.filter(a=>a.ingredients.includes(id)&&a.start<=c.start);
 const active=candidates.filter(a=>a.end>c.start||(a.start===c.start&&a.end===c.start));
 const a=active.at(-1)??candidates.at(-1);
 return {key:a?.id??'',active:!!a&&active.includes(a),label:a?.label??'',note:a?.note};
 });
 let i=0;while(i<rows.length){const s=states[i];let j=i+1;while(s.key&&j<rows.length&&states[j].key===s.key&&states[j].active===s.active)j++;
 const cell=rows[i].insertCell();cell.rowSpan=j-i;
 if(s.key){markNode(cell,'action',s.key,ids.slice(i,j),s.label);cell.className=s.active?'active':'carried';cell.textContent=s.active?s.label+(s.note?' · '+s.note:''):'↪';}
 i=j;
 }
 }
 return t;
}
