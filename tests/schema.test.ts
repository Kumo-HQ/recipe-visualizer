import {expect,it} from 'vitest';
import {compute,importRecipe,exportRecipe,validateRecipe} from '../src/core';
import {example,adjustableExample} from '../src/example';
it('normalizes legacy recipes',()=>{expect(validateRecipe(example).servings).toEqual({mode:'generic'});expect(validateRecipe(example).schemaVersion).toBe('1.0');});
it('scales without mutating original or duration',()=>{const before=JSON.stringify(adjustableExample);const model=compute(adjustableExample,4);expect(model.scaledIngredients[0].quantity).toEqual({amount:4,unit:'隻'});expect(model.actions).toEqual(compute(adjustableExample).actions);expect(JSON.stringify(adjustableExample)).toBe(before);});
it('supports fixed and qualitative quantities',()=>{const r=structuredClone(adjustableExample);r.ingredients[0].quantity={amount:2,unit:'pcs',scaling:'fixed'};r.ingredients[1].quantity={text:'to taste',scaling:'none'};expect(compute(r,4).scaledIngredients.slice(0,2)).toEqual(r.ingredients.slice(0,2));});
it('roundtrips portable JSON',()=>expect(importRecipe(exportRecipe(adjustableExample))).toEqual(validateRecipe(adjustableExample)));
it('rejects invalid input',()=>{expect(()=>validateRecipe({...example,schemaVersion:'2.0'})).toThrow();expect(()=>compute(example,2)).toThrow();expect(()=>compute(adjustableExample,0)).toThrow();expect(()=>validateRecipe({...example,final:'missing'})).toThrow();expect(()=>validateRecipe({...example,ingredients:[{id:'x',label:'x',quantity:{amount:-1,unit:'g'}}]})).toThrow();});

import {iconsEnabled} from '../src/schema';
it('defaults to all icons and supports independent visibility',()=>{expect(iconsEnabled({},'ingredient')).toBe(true);expect(iconsEnabled({},'action')).toBe(true);for(const [iconMode,ingredient,action] of [['all',true,true],['ingredients',true,false],['steps',false,true],['none',false,false]] as const){const r=validateRecipe({...example,iconMode});expect(iconsEnabled(r,'ingredient')).toBe(ingredient);expect(iconsEnabled(r,'action')).toBe(action);}expect(iconsEnabled({showIcons:false},'ingredient')).toBe(false);});
