import {loadPublicCatalog} from './catalog-preview';
import {mountGantt} from './gantt';
import type {GanttLayout} from './gantt';
import {compute} from './core';
import type {Recipe,IconMode} from './schema';
import {servingStepper} from './serving-stepper';
import {table} from './table';
import {createInteraction,bindInteraction} from './interaction';
import {mountDetails,mountResponsiveGraph} from './responsive-graph';
export type RecipeView='table'|'graph'|'timeline'|'gantt';
export type GraphLayout='compact'|'timeline';
export interface RecipeViewState{view:RecipeView;icons:IconMode;servings:number;ganttLayout:GanttLayout;graphLayout:GraphLayout}
export function createRecipeController(recipe:Recipe,initial:Partial<RecipeViewState>={}){
 const adjustable=recipe.servings?.mode==='adjustable';
 let state:RecipeViewState={view:'table',graphLayout:'compact',ganttLayout:'inline',icons:recipe.iconMode??(recipe.showIcons===false?'none':'all'),servings:recipe.servings?.mode==='adjustable'?recipe.servings.base:1,...initial};
 if(state.view==='timeline'){state.view='graph';state.graphLayout='timeline';}
 const listeners=new Set<(s:RecipeViewState)=>void>();
 function set(patch:Partial<RecipeViewState>){const next={...state,...patch};if(next.view==='timeline'){next.view='graph';next.graphLayout='timeline';}if(!['table','graph','timeline','gantt'].includes(next.view)||!['all','ingredients','steps','none'].includes(next.icons)||!['inline','overview','lanes'].includes(next.ganttLayout)||!['compact','timeline'].includes(next.graphLayout)||!Number.isFinite(next.servings)||next.servings<=0)throw Error('Invalid visualization settings');state=next;for(const fn of listeners)fn({...state});}
 function subscribe(fn:(s:RecipeViewState)=>void){listeners.add(fn);fn({...state});return ()=>{listeners.delete(fn);};}
 return {recipe,adjustable,get state(){return {...state};},set,subscribe};
}
export type RecipeController=ReturnType<typeof createRecipeController>;
function selector<T extends string>(controller:RecipeController,label:string,options:readonly T[],read:(s:RecipeViewState)=>T,write:(v:T)=>void){const element=document.createElement('div');element.className='rv-control-group';element.setAttribute('role','group');element.setAttribute('aria-label',label);element.style.cssText='display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center';const buttons=options.map(v=>{const b=document.createElement('button');b.type='button';b.textContent=v[0].toUpperCase()+v.slice(1);b.onclick=()=>write(v);element.append(b);return b;});const dispose=controller.subscribe(s=>buttons.forEach((b,i)=>{const active=options[i]===read(s);b.setAttribute('aria-pressed',String(active));b.style.cssText='font:inherit;padding:8px 12px;border:1px solid var(--rv-stepper-border,#94a3b8);border-radius:8px;cursor:pointer;background:'+(active?'var(--rv-control-active,#dbeafe)':'transparent')+';color:'+(active?'var(--rv-control-active-text,#172554)':'inherit');}));return {element,dispose};}
export function viewSwitcher(c:RecipeController){return selector(c,'Visualization',['table','graph','gantt'] as const,s=>s.view==='timeline'?'graph':s.view,v=>c.set({view:v}));}
export function iconSwitcher(c:RecipeController){return selector(c,'Icons',['all','ingredients','steps','none'] as const,s=>s.icons,v=>c.set({icons:v}));}
/** The embed toolbar is opt-in; icon rendering is controlled separately by the recipe. */
export function embedIconControls(c:RecipeController,params?:Pick<URLSearchParams,'get'>){
 return params?.get('iconControls')==='true'?iconSwitcher(c):null;
}
export function servingControl(c:RecipeController){const stepper=servingStepper({value:c.state.servings,onChange:servings=>c.set({servings})});stepper.element.hidden=!c.adjustable;if(!c.adjustable)stepper.element.style.display='none';const dispose=c.subscribe(s=>stepper.setValue(s.servings));return {element:stepper.element,dispose};}
export function mountRecipeView(host:HTMLElement,c:RecipeController){const interaction=createInteraction();let cleanup=()=>{};const unsubscribe=c.subscribe(s=>{cleanup();interaction.select(null);host.replaceChildren();const recipe={...c.recipe,iconMode:s.icons};const m=c.adjustable?compute(recipe,s.servings):compute(recipe);if(s.view==='table'){const t=table(m);host.append(t);const d=mountDetails(host,m,interaction);const u=bindInteraction(t,interaction,{actions:m.actions});cleanup=()=>{d.dispose();u();};}else if(s.view==='gantt')cleanup=mountGantt(host,m,s.ganttLayout,interaction);else cleanup=mountResponsiveGraph(host,m,s.graphLayout==='timeline',interaction);});let disposed=false;void loadPublicCatalog(c.recipe).then(()=>{if(!disposed)c.set({});});return ()=>{disposed=true;unsubscribe();cleanup();host.replaceChildren();};}

export function ganttLayoutSwitcher(c:RecipeController){const control=selector(c,'Gantt layout',['inline','overview','lanes'] as const,s=>s.ganttLayout,v=>c.set({ganttLayout:v}));const unsub=c.subscribe(s=>{control.element.style.display=s.view==='gantt'?'inline-flex':'none';});return {element:control.element,dispose:()=>{unsub();control.dispose();}};}

function layoutControl<T extends string>(name:string,values:readonly T[],labels:string[],onChange:(layout:T)=>void,initial:T){
 const element=document.createElement('div');element.className='rv-display-settings';element.style.cssText='display:inline-flex;flex-direction:column;gap:5px;font-size:12px';
 const label=document.createElement('span');label.textContent=name;label.style.lineHeight='16px';const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-label',name);group.className='rv-display-segments';group.style.cssText='display:inline-flex;flex-wrap:nowrap;border:1px solid var(--rv-stepper-border,#94a3b8);border-radius:10px;overflow:hidden;height:38px;box-sizing:border-box';element.append(label,group);
 let value=initial;const buttons=values.map((v,i)=>{const b=document.createElement('button');b.type='button';b.textContent=labels[i];b.style.cssText='font:inherit;font-size:inherit;height:36px;padding:0 8px;margin:0;border:0;border-radius:0;color:inherit;cursor:pointer;white-space:nowrap';b.onclick=()=>{setValue(v);onChange(v);};group.append(b);return b;});
 function setValue(v:T){value=v;buttons.forEach((b,i)=>{const active=values[i]===v;b.setAttribute('aria-pressed',String(active));b.style.background=active?'var(--rv-stepper-border,#94a3b8)':'transparent';});}setValue(initial);return {element,get value(){return value;},setValue};
}
export function ganttLayoutControl(onChange:(layout:GanttLayout)=>void,initial:GanttLayout='inline'){return layoutControl('Gantt layout',['inline','overview','lanes'] as const,['Inline','Overview','Lanes'],onChange,initial);}
export function graphLayoutControl(onChange:(layout:GraphLayout)=>void,initial:GraphLayout='compact'){return layoutControl('Graph layout',['compact','timeline'] as const,['Compact','Timeline'],onChange,initial);}
export function displaySettings(c:RecipeController){const element=document.createElement('div');const g=graphLayoutControl(graphLayout=>c.set({graphLayout}),c.state.graphLayout),a=ganttLayoutControl(ganttLayout=>c.set({ganttLayout}),c.state.ganttLayout);element.append(g.element,a.element);const dispose=c.subscribe(s=>{g.setValue(s.graphLayout);a.setValue(s.ganttLayout);g.element.style.display=s.view==='graph'?'inline-flex':'none';a.element.style.display=s.view==='gantt'?'inline-flex':'none';element.style.display=s.view==='table'?'none':'inline-flex';});return {element,dispose};}
