import {expect,it} from 'vitest';
import {avoidsNodes,earlyIngredientRoute} from '../src/orthogonal-route';

it('aligns an unobstructed singleton at the bus, then drops vertically into the first card',()=>{
 const source={x:400,y:10,w:100,h:100},step={x:150,y:280,w:100,h:90};
 const path=earlyIngredientRoute(source,step,150,[source,step],800)!;
 expect(path).toEqual([[450,110],[450,150],[200,150],[200,280]]);
 expect(path.at(-2)).toEqual([200,150]);
});
it('moves via a side port if a lower ingredient row blocks the source stem',()=>{
 const source={x:400,y:10,w:100,h:100},step={x:150,y:320,w:100,h:90},blocker={x:400,y:122,w:100,h:100};
 const path=earlyIngredientRoute(source,step,250,[source,step,blocker],800)!;
 expect(path.at(-2)).toEqual([200,250]);
 expect(avoidsNodes(path,[blocker])).toBe(true);
});
it('declines an obstructed lower target or crowded bus so the old router can fall back',()=>{
 const source={x:400,y:10,w:100,h:100},step={x:150,y:320,w:100,h:90},blocker={x:150,y:175,w:100,h:90};
 expect(earlyIngredientRoute(source,step,150,[source,step,blocker],800)).toBeUndefined();
 expect(earlyIngredientRoute(source,step,318,[source,step],800)).toBeUndefined();
});
