import {describe,expect,it} from 'vitest';
import {compute} from '../src/core';
import type {Recipe} from '../src/core';
import {tableTimeline} from '../src/table';

const recipe:Recipe={
 title:'Baked batter',
 ingredients:[{id:'flour',label:'Flour'}],
 actions:[
  {id:'prepare-pan',label:'Prepare pan',duration:0,uses:[],after:[]},
  {id:'mix',label:'Mix',duration:0,uses:['flour'],after:[]},
  {id:'fill',label:'Fill pan',duration:0,uses:[],after:['mix','prepare-pan']},
  {id:'bake',label:'Bake',duration:15,uses:[],after:['fill']},
  {id:'cool',label:'Cool',duration:0,uses:[],after:['bake']},
 ],
 final:'cool',
};
const coordinates=(model:ReturnType<typeof tableTimeline>)=>model.columns.map(
 ({start,end,steps})=>[start,end,steps.map(step=>step.id)],
);

describe('table timeline',()=>{
 it('keeps ingredient-free steps, tied dependencies, and final zero-duration steps visible',()=>{
  const computed=compute(recipe);
  const model=tableTimeline(computed);
  expect(coordinates(model)).toEqual([[0,15,['mix','prepare-pan','fill']],[15,15,['cool']]]);
  expect(computed.actions.find(action=>action.id==='fill')?.duration).toBe(0);
  expect(model.actions.find(action=>action.id==='bake')).toMatchObject({start:0,end:15});
 });
 it('keeps all untimed steps in dependency order when the total duration is zero',()=>{
  const model=tableTimeline(compute({...recipe,actions:recipe.actions.map(a=>({...a,duration:0}))}));
  expect(coordinates(model)).toEqual([[0,0,['mix','prepare-pan','fill','bake','cool']]]);
 });
 it('does not mistake a zero-duration overnight rest for an ordinary milestone',()=>{
  const model=tableTimeline(compute({...recipe,actions:recipe.actions.map(a=>a.id==='fill'
   ? {...a,rest:{kind:'overnight',label:'Refrigerate overnight'}} : a)}));
  expect(model.hasBreaks).toBe(true);
  expect(coordinates(model)).toEqual([[0,10,['mix','prepare-pan']],[10,25,[]],[25,25,['cool']]]);
 });
});
