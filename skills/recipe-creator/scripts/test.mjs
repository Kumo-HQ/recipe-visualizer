import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {compute} from './runtime/core.ts';
const run=(name,input,args=[])=>spawnSync(process.execPath,[...process.execArgv,fileURLToPath(new URL(name,import.meta.url)),'-',...args],{input:typeof input==='string'?input:JSON.stringify(input),encoding:'utf8'});
const recipe={title:'雞蛋 toast',servings:{mode:'adjustable',base:2},ingredients:[{id:'egg',label:'Egg',catalogId:'egg',quantity:{amount:2,unit:'pc'}},{id:'custom',label:'Custom spice',image:{source:'none'},quantity:{text:'to taste'}}],actions:[{id:'mix',label:'Mix',after:[],uses:['egg'],duration:3},{id:'prep',label:'Prep',after:[],uses:['custom'],duration:2},{id:'cook',label:'Cook',after:['mix','prep'],uses:[],duration:5}],final:'cook'};
test('valid recipe, parallel duration and custom ingredient',()=>{const r=run('validate.mjs',recipe);assert.equal(r.status,0,r.stderr);const v=JSON.parse(r.stdout);assert.equal(v.valid,true);assert.equal(v.durationMinutes,8);assert.deepEqual(v.warnings,[]);assert.equal(compute(recipe,4).scaledIngredients[0].quantity.amount,4);});
for(const [name,change,pattern] of [
 ['unknown ingredient',r=>r.actions[0].uses=['missing'],/Unknown ingredient/],
 ['unknown dependency',r=>r.actions[0].after=['missing'],/Unknown action/],
 ['cycle',r=>r.actions[0].after=['cook'],/Circular dependency/],
 ['duplicate',r=>r.ingredients.push(r.ingredients[0]),/Duplicate IDs/],
 ['disconnected',r=>r.actions.push({id:'extra',label:'Extra',after:[],uses:[],duration:1}),/disconnected/],
 ['negative duration',r=>r.actions[0].duration=-1,/Invalid action/],
 ['invalid quantity',r=>r.ingredients[0].quantity.amount=-1,/Invalid numeric quantity/],
 ['invalid servings',r=>r.servings.base=0,/Invalid servings/]
])test(name,()=>{const r=structuredClone(recipe);change(r);const v=run('validate.mjs',r);assert.equal(v.status,1,v.stderr);assert.match(JSON.parse(v.stdout).error,pattern);});
test('malformed JSON',()=>assert.equal(run('validate.mjs','{').status,1));
test('unused ingredient warning',()=>{const r=structuredClone(recipe);r.ingredients.push({id:'unused',label:'Unused'});assert.deepEqual(JSON.parse(run('validate.mjs',r).stdout).warnings,['Unused ingredient: unused']);});
test('link round trip and runtime options',()=>{const r=run('generate-link.mjs',recipe,['view=gantt','ganttLayout=lanes']);assert.equal(r.status,0,r.stderr);const u=new URL(r.stdout.trim());assert.equal(u.searchParams.get('view'),'gantt');assert.equal(u.searchParams.get('ganttLayout'),'lanes');const decoded=JSON.parse(gunzipSync(Buffer.from(u.hash.slice(8),'base64url')).toString());assert.deepEqual(decoded,{...recipe,schemaVersion:'1.0'});});
test('invalid link option',()=>assert.equal(run('generate-link.mjs',recipe,['view=invalid']).status,1));
test('invalid recipe cannot produce link',()=>assert.equal(run('generate-link.mjs',{}).status,1));
test('oversized JSON rejected',()=>{const r=structuredClone(recipe);r.actions[0].note='x'.repeat(1048576);assert.equal(run('generate-link.mjs',r).status,1);});

test('standalone embedder round trip',()=>{const r=run('../../recipe-embedder/scripts/generate-link.mjs',recipe,['view=gantt','ganttLayout=lanes']);assert.equal(r.status,0,r.stderr);const u=new URL(r.stdout.trim());assert.equal(u.searchParams.get('ganttLayout'),'lanes');assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(u.hash.slice(8),'base64url')).toString()),{...recipe,schemaVersion:'1.0'});});
test('standalone embedder rejects invalid recipe',()=>assert.equal(run('../../recipe-embedder/scripts/generate-link.mjs',{}).status,1));

test('strict recipe audit rejects unused ingredients and counts steps',()=>{const bad=structuredClone(recipe);bad.ingredients.push({id:'unused',label:'Unused'});const fail=run('validate.mjs',bad,['--strict']);assert.equal(fail.status,1);assert.match(JSON.parse(fail.stdout).error,/Unused ingredient: unused/);const good=run('validate.mjs',recipe,['--strict']);const v=JSON.parse(good.stdout);assert.equal(good.status,0);assert.equal(v.actionCount,3);assert.equal(v.ingredientCount,2);assert.equal(v.usedIngredientCount,2);assert.deepEqual(v.zeroDurationActions,[]);});
test('strict audit preserves genuine zero-minute milestones and overnight rests',()=>{const r=structuredClone(recipe);r.actions[1].duration=0;r.actions[0].duration=0;r.actions[0].rest={kind:'overnight'};const v=JSON.parse(run('validate.mjs',r,['--strict']).stdout);assert.equal(v.valid,true);assert.deepEqual(v.zeroDurationActions,['prep']);assert.equal(v.actionCount,3);});
