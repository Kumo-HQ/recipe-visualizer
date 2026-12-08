import {describe,it,expect} from 'vitest';
import {compute,type Recipe} from '../src/core';
const recipe:Recipe={title:'Soup',ingredients:[{id:'a',label:'Chicken'},{id:'b',label:'Noodles'}],actions:[{id:'soup',label:'Soup',after:[],uses:['a'],duration:30},{id:'noodles',label:'Noodles',after:[],uses:['b'],duration:5},{id:'serve',label:'Serve',after:['soup','noodles'],uses:[],duration:0}],final:'serve'};
describe('recipe core',()=>{it('schedules backwards and carries ingredients',()=>{const r=compute(recipe);expect(r.actions.map(a=>a.start)).toEqual([0,25,30]);expect(r.actions[2].ingredients).toEqual(['a','b']);});it('rejects cycles',()=>{expect(()=>compute({...recipe,actions:recipe.actions.map(a=>a.id==='soup'?{...a,after:['serve']}:a)})).toThrow('Circular');});});
