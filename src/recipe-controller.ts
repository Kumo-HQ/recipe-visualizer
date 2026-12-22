import {loadPublicCatalog} from './catalog-preview';
import {mountGantt} from './gantt';
import type {GanttLayout} from './gantt';
import {compute} from './core';
import {themePresets,type Recipe,type IconMode} from './schema';
import {applyDisplay,legacyDisplay,mergeDisplay,DEFAULT_GRAPH_LAYOUT,DEFAULT_RECIPE_VIEW,GRAPH_LAYOUT_ORDER,RECIPE_VIEW_ORDER,type DisplayConfig,type VersionedDisplay,type RecipeView,type GraphLayout} from './display';
import {servingStepper} from './serving-stepper';
import {table} from './table';
import {createInteraction,bindInteraction} from './interaction';
import {mountDetails,mountResponsiveGraph} from './responsive-graph';
export type {RecipeView,GraphLayout} from './display';
export interface RecipeViewState extends VersionedDisplay{view:RecipeView;icons:IconMode;servings:number;ganttLayout:GanttLayout;graphLayout:GraphLayout}
export function createRecipeController(recipe:Recipe,initial:DisplayConfig={}){
 const adjustable=recipe.servings?.mode==='adjustable';
 const base=():DisplayConfig=>({view:DEFAULT_RECIPE_VIEW,graphLayout:DEFAULT_GRAPH_LAYOUT,ganttLayout:'inline',servings:recipe.servings?.mode==='adjustable'?recipe.servings.base:1,...legacyDisplay(recipe)});
 function normalize(d:DisplayConfig):RecipeViewState{const next=mergeDisplay(base(),d) as RecipeViewState;if(next.view==='timeline'){next.view='graph';next.graphLayout='timeline';}return next;}
 function canonical(d:DisplayConfig):VersionedDisplay{const v=mergeDisplay({},d);if(v.view==='timeline'){v.view='graph';v.graphLayout='timeline';}return v;}
 let overrides=canonical(initial);let state=normalize(overrides);
 const listeners=new Set<(s:RecipeViewState)=>void>();
 function set(patch:DisplayConfig){overrides=canonical(mergeDisplay(overrides,patch));state=normalize(overrides);for(const fn of listeners)fn(structuredClone(state));}
 function setDisplay(display:DisplayConfig){overrides=canonical(display);state=normalize(overrides);for(const fn of listeners)fn(structuredClone(state));}
 function subscribe(fn:(s:RecipeViewState)=>void){listeners.add(fn);fn(structuredClone(state));return ()=>{listeners.delete(fn);};}
 return {recipe,adjustable,get state(){return structuredClone(state);},get display(){return structuredClone(state);},set,setDisplay,subscribe};
}
export type RecipeController=ReturnType<typeof createRecipeController>;
function selector<T extends string>(controller:RecipeController,label:string,options:readonly T[],read:(s:RecipeViewState)=>T,write:(v:T)=>void){const element=document.createElement('div');element.className='rv-control-group';element.setAttribute('role','group');element.setAttribute('aria-label',label);element.style.cssText='display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center';const buttons=options.map(v=>{const b=document.createElement('button');b.type='button';b.textContent=v[0].toUpperCase()+v.slice(1);b.onclick=()=>write(v);element.append(b);return b;});const dispose=controller.subscribe(s=>buttons.forEach((b,i)=>{const active=options[i]===read(s);b.setAttribute('aria-pressed',String(active));b.style.cssText='font:inherit;padding:8px 12px;border:1px solid var(--rv-stepper-border,#94a3b8);border-radius:8px;cursor:pointer;background:'+(active?'var(--rv-control-active,#dbeafe)':'transparent')+';color:'+(active?'var(--rv-control-active-text,#172554)':'inherit');}));return {element,dispose};}
export function viewSwitcher(c:RecipeController){return selector(c,'Visualization',RECIPE_VIEW_ORDER,s=>s.view==='timeline'?'graph':s.view,v=>c.set({view:v}));}
export function iconSwitcher(c:RecipeController){return selector(c,'Icons',['all','ingredients','steps','none'] as const,s=>s.icons,v=>c.set({icons:v}));}
/** The embed toolbar is opt-in; icon rendering is controlled separately by the recipe. */
export function embedIconControls(c:RecipeController,params?:Pick<URLSearchParams,'get'>){
 return (params?.get('iconControls')===null||!params?c.state.controls?.iconSwitcher===true:params.get('iconControls')==='true')?iconSwitcher(c):null;
}
export function servingControl(c:RecipeController){const stepper=servingStepper({value:c.state.servings,onChange:servings=>c.set({servings})});stepper.element.hidden=!c.adjustable;if(!c.adjustable)stepper.element.style.display='none';const dispose=c.subscribe(s=>stepper.setValue(s.servings));return {element:stepper.element,dispose};}
export function mountRecipeView(host:HTMLElement,c:RecipeController,options:{loadCatalog?:boolean}={}){const interaction=createInteraction();let cleanup=()=>{},catalogRefresh=false;const unsubscribe=c.subscribe(s=>{cleanup();if(!catalogRefresh)interaction.select(null);host.replaceChildren();const recipe=applyDisplay(c.recipe,s);const opts={mode:s.interaction,ingredientOverlay:s.ingredientOverlay};const m=c.adjustable?compute(recipe,s.servings):compute(recipe);if(s.view==='table'){const t=table(m);host.append(t);const d=mountDetails(host,m,interaction,opts);const u=bindInteraction(t,interaction,{...opts,actions:m.actions});cleanup=()=>{d.dispose();u();};}else if(s.view==='gantt')cleanup=mountGantt(host,m,s.ganttLayout,interaction,opts);else cleanup=mountResponsiveGraph(host,m,s.graphLayout==='timeline',interaction,opts);});let disposed=false;if(options.loadCatalog!==false)void loadPublicCatalog(c.recipe).then(()=>{if(!disposed){catalogRefresh=true;try{c.set({});}finally{catalogRefresh=false;}}});return ()=>{disposed=true;unsubscribe();cleanup();host.replaceChildren();};}

export function ganttLayoutSwitcher(c:RecipeController){const control=selector(c,'Gantt layout',['inline','overview','lanes'] as const,s=>s.ganttLayout,v=>c.set({ganttLayout:v}));const unsub=c.subscribe(s=>{control.element.style.display=s.view==='gantt'?'inline-flex':'none';});return {element:control.element,dispose:()=>{unsub();control.dispose();}};}

function layoutControl<T extends string>(name:string,values:readonly T[],labels:string[],onChange:(layout:T)=>void,initial:T){
 const element=document.createElement('div');element.className='rv-display-settings';element.style.cssText='display:inline-flex;flex-direction:column;gap:5px;font-size:12px';
 const label=document.createElement('span');label.textContent=name;label.style.lineHeight='16px';const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-label',name);group.className='rv-display-segments';group.style.cssText='display:inline-flex;flex-wrap:nowrap;border:1px solid var(--rv-stepper-border,#94a3b8);border-radius:10px;overflow:hidden;height:38px;box-sizing:border-box';element.append(label,group);
 let value=initial;const buttons=values.map((v,i)=>{const b=document.createElement('button');b.type='button';b.textContent=labels[i];b.style.cssText='font:inherit;font-size:inherit;height:36px;padding:0 8px;margin:0;border:0;border-radius:0;color:inherit;cursor:pointer;white-space:nowrap';b.onclick=()=>{setValue(v);onChange(v);};group.append(b);return b;});
 function setValue(v:T){value=v;buttons.forEach((b,i)=>{const active=values[i]===v;b.setAttribute('aria-pressed',String(active));b.style.background=active?'var(--rv-stepper-border,#94a3b8)':'transparent';});}setValue(initial);return {element,get value(){return value;},setValue};
}
export function ganttLayoutControl(onChange:(layout:GanttLayout)=>void,initial:GanttLayout='inline'){return layoutControl('Gantt layout',['inline','overview','lanes'] as const,['Inline','Overview','Lanes'],onChange,initial);}
export function graphLayoutControl(onChange:(layout:GraphLayout)=>void,initial:GraphLayout=DEFAULT_GRAPH_LAYOUT){return layoutControl('Graph layout',GRAPH_LAYOUT_ORDER,['Timeline','Compact'],onChange,initial);}
export function displaySettings(c:RecipeController){const element=document.createElement('div');const g=graphLayoutControl(graphLayout=>c.set({graphLayout}),c.state.graphLayout),a=ganttLayoutControl(ganttLayout=>c.set({ganttLayout}),c.state.ganttLayout);element.append(g.element,a.element);const dispose=c.subscribe(s=>{g.setValue(s.graphLayout);a.setValue(s.ganttLayout);g.element.style.display=s.view==='graph'?'inline-flex':'none';a.element.style.display=s.view==='gantt'?'inline-flex':'none';element.style.display=s.view==='table'?'none':'inline-flex';});return {element,dispose};}

/** Theme selection updates presentation only. Existing integrations can keep their own selectors. */
export function themeSwitcher(c:RecipeController){return selector(c,'Style',themePresets,s=>s.theme?.preset??'default',preset=>c.set({theme:{preset}}));}
export function artworkStyleSwitcher(c:RecipeController,styles:readonly string[]=['cute-cel']){
 const element=document.createElement('label');element.textContent='Artwork style ';const select=document.createElement('select');select.setAttribute('aria-label','Artwork style');element.append(select);
 const dispose=c.subscribe(s=>{const value=s.artworkStyle??s.ingredientImages?.style??'cute-cel';select.replaceChildren(...[...new Set([...styles,value])].map(v=>new Option(v,v)));select.value=value;});
 select.onchange=()=>c.set({artworkStyle:select.value});return {element,dispose};
}
/** Mount optional host controls according to the separate display configuration. */
export function mountRecipeControls(host:HTMLElement,c:RecipeController,styles?:readonly string[]){
 const items=[['viewSwitcher',viewSwitcher(c)],['displaySettings',displaySettings(c)],['servingControl',servingControl(c)],['iconSwitcher',iconSwitcher(c)],['themeSwitcher',themeSwitcher(c)],['artworkStyleSwitcher',artworkStyleSwitcher(c,styles)]] as const;
 const wrappers=items.map(([key,control])=>{const wrap=document.createElement('span');wrap.append(control.element);host.append(wrap);return {key,wrap,control};});
 const unsub=c.subscribe(s=>{for(const {key,wrap} of wrappers)wrap.hidden=!(s.controls?.[key]??(['viewSwitcher','displaySettings','servingControl'].includes(key)));});
 return ()=>{unsub();for(const {wrap,control} of wrappers){control.dispose();wrap.remove();}};
}
