import {normalizeRecipe,scaleIngredients} from './schema';
import type {Recipe,Action} from './schema';
export type {Recipe,Action,Ingredient} from './schema';
export function compute(input: Recipe, targetServings?:number) {
  const recipe=normalizeRecipe(input);
  const effectiveServings=recipe.servings.mode==='adjustable'?(typeof targetServings==='number'&&Number.isFinite(targetServings)&&targetServings>0?targetServings:recipe.servings.base):undefined;
  const scaledIngredients=scaleIngredients(recipe,effectiveServings);
  const actions = new Map(recipe.actions.map(a => [a.id,a]));
  const ingredients = new Map(recipe.ingredients.map(i => [i.id,i]));
  if (actions.size !== recipe.actions.length || ingredients.size !== recipe.ingredients.length) throw Error("Duplicate IDs");
  const visiting = new Set<string>(), done = new Set<string>(), order: Action[] = [];
  const flow = new Map<string,Set<string>>();
  const weightMemo = new Map<string,number>();
  function weight(id:string,seen=new Set<string>()):number { if(seen.has(id)) throw Error('Circular dependency: '+id); const cached=weightMemo.get(id); if(cached!==undefined)return cached; const a=actions.get(id);if(!a)throw Error('Unknown action: '+id); const next=new Set(seen).add(id); const w=a.duration+Math.max(0,...a.after.map(p=>weight(p,next)));weightMemo.set(id,w);return w; }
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
  const end = new Map<string,number>([[recipe.final,0]]);
  const start = new Map<string,number>();
  for (const a of [...order].reverse()) {
    const s = end.get(a.id)! - a.duration; start.set(a.id,s);
    for (const p of a.after) end.set(p,Math.min(end.get(p) ?? Infinity,s));
  }
  const origin = Math.min(...start.values());
  const ingredientOrder = [...flow.get(recipe.final)!];
  return {recipe, scaledIngredients, servings:recipe.servings.mode==='adjustable'?effectiveServings:undefined, ingredientOrder, actions: order.map(a => {
    const inherited = new Set(a.after.flatMap(p=>[...flow.get(p)!]));
    return {...a,after:[...a.after].sort(compare),uses:[...a.uses].sort(),start:start.get(a.id)!-origin,end:end.get(a.id)!-origin,ingredients:[...flow.get(a.id)!],direct:[...a.uses].sort().filter(i=>!inherited.has(i))};
  })};
}
export type ComputedRecipe = ReturnType<typeof compute>;
export function validateRecipe(input:unknown){const recipe=normalizeRecipe(input);compute(recipe);return recipe;}
export function importRecipe(json:string){return validateRecipe(JSON.parse(json));}
export function exportRecipe(recipe:Recipe){return JSON.stringify(validateRecipe(recipe),null,2);}
