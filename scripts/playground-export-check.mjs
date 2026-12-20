import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('dist'), base='/recipe-visualizer/';
const moduleURL='https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js';
const bundle=await readFile(resolve(root,'library/recipe-visualizer-element.js'));
const output=new Map();
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(output.has(path)){res.setHeader('Content-Type','text/html');res.end(output.get(path));return;}
  if(!path.startsWith(base)){res.writeHead(404).end();return;}
  const file=resolve(root,path.slice(base.length)+(path.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+'/')){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');res.end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true,serviceWorkers:'block'});
 await context.route('https://**/*',route=>route.request().url()===moduleURL?route.fulfill({body:bundle,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}):route.abort());
 const origin='http://127.0.0.1:'+server.address().port;
 const page=await context.newPage();
 await page.goto(origin+base+'playground/');
 await page.locator('#export').waitFor();
 async function download(label,name){
  await page.locator('#export').click();
  const promise=page.waitForEvent('download');
  await page.getByRole('button',{name:label,exact:true}).click();
  const file=await promise;assert.equal(file.suggestedFilename(),name);
  await page.locator('#export-heading').waitFor({state:'detached'});
  return readFile(await file.path(),'utf8');
 }
 const online=await download('Web Component HTML (online)','recipe-visualizer-web.html');
 const standalone=await download('Standalone HTML','recipe-visualizer.html');
 assert.ok(online.includes(moduleURL));
 assert.ok(standalone.includes('name="recipe-visualizer-template"'));
 assert.ok(standalone.includes('id="recipe-visualizer-engine"'));
 assert.ok(!standalone.includes('<script type="module" src='));
 assert.ok(online.length<standalone.length);
 output.set('/component.html',online);output.set('/standalone.html',standalone);
 const componentPage=await context.newPage(),standalonePage=await context.newPage();
 await componentPage.goto(origin+'/component.html');await standalonePage.goto(origin+'/standalone.html');
 const component=componentPage.locator('recipe-visualizer');
 const onlineData=await component.evaluate(el=>['recipe','display'].map(key=>JSON.parse(el.querySelector('script[data-'+key+']').textContent)));
 const offlineData=await standalonePage.evaluate(()=>['recipe','display'].map(key=>JSON.parse(document.getElementById(key+'-data').textContent)));
 assert.deepEqual(onlineData,offlineData);
 for(const surface of [component,standalonePage]){
  await surface.getByRole('button',{name:'Table',exact:true}).click();
  await surface.locator('table').waitFor({state:'visible'});
  await surface.getByRole('button',{name:'Graph',exact:true}).click();
  await surface.locator('svg [data-recipe-kind="action"]').first().waitFor({state:'visible'});
 }
 console.log('Playground: both HTML downloads preserve identical recipe/display JSON and render interactive table and graph.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
