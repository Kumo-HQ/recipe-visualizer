import {it,expect} from 'vitest';
import {compute} from '../src/core';
import {planLayout} from '../src/layout';
import {examples} from '../src/example';
for(const recipe of examples)it('stable layout: '+recipe.title,()=>{
 const shuffled={...recipe,ingredients:[...recipe.ingredients].reverse(),actions:[...recipe.actions].reverse().map(a=>({...a,after:[...a.after].reverse(),uses:[...a.uses].reverse()}))};
 const a=planLayout(compute(recipe)),b=planLayout(compute(shuffled));
 expect(a.ingredientOrder).toEqual(b.ingredientOrder);
 expect(a.nodes).toEqual(b.nodes);
 expect(a.width).toEqual(b.width);
});
