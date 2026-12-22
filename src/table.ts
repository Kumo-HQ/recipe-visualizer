import {displaySchedule,overnightLabel} from './core';
import {setArtworkSource} from './catalog-source';
import {resolveTheme} from './schema';
import {resolveStepArt} from './technique-catalog';
import {resolveIngredient} from './ingredient-catalog';
import {markNode} from './interaction';
import {formatQuantity,iconsEnabled} from './schema';
import type {ComputedRecipe} from './core';
type TableAction = ReturnType<typeof displaySchedule>['actions'][number];

function appendStepArt(host:HTMLElement, action:TableAction) {
 void resolveStepArt(action).then(entries=>{const art=document.createElement('div');art.style.cssText='display:flex;justify-content:center;gap:4px';for(const v of entries){if(v.url){const img=document.createElement('img');img.alt=v.label;img.style.cssText='width:32px;height:32px;flex:none;object-fit:contain';art.append(img);setArtworkSource(img,v.url,()=>{if(!v.fallbackEmoji){img.remove();return;}const e=document.createElement("span");e.textContent=v.fallbackEmoji;e.style.fontSize="24px";img.replaceWith(e);});}else if(v.emoji){const e=document.createElement('span');e.textContent=v.emoji;e.style.fontSize='24px';art.append(e);}}if(art.childElementCount)host.prepend(art);});
}

/** Group point-in-time steps without inventing width or reordering dependencies. */
export function tableTimeline(model:ComputedRecipe) {
 const {actions,hasBreaks}=displaySchedule(model);
 const times=[...new Set(actions.flatMap(a=>[a.start,a.end]))].sort((a,b)=>a-b);
 const milestones=new Map<number,TableAction[]>();
 for(const action of actions) {
  if(action.rest||action.start!==action.end)continue;
  const atTime=milestones.get(action.start)??[];
  atTime.push(action);
  milestones.set(action.start,atTime);
 }
 const columns=times.map((start,i)=>({start,end:times[i+1]??start,steps:milestones.get(start)??[]}));
 return {actions,hasBreaks,columns};
}

export function table(model:ComputedRecipe):HTMLTableElement {
 const t=document.createElement('table'); t.className='recipe-table';t.style.borderCollapse='collapse';
 const h=t.createTHead().insertRow(); const heading=document.createElement('th');heading.textContent='Ingredient';heading.style.border='2px solid var(--rv-table-border, #64748b)';h.append(heading);
 const {actions,hasBreaks,columns:timeline}=tableTimeline(model);
 // An instantaneous action needs a real display column, not an invented
 // duration. Ingredient rows can then refer to each zero-minute action just
 // like a timed step, including multiple dependent milestones at one time.
 const columns=timeline.flatMap(c=>[
  ...c.steps.map(point=>({start:c.start,end:c.start,steps:[point],point})),
  ...(c.end>c.start||!c.steps.length?[{start:c.start,end:c.end,steps:[],point:undefined}]:[]),
 ]);
 const theme=resolveTheme(model.recipe);const themed=!!model.recipe.theme; if(themed)t.style.setProperty('--rv-table-border',theme.border);
 for(const [index,c] of columns.entries()){const th=document.createElement('th');th.textContent=hasBreaks?'Phase '+(index+1):c.start===c.end?c.start+' min':c.start+'–'+c.end+' min';th.style.border='2px solid var(--rv-table-border, #64748b)';h.append(th);}
 const body=t.createTBody();const ids=model.ingredientOrder;
 const laneActions=actions.filter(a=>a.start!==a.end);
 const rows=ids.map(id=>{const row=body.insertRow();const ingredient=model.scaledIngredients.find(i=>i.id===id);const cell=row.insertCell();cell.style.border='2px solid var(--rv-table-border, #64748b)';const d=ingredient?resolveIngredient(ingredient,model.recipe):undefined;const label=d?.label??id;const wrap=document.createElement('div');wrap.style.cssText='display:flex;align-items:center;gap:8px;text-align:left;min-width:120px';if(iconsEnabled(model.recipe,'ingredient')&&d?.image){const img=document.createElement('img');img.alt='';img.width=44;img.height=44;img.style.cssText='width:44px;height:44px;min-width:44px;max-width:44px;min-height:44px;max-height:44px;flex:0 0 44px;object-fit:contain;object-position:center';wrap.append(img);setArtworkSource(img,d.image,()=>{if(!d.fallbackEmoji){img.remove();return;}const art=document.createElement('span');art.textContent=d.fallbackEmoji;art.style.cssText='width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;font-size:26px';img.replaceWith(art);});}else if(iconsEnabled(model.recipe,'ingredient')&&d?.emoji){const art=document.createElement('span');art.textContent=d.emoji;art.style.cssText='width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;font-size:26px';wrap.append(art);}const info=document.createElement('div');const name=document.createElement('strong');name.textContent=label;info.append(name);const qty=document.createElement('div');qty.textContent=formatQuantity(ingredient?.quantity);info.append(qty);if(model.recipe.ingredientDetails?.enabled!==false&&model.recipe.ingredientDetails?.showNutrition!==false){const n=d?.nutrition;const nutrition=document.createElement('small');nutrition.style.cssText='display:block;opacity:.8;line-height:1.4';nutrition.textContent=n?['Per '+n.basis.amount+' '+n.basis.unit,n.energyKcal!==undefined?n.energyKcal+' kcal':null,n.proteinG!==undefined?'P '+n.proteinG+' g':null,n.fatG!==undefined?'F '+n.fatG+' g':null,n.carbohydrateG!==undefined?'C '+n.carbohydrateG+' g':null].filter(Boolean).join(' · '):'Nutrition unavailable';if(n?.source)nutrition.title=n.source;info.append(nutrition);}wrap.append(info);if(themed){cell.style.backgroundColor=theme.ingredient;cell.style.color=theme.text;}cell.append(wrap);markNode(cell,'ingredient',id,[id],label);return row;});
 const states=ids.map(id=>{
 let last:TableAction|undefined;
 return columns.map(c=>{
  if(c.point){
   const active=c.point.ingredients.includes(id);
   if(active)last=c.point;
   const a=active?c.point:last;
   return {key:a?.id??'',active,label:a?.label??'',note:a?.note};
  }
  const candidates=laneActions.filter(a=>a.ingredients.includes(id)&&a.start<=c.start);
  const active=candidates.filter(a=>a.end>c.start);
  const a=active.at(-1)??last??candidates.at(-1);
  if(a)last=a;
  return {key:a?.id??'',active:!!a&&active.includes(a),label:a?.label??'',note:a?.note};
 });
 });
 // Only ingredient-free milestones need a separate lane. Linked zero-minute
 // actions already appear in the ingredient rows, so do not duplicate them.
 if(columns.some(c=>c.steps.some(action=>action.ingredients.length===0))){
  const row=body.insertRow();
  const title=document.createElement('th');title.scope='row';title.textContent='Other steps';
  title.style.border='2px solid var(--rv-table-border, #64748b)';row.append(title);
  for(const column of columns){
   const cell=row.insertCell();cell.style.border='2px solid var(--rv-table-border, #64748b)';
   for(const action of column.steps.filter(action=>action.ingredients.length===0)){
    const step=document.createElement('div');
    step.style.cssText='background:#d1fae5;color:#064e3b;border-radius:6px;padding:6px 8px;margin:4px 0';
    if(themed){step.style.backgroundColor=action.id===model.recipe.final?theme.final:theme.action;step.style.color=theme.text;}
    step.textContent=action.label+(action.note?' · '+action.note:'');
    markNode(step,'action',action.id,action.ingredients,action.label);
    if(iconsEnabled(model.recipe,'action'))appendStepArt(step,action);
    cell.append(step);
   }
  }
 }
 // Dedicated rows keep rests visible even in recipes without an ingredient lane.
 for(const a of actions.filter(a=>a.rest)){
  const row=body.insertRow();row.dataset.recipeRest='overnight';
  const title=document.createElement('th');title.scope='row';title.textContent=a.rest?.label??a.label;
  title.style.border='2px solid var(--rv-table-border, #64748b)';row.append(title);
  const start=columns.findIndex(c=>c.start===a.start&&c.end>c.start),end=columns.findIndex(c=>c.start===a.end);
  const blank=(n:number)=>{if(n>0){const cell=row.insertCell();cell.colSpan=n;}};
  blank(start);
  const cell=row.insertCell();cell.className='active';cell.colSpan=end-start;
  cell.style.border='2px dashed var(--rv-table-border, #64748b)';
  const label=overnightLabel(a);cell.textContent=label;
  if(a.note)cell.append(' · '+a.note);
  markNode(cell,'action',a.id,a.ingredients,label);
  blank(columns.length-end);
 }
 const used=ids.map(()=>columns.map(()=>false));
 for(let i=0;i<rows.length;i++)for(let c=0;c<columns.length;c++){
 if(used[i][c])continue;
 const s=states[i][c];
 const matches=(r:number,k:number)=>!used[r][k]&&states[r][k].key===s.key&&states[r][k].active===s.active;
 let w=1,h=1;
 if(s.key){while(c+w<columns.length&&matches(i,c+w))w++;
 while(i+h<rows.length&&Array.from({length:w},(_,k)=>matches(i+h,c+k)).every(Boolean))h++;}
 for(let r=i;r<i+h;r++)for(let k=c;k<c+w;k++)used[r][k]=true;
 const cell=rows[i].insertCell();cell.rowSpan=h;cell.colSpan=w;
 cell.style.border='2px solid var(--rv-table-border, #64748b)';
 if(s.key){markNode(cell,'action',s.key,ids.slice(i,i+h),s.label);cell.className=s.active?'active':'carried';if(!themed){cell.style.backgroundColor=s.active?'#d1fae5':'#e2e8f0';cell.style.color=s.active?'#064e3b':'#334155';}if(themed){cell.style.backgroundColor=s.key===model.recipe.final?theme.final:s.active?theme.action:theme.ingredient;cell.style.color=theme.text;cell.style.boxShadow=s.active?'inset 0 3px '+theme.palette[Math.max(0,actions.findIndex(a=>a.id===s.key))%theme.palette.length]:'';}cell.textContent=s.active?s.label+(s.note?' · '+s.note:''):'↪';if(s.active&&iconsEnabled(model.recipe,'action')){const action=actions.find(a=>a.id===s.key);if(action)appendStepArt(cell,action);} }
 }
 return t;
}
