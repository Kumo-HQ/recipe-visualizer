import {normalizeRecipe,scaleIngredients} from './schema.ts';
import type {Recipe,Action} from './schema.ts';
export type {Recipe,Action,Ingredient,OvernightRest} from './schema.ts';
export function compute(input: Recipe, targetServings?:number) {
  const recipe=normalizeRecipe(input);
  const scaledIngredients=scaleIngredients(recipe,targetServings);
  const actions = new Map(recipe.actions.map(a => [a.id,a]));
  const ingredients = new Map(recipe.ingredients.map(i => [i.id,i]));
  if (actions.size !== recipe.actions.length || ingredients.size !== recipe.ingredients.length) throw Error("Duplicate IDs");
  const visiting = new Set<string>(), done = new Set<string>(), order: Action[] = [];
  const flow = new Map<string,Set<string>>();
  const weightMemo = new Map<string,number>();
  function weight(id:string,seen=new Set<string>()):number { if(seen.has(id)) throw Error('Circular dependency: '+id); const cached=weightMemo.get(id); if(cached!==undefined)return cached; const a=actions.get(id);if(!a)throw Error('Unknown action: '+id); const next=new Set(seen).add(id); const w=(a.rest?.minMinutes??a.duration)+Math.max(0,...a.after.map(p=>weight(p,next)));weightMemo.set(id,w);return w; }
  const compare=(a:string,b:string)=>weight(b)-weight(a)||(a<b?-1:a>b?1:0);
  function visit(id:string) {
    if (visiting.has(id)) throw Error("Circular dependency: "+id);
    if (done.has(id)) return;
    const a = actions.get(id);
    if (!a) throw Error("Unknown action: "+id);
    if (!Number.isFinite(a.duration) || a.duration < 0) throw Error("Invalid duration: "+id);
    visiting.add(id);
    const carried = new Set<string>();
    for (const p of [...a.after].sort(compare)) { visit(p); for (const i of flow.get(p)!) carried.add(i); }
    for (const i of [...a.uses].sort()) { if (!ingredients.has(i)) throw Error("Unknown ingredient: "+i); carried.add(i); }
    flow.set(id,carried); visiting.delete(id); done.add(id); order.push(a);
  }
  visit(recipe.final);
  if (order.length !== actions.size) throw Error("Actions disconnected from final");
  const {start,end,origin}=schedule(order,recipe.final,a=>a.rest?.minMinutes??a.duration);
  const ingredientOrder = [...flow.get(recipe.final)!];
  return {recipe, scaledIngredients, servings:recipe.servings.mode==='adjustable'?(targetServings??recipe.servings.base):undefined, ingredientOrder, actions: order.map(a => {
    const inherited = new Set(a.after.flatMap(p=>[...flow.get(p)!]));
    return {...a,after:[...a.after].sort(compare),uses:[...a.uses].sort(),start:start.get(a.id)!-origin,end:end.get(a.id)!-origin,ingredients:[...flow.get(a.id)!],direct:[...a.uses].sort().filter(i=>!inherited.has(i))};
  })};
}
/** Backward schedule for the DAG. Minimum rest times produce a lower bound, not a countdown. */
function schedule(order:readonly Action[],final:string,duration:(action:Action)=>number){
  const end=new Map<string,number>([[final,0]]),start=new Map<string,number>();
  for(const a of [...order].reverse()){
    const s=end.get(a.id)!-duration(a);
    start.set(a.id,s);
    for(const p of a.after)end.set(p,Math.min(end.get(p)??Infinity,s));
  }
  return {start,end,origin:Math.min(...start.values())};
}

/** Layout coordinates only. A break never changes serialized duration or starts a timer. */
export function displaySchedule(model:ComputedRecipe){
  if(!model.actions.some(a=>a.rest))return {actions:model.actions.map(a=>({...a,span:a.duration})),hasBreaks:false};
  const span=(a:Action)=>a.rest?10:a.duration;
  const {start,end,origin}=schedule(model.actions,model.recipe.final,span);
  return {actions:model.actions.map(a=>({...a,span:span(a),start:start.get(a.id)!-origin,end:end.get(a.id)!-origin})),hasBreaks:true};
}
export function overnightLabel(action:Pick<Action,'rest'|'duration'>){
  if(!action.rest)return '';
  const duration=action.rest.minMinutes??action.duration;
  if(!duration)return 'Overnight';
  const amount=duration%60===0?duration/60+' h':duration+' min';
  return 'Overnight · '+(action.rest.minMinutes?'≥ ':'')+amount;
}
export type ComputedRecipe = ReturnType<typeof compute>;
/** Audit the canonical engine's model; useful for agents before publishing a newly authored recipe. */
export function auditRecipe(input:unknown){
 const recipe=normalizeRecipe(input),model=compute(recipe);
 const unusedIngredients=recipe.ingredients.filter(i=>!model.ingredientOrder.includes(i.id)).map(i=>i.id);
 return {recipe,actionCount:model.actions.length,ingredientCount:recipe.ingredients.length,usedIngredientCount:model.ingredientOrder.length,unusedIngredients,zeroDurationActions:model.actions.filter(a=>a.duration===0&&!a.rest).map(a=>a.id)};
}
/** Legacy import accepts unused optional entries; authoring agents should enable strict coverage. */
export function validateRecipe(input:unknown,options:{requireAllIngredients?:boolean}={}){
 const audit=auditRecipe(input);
 if(options.requireAllIngredients&&audit.unusedIngredients.length)throw Error('Unused ingredient: '+audit.unusedIngredients.join(', '));
 return audit.recipe;
}
export function importRecipe(json:string){return validateRecipe(JSON.parse(json));}
export function exportRecipe(recipe:Recipe){return JSON.stringify(validateRecipe(recipe),null,2);}
