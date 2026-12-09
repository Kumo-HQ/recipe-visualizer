import type {ComputedRecipe} from './core';
export function planLayout(model:ComputedRecipe){
 const ingredientOrder=[...model.ingredientOrder];
 const pitch=Math.max(112,...model.recipe.ingredients.map(i=>i.label.length*16+36),...model.actions.map(a=>Math.max(a.label.length*16+36,112)));
 const left=80,width=left+Math.max(1,ingredientOrder.length)*pitch+24;
 const lane=(id:string)=>left+(ingredientOrder.indexOf(id)+.5)*pitch;
 const depth=new Map<string,number>();
 const nodes=model.actions.map(a=>{
 const level=1+Math.max(0,...a.after.map(p=>depth.get(p)!));depth.set(a.id,level);
 const xs=a.ingredients.map(lane);
 return {id:a.id,level,center:xs.length?(Math.min(...xs)+Math.max(...xs))/2:(left+width)/2,width:Math.max(112,a.label.length*16+24),start:a.start,end:a.end};
 });
 return {ingredientOrder,pitch,left,width,lane,nodes};
}
