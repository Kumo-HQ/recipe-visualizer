import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import {test} from 'node:test';

test('published HTML template uses the bundled engine and can be filled without changing it',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'recipe-visualizer-template-'));
 try{
  const templatePath=resolve('dist/library/recipe-visualizer-template.html');
  const template=await readFile(templatePath,'utf8');
  const get=(html,id)=>html.match(new RegExp('<script id="'+id+'"[^>]*>([\\s\\S]*?)</script>'))?.[1];
  const recipe=JSON.parse(get(template,'recipe-data'));recipe.title='Apple pie </script> <b>test</b>';
  const display={view:'gantt',controls:{themeSwitcher:true}};
  const recipePath=join(folder,'recipe.json'),displayPath=join(folder,'visualizer.json'),outputPath=join(folder,'output.html');
  await Promise.all([writeFile(recipePath,JSON.stringify(recipe)),writeFile(displayPath,JSON.stringify(display))]);
  const result=spawnSync(process.execPath,['scripts/fill-standalone-html.mjs',templatePath,recipePath,displayPath,outputPath,'12,34'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const output=await readFile(outputPath,'utf8');
  assert.deepEqual(JSON.parse(get(output,'recipe-data')),recipe);
  assert.deepEqual(JSON.parse(get(output,'display-data')),display);
  assert.equal(JSON.parse(get(output,'catalog-pr-data')),'12,34');
  assert.ok(!get(output,'recipe-data').includes('<'));
  const engine=get(output,'recipe-visualizer-engine');
  assert.equal(engine,get(template,'recipe-visualizer-engine'));
  assert.equal(engine,await readFile('dist/library/recipe-visualizer-standalone.js','utf8'));
  assert.doesNotMatch(engine,/\bimport\s*\(/);
  assert.doesNotMatch(output,/<script\b[^>]*\bsrc=/);
  assert.doesNotMatch(output,/<script\b[^>]*type="module"/);
  new Script(engine);
 }finally{await rm(folder,{recursive:true,force:true});}
});
