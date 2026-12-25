import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const bundle=await readFile(new URL('../public/library/recipe-visualizer-element.js',import.meta.url));
const npmBundle=await readFile(new URL('../dist-package/recipe-visualizer-element.js',import.meta.url));
assert.deepEqual(bundle,npmBundle,'Pages and npm should ship the same built module');
const recipe={title:'Toast',ingredients:[{id:'bread',label:'Bread',quantity:{amount:2,unit:'slices'}}],actions:[{id:'toast',label:'Toast bread',after:[],uses:['bread'],duration:3}],final:'toast',servings:{mode:'adjustable',base:2}};
const display={view:'table',icons:'none'};
const html='<!doctype html><style>table{display:none}button{display:none} recipe-visualizer{width:100%}</style><script type="module" src="/element.js"></script><recipe-visualizer id="one"><script type="application/json" data-recipe>'+JSON.stringify(recipe)+'</script><script type="application/json" data-display>'+JSON.stringify(display)+'</script></recipe-visualizer><recipe-visualizer id="two" recipe-src="https://fixture.example/recipe.json" display-src="https://fixture.example/display.json"></recipe-visualizer>';
const server=createServer((req,res)=>{if(req.url==='/element.js'){res.setHeader('Content-Type','text/javascript');res.end(bundle);}else{res.setHeader('Content-Type','text/html');res.end(html);}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:850,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**/*',route=>{const url=route.request().url();if(url==='https://fixture.example/recipe.json'||url==='https://fixture.example/display.json')return route.fulfill({json:url.endsWith('recipe.json')?{...recipe,title:'Remote toast'}:display,headers:{'access-control-allow-origin':'*'}});return route.abort();});
 await page.goto('http://127.0.0.1:'+server.address().port);
 const one=page.locator('#one'),two=page.locator('#two');
 await one.locator('table').waitFor({state:'visible'});await two.locator('table').waitFor({state:'visible'});
 assert.equal(await one.locator('h2').textContent(),'Toast');assert.equal(await two.locator('h2').textContent(),'Remote toast');
 await one.getByRole('button',{name:'Graph',exact:true}).click();
 await one.locator('svg [data-recipe-kind="action"]').waitFor({state:'visible'});
 assert.equal(await one.evaluate(el=>el.currentDisplay.view),'graph');assert.equal(await two.evaluate(el=>el.currentDisplay.view),'table');
 await one.getByRole('button',{name:'Gantt',exact:true}).click();
 await one.locator('.rv-gantt svg').waitFor({state:'visible'});
 // Complex, agent-authored fixture: parallel prep, inherited ingredients,
 // multiple timed steps, genuine zero-minute milestones, and a join.
 const complex={schemaVersion:'1.0',title:'Fixture soup',ingredients:[{id:'water',label:'Water'},{id:'noodle',label:'Noodles'},{id:'salt',label:'Salt'}],actions:[
 {id:'prep',label:'Prepare noodles',after:[],uses:['noodle'],duration:2},
 {id:'boil',label:'Simmer stock',after:[],uses:['water'],duration:8},
 {id:'combine',label:'Cook noodles',after:['prep','boil'],uses:[],duration:2},
 {id:'season',label:'Season',after:['combine'],uses:['salt'],duration:0},
 {id:'serve',label:'Serve',after:['season'],uses:[],duration:0}],final:'serve'};
 await one.evaluate((el,r)=>{el.recipe=r;el.display={view:'graph',graphLayout:'timeline',icons:'none',interaction:'hover-pin'};},complex);
 // Timeline ingredient connections are always visible, never gated by a toggle.
 const wires=one.locator('svg[data-recipe-ingredient-focus] [data-recipe-edge]:not([data-recipe-from])');
 const verifyVisibleWires=async()=>{
  await wires.first().waitFor({state:'attached'});
  assert.equal(await one.locator('.rv-ingredient-connection-control').count(),0,'Obsolete ingredient checkbox container');
  assert.equal(await one.locator('.rv-ingredient-connection-legend button, .rv-ingredient-connection-legend input').count(),0,'Ingredient legend must not contain a visibility toggle');
  assert.equal(await one.getByRole('button',{name:'Show all ingredient connections'}).count(),0);
  assert.ok(await one.locator('.rv-ingredient-connection-legend').isVisible());
  const result=await wires.evaluateAll(nodes=>nodes.map(n=>({ids:JSON.parse(n.getAttribute('data-recipe-ingredients')??'[]'),opacity:Number(getComputedStyle(n).strokeOpacity),overall:n.style.opacity,width:parseFloat(getComputedStyle(n).strokeWidth)})));
  assert.deepEqual([...new Set(result.flatMap(r=>r.ids))].sort(),complex.ingredients.map(i=>i.id).sort());
  assert.ok(result.every(r=>r.opacity===1&&r.overall==='1'&&r.width>=1.5),'Every default timeline wire must be fully visible: '+JSON.stringify(result));
 };
 await page.mouse.move(0,0);await verifyVisibleWires();
 await page.setViewportSize({width:390,height:800});await page.mouse.move(0,0);await page.waitForTimeout(300);await verifyVisibleWires();
 await page.setViewportSize({width:850,height:900});await page.mouse.move(0,0);await page.waitForTimeout(300);await verifyVisibleWires();
 const ids=async(kind)=>await one.locator('[data-recipe-kind="'+kind+'"]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.getAttribute('data-recipe-id')))].sort());
 for(const view of ['Graph','Gantt','Table','Graph']){
  await one.getByRole('button',{name:view,exact:true}).click();
  await one.locator('[data-recipe-kind="action"][data-recipe-id="serve"]').first().waitFor({state:'visible'});
  assert.deepEqual(await ids('action'),complex.actions.map(a=>a.id).sort(),view+' lost actions');
  assert.deepEqual(await ids('ingredient'),complex.ingredients.map(i=>i.id).sort(),view+' lost ingredients');
  const step=one.locator('[data-recipe-kind="action"][data-recipe-id="boil"]').first();
  await step.scrollIntoViewIfNeeded();
  // Use the actual hit region; in Gantt this includes whitespace between the label and bar.
  const hit=view==='Graph'?step.locator('rect').first():step;
  await hit.hover();
  if(view==='Graph')await one.locator('.rv-graph-ingredient-overlay').waitFor({state:'visible'});
  else if(view==='Gantt')assert.ok(await one.locator('[data-recipe-kind]').evaluateAll(nodes=>nodes.some(n=>n.style.opacity!==''&&Number(n.style.opacity)<1)),'Gantt hover did not highlight dependencies');
  else {
   assert.ok(await one.locator('[data-recipe-kind]').evaluateAll(nodes=>nodes.some(n=>n.style.boxShadow.includes('inset'))),'Table hover did not highlight dependencies');
   const seasoning=await one.locator('td.active[data-recipe-id="season"]').evaluateAll(nodes=>nodes.flatMap(n=>JSON.parse(n.dataset.recipeIngredients??'[]')));
   assert.ok(seasoning.includes('salt'),'Table omitted the ingredient introduced in a zero-minute milestone');
   assert.equal(await one.locator('table tbody tr').count(),complex.ingredients.length,'Table duplicated ingredient-linked milestones in an extra row');
  }
  await hit.click();
  await one.locator('[data-recipe-kind="action"][data-recipe-id="boil"][aria-pressed="true"]').first().waitFor();
  await one.getByRole('region',{name:'Recipe details'}).waitFor({state:'visible'});
  assert.match(await one.getByRole('region',{name:'Recipe details'}).textContent(),/Water/);
  await one.getByRole('button',{name:'Close',exact:true}).click();
 }
 await one.evaluate((el,r)=>{el.recipe={...r,title:'Updated toast'};el.display={view:'table',icons:'none'};},recipe);
 await one.locator('table').waitFor({state:'visible'});assert.equal(await one.locator('h2').textContent(),'Updated toast');
 await one.evaluate(el=>{el.recipe={};});await one.getByRole('status').filter({hasText:'Unable to render recipe'}).waitFor();
 await one.evaluate((el,r)=>{el.recipe=r;},recipe);await one.locator('table').waitFor({state:'visible'});
 await one.evaluate(el=>{el.remove();document.body.append(el);});await one.locator('table').waitFor({state:'visible'});
 await page.setViewportSize({width:390,height:800});
 assert.equal(await one.locator('table').isVisible(),true);
 assert.equal(await page.evaluate(()=>document.body.querySelectorAll('.rv-graph-ingredient-overlay').length),0);
 assert.deepEqual(errors,[]);
 console.log('Web component: bundled CSS, inline and URL data, independent instances, graph/Gantt/table, recovery and reconnect passed.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
