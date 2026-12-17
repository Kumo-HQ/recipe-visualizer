import {describe,expect,it} from 'vitest';
import {compute,displaySchedule,exportRecipe,importRecipe,overnightLabel,validateRecipe} from '../src/core';
import type {Action,Recipe} from '../src/core';

function recipe(rest:Action['rest'],duration=0):Recipe{
 return {title:'Overnight dough',ingredients:[],final:'bake',actions:[
  {id:'mix',label:'Mix',duration:5,uses:[],after:[]},
  {id:'chill',label:'Chill',duration,uses:[],after:['mix'],rest},
  {id:'line',label:'Line tray',duration:2,uses:[],after:[]},
  {id:'bake',label:'Bake',duration:12,uses:[],after:['chill','line']},
 ]};
}
describe('overnight rest',()=>{
 it('preserves the source and keeps independent tray prep inside the visual break',()=>{
  const input=recipe({kind:'overnight',label:'Refrigerate overnight'});
  const parsed=importRecipe(exportRecipe(input));
  const model=compute(parsed);
  expect(parsed.actions[1]).toMatchObject({duration:0,rest:{kind:'overnight',label:'Refrigerate overnight'}});
  const {actions,hasBreaks}=displaySchedule(model);
  const byId=Object.fromEntries(actions.map(a=>[a.id,a]));
  expect(hasBreaks).toBe(true);
  expect(overnightLabel(byId.chill)).toBe('Overnight');
  expect(byId.mix.end).toBe(byId.chill.start);
  expect(byId.line.start).toBeGreaterThan(byId.chill.start);
  expect(byId.line.end).toBe(byId.chill.end);
  expect(byId.bake.start).toBe(byId.chill.end);
  expect(byId.bake.after).toEqual(expect.arrayContaining(['chill','line']));
  expect(model.actions.find(a=>a.id==='chill')!.duration).toBe(0);
 });
 it.each([
  [recipe({kind:'overnight',minMinutes:480}),480,'Overnight · ≥ 8 h'],
  [recipe({kind:'overnight'},480),480,'Overnight · 8 h'],
 ] as const)('distinguishes a source minimum from an exact duration', (value,minutes,label)=>{
  const model=compute(value);
  const action=model.actions.find(a=>a.id==='chill')!;
  expect(action.end-action.start).toBe(minutes);
  expect(overnightLabel(action)).toBe(label);
  const projected=displaySchedule(model).actions.find(a=>a.id==='chill')!;
  expect(projected.end-projected.start).toBeLessThan(minutes);
 });
 it('rejects unsupported rest kinds and conflicting minimum and exact times',()=>{
  expect(()=>validateRecipe(recipe({kind:'overnight',minMinutes:480},480))).toThrow();
  expect(()=>validateRecipe(recipe({kind:'overnight',minMinutes:-1}))).toThrow();
  const invalid={...recipe(undefined),actions:[{...recipe(undefined).actions[1],rest:{kind:'tomorrow'}}]};
  expect(()=>validateRecipe(invalid)).toThrow();
 });
 it('does not alter coordinates in recipes without rests',()=>{
  const model=compute(recipe(undefined,0));
  const projection=displaySchedule(model);
  expect(projection.hasBreaks).toBe(false);
  expect(projection.actions.map(({span,...action})=>action)).toEqual(model.actions);
 });
});
