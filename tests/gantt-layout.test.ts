import {describe,it,expect} from 'vitest';
import {packGanttChips} from '../src/gantt';
describe('Gantt ingredient rows',()=>{
 it('wraps ingredients inside the label column without overlap',()=>{
  const p=packGanttChips(208,[96,100,120,90,300]);
  expect(p.chips.map(c=>[c.x,c.y,c.w])).toEqual([[0,0,96],[100,0,100],[0,38,120],[0,76,90],[0,114,208]]);
  expect(p.height).toBe(148);
  for(const c of p.chips)expect(c.x+c.w).toBeLessThanOrEqual(208);
 });
 it('never allocates ingredient space for an empty row',()=>expect(packGanttChips(208,[])).toEqual({chips:[],height:0}));
});
