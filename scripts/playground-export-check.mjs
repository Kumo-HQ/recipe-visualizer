import {chromium} from 'playwright';
import ts from 'typescript';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('dist'), base='/recipe-visualizer/';
const moduleURL='https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js';
const bundle=await readFile(resolve(root,'library/recipe-visualizer-element.js'));
const wixModuleURL='/wix-renderer.js';
const wixBundle=process.argv.includes('--wix-package')
 ? await readFile('integrations/wix/app/node_modules/@kumo-hq/recipe-visualizer/recipe-visualizer-element.js')
 : bundle;
const output=new Map();
const wixWidget=ts.transpileModule((await readFile('integrations/wix/widget/element.tsx','utf8')).replace('@kumo-hq/recipe-visualizer/web-component',wixModuleURL),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const shopifyRoot=resolve('integrations/shopify/extensions/recipe-visualizer');
const shopifyLoader=await readFile(resolve(shopifyRoot,'assets/recipe-loader.js'));
const shopifyTheme=await readFile(resolve(shopifyRoot,'assets/recipe-host-theme.css'));
const liquid=await readFile(resolve(shopifyRoot,'blocks/recipe-visualizer.liquid'),'utf8');
const blockMarkup=liquid.split('{% if block.settings.recipe_json != blank %}')[1].split('{% elsif request.design_mode %}')[0];
const escapeAttribute=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const renderBlock=raw=>blockMarkup.replace('{{ block.settings.recipe_json | escape }}',escapeAttribute(raw)).replace('{{ block.shopify_attributes }}','');
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path===wixModuleURL){res.setHeader('Content-Type','text/javascript');res.end(wixBundle);return;}
  if(path==='/wix-widget.js'){res.setHeader('Content-Type','text/javascript');res.end(wixWidget);return;}
  if(path==='/shopify-loader.js'){res.setHeader('Content-Type','text/javascript');res.end(shopifyLoader);return;}
  if(path==='/recipe-host-theme.css'){res.setHeader('Content-Type','text/css');res.end(shopifyTheme);return;}
  if(output.has(path)){res.setHeader('Content-Type','text/html');res.end(output.get(path));return;}
  if(!path.startsWith(base)){res.writeHead(404).end();return;}
  const file=resolve(root,path.slice(base.length)+(path.endsWith('/')?'index.html':''));
  if(!file.startsWith(root+sep)){res.writeHead(404).end();return;}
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
 const readClipboard=async page=>(await page.evaluate(()=>navigator.clipboard.readText())).replaceAll('\r\n','\n');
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
 if(!['light','dark'].includes(offlineData[1].colorScheme)){
  await standalonePage.emulateMedia({colorScheme:'dark'});
  await standalonePage.locator('html[data-theme="dark"]').waitFor();
  await standalonePage.emulateMedia({colorScheme:'light'});
  await standalonePage.locator('html[data-theme="light"]').waitFor();
 }
 for(const surface of [component,standalonePage]){
  await surface.getByRole('button',{name:'Table',exact:true}).click();
  await surface.locator('table').waitFor({state:'visible'});
  await surface.getByRole('button',{name:'Graph',exact:true}).click();
  await surface.locator('svg [data-recipe-kind="action"]').first().waitFor({state:'visible'});
 }
 // Web embedding instructions have one canonical home, with old docs links preserved.
 const guide=await context.newPage();
 await guide.goto(origin+base+'integrations/#web');
 await guide.getByRole('heading',{name:'Web Component',exact:true}).waitFor();
 assert.ok((await guide.getByRole('textbox',{name:'Web Component HTML example'}).inputValue()).includes(moduleURL));
 const componentTab=guide.getByRole('tab',{name:'Web Component Recommended'}),iframeTab=guide.getByRole('tab',{name:'Iframe',exact:true}),htmlTab=guide.getByRole('tab',{name:'HTML File',exact:true});
 assert.equal(await componentTab.getAttribute('aria-selected'),'true');
 assert.equal(await guide.getByRole('textbox',{name:'Iframe HTML example'}).count(),0);
 assert.equal(await guide.getByRole('tabpanel').getAttribute('aria-labelledby'),'method-component');
 assert.equal(await guide.getByRole('link',{name:'Developer documentation →',exact:true}).count(),1);
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
 await guide.locator('#copy-web-component').click();
 await guide.locator('#web-component-status').filter({hasText:'Copied to clipboard.'}).waitFor();
 assert.equal(await readClipboard(guide),await guide.locator('#web-component-code').inputValue());
 assert.match(await guide.locator('#web-component-code').inputValue(),/data-rv-follow-host/);
 await componentTab.focus();
 await componentTab.press('ArrowRight');
 assert.equal(await iframeTab.getAttribute('aria-selected'),'true');
 assert.ok((await guide.getByRole('textbox',{name:'Iframe HTML example'}).inputValue()).includes('<iframe'));
 assert.equal(await guide.getByRole('textbox',{name:'Web Component HTML example'}).count(),0);
 await guide.locator('#copy-web-iframe').click();
 await guide.locator('#web-iframe-status').filter({hasText:'Copied to clipboard.'}).waitFor();
 assert.equal(await readClipboard(guide),await guide.locator('#web-iframe-code').inputValue());
 assert.match(await guide.locator('#web-iframe-code').inputValue(),/color-scheme:inherit/);
 await htmlTab.click();
 assert.equal(await htmlTab.getAttribute('aria-selected'),'true');
 await guide.getByRole('heading',{name:'HTML file',exact:true}).waitFor({state:'visible'});
 assert.ok((await guide.getByRole('tabpanel').textContent()).includes('Standalone HTML'));
 assert.equal(await guide.getByRole('textbox').count(),0);
 await htmlTab.press('Home');
 assert.equal(await componentTab.getAttribute('aria-selected'),'true');
 await guide.setViewportSize({width:390,height:844});
 await guide.evaluate(()=>document.documentElement.dataset.theme='light');
 assert.ok(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Web integration should fit mobile viewport');
 await guide.evaluate(()=>document.documentElement.dataset.theme='dark');
 assert.ok(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Dark web integration should fit mobile viewport');
 for(const tab of [iframeTab,htmlTab,componentTab]){
  await tab.click();
  assert.ok(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'All integration tabs fit mobile viewport');
 }
 await guide.goto(origin+base+'docs/');
 await guide.getByRole('link',{name:'Web embeds integration',exact:true}).waitFor();
 assert.equal(await guide.locator('.docs-sidebar a').filter({hasText:'Iframe'}).count(),0);
 await guide.goto(origin+base+'docs/#quick');
 await guide.getByRole('heading',{name:'1. Browser JavaScript'}).waitFor({state:'visible'});
 for(const old of ['web-component','iframe']){
  await guide.goto(origin+base+'docs/#'+old);
  await guide.waitForURL(origin+base+'integrations/#web');
  await guide.getByRole('heading',{name:'Web Component',exact:true}).waitFor();
 }
 // A storefront fixture uses the actual Liquid block markup and theme asset, with
 // the Shopify settings substituted and escaped. Live theme installation is a separate check.
 const storefrontData={recipe:{...onlineData[0],title:'Storefront recipe <img src=x onerror=alert(1)>'},display:{...onlineData[1],view:'table',icons:'none'}};
 output.set('/shopify.html','<!doctype html><link rel="stylesheet" href="/recipe-host-theme.css"><script src="/shopify-loader.js" defer></script>'+renderBlock(JSON.stringify(storefrontData))+renderBlock('{invalid json')+renderBlock(JSON.stringify(storefrontData)));
 const storefront=await context.newPage();
 await storefront.goto(origin+'/shopify.html');
 const blocks=storefront.locator('[data-rv-shopify]');
 assert.equal(await storefront.locator('recipe-visualizer').count(),0,'No engine mounted before shopper interaction');
 await blocks.nth(0).getByRole('button',{name:'Show interactive recipe'}).click();
 await blocks.nth(0).locator('recipe-visualizer table').waitFor({state:'visible'});
 const storefrontShell=blocks.nth(0).locator('.rv-shell');
 await blocks.nth(0).evaluate(el=>{el.style.colorScheme='dark';});
 assert.equal(await storefrontShell.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(18, 18, 18)');
 await blocks.nth(0).evaluate(el=>{
  el.style.color='#fff1db';
  el.style.setProperty('--recipe-visualizer-background','#25384a');
 });
 assert.deepEqual(await storefrontShell.evaluate(el=>{
  const {backgroundColor,color}=getComputedStyle(el);
  return [backgroundColor,color];
 }),['rgb(37, 56, 74)','rgb(255, 241, 219)']);
 assert.ok((await blocks.nth(0).locator('recipe-visualizer h2').textContent()).includes('<img src=x'));
 await blocks.nth(0).getByRole('button',{name:'Graph',exact:true}).click();
 await blocks.nth(0).locator('svg [data-recipe-kind="action"]').first().waitFor({state:'visible'});
 await blocks.nth(1).getByRole('button',{name:'Show interactive recipe'}).click();
 await blocks.nth(1).getByRole('status').filter({hasText:'Unable to load'}).waitFor();
 await blocks.nth(2).getByRole('button',{name:'Show interactive recipe'}).click();
 await blocks.nth(2).locator('recipe-visualizer table').waitFor({state:'visible'});
 assert.equal(await blocks.nth(0).locator('recipe-visualizer').evaluate(el=>el.currentDisplay.view),'graph');
 for(const [platform,name,target] of [['shopify','Shopify','Custom Liquid'],['webflow','Webflow','Code Embed']]){
  await guide.goto(origin+base+'integrations/#'+platform);
  await guide.getByRole('heading',{name:'Add a Web Component to '+name}).waitFor();
  assert.match(await guide.getByRole('tabpanel').textContent(),new RegExp(target));
  assert.equal(await guide.getByRole('tab',{name:'Native app',exact:true}).count(),0);
  await guide.getByRole('tab',{name:'Iframe',exact:true}).click();
  await guide.getByRole('heading',{name:'Embed an iframe to '+name}).waitFor();
  assert.ok((await guide.getByRole('tabpanel').textContent()).includes('HTML iframe'));
  await guide.getByRole('tab',{name:'AI assisted',exact:true}).click();
  const prompt=await guide.getByRole('textbox',{name:name+' integration prompt'}).inputValue();
  assert.ok(prompt.includes('QUICKSTART'));assert.ok(prompt.includes('Do not install or claim a native marketplace app'));
  assert.ok(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' tabs should fit mobile viewport');
 }
 // Render the same native widget class Wix will register, without Wix account services.
 output.set('/wix.html','<!doctype html><script type="module">import Widget from "/wix-widget.js";customElements.define("wix-recipe-visualizer",Widget);</script><wix-recipe-visualizer></wix-recipe-visualizer><wix-recipe-visualizer></wix-recipe-visualizer>');
 const wix=await context.newPage();
 await wix.goto(origin+'/wix.html');
 const widgets=wix.locator('wix-recipe-visualizer');
 await widgets.nth(0).getByRole('status').filter({hasText:'Open Settings'}).waitFor();
 const artwork=origin+base+'brand.svg';
 const wixData={
  recipe:{...storefrontData.recipe,servings:{mode:'adjustable',base:2},ingredients:storefrontData.recipe.ingredients.map((ingredient,index)=>
   index===0?{...ingredient,image:{source:'url',value:artwork}}:ingredient)},
  display:{...storefrontData.display,icons:'all',servings:2,controls:{...storefrontData.display.controls,servingControl:true}},
 };
 await widgets.nth(0).evaluate((el,data)=>el.setAttribute('recipe-json',JSON.stringify(data)),wixData);
 await widgets.nth(0).locator('recipe-visualizer table').waitFor({state:'visible'});
 await widgets.nth(0).getByRole('button',{name:'Increase servings'}).click();
 assert.equal(await widgets.nth(0).locator('recipe-visualizer').evaluate(el=>el.currentDisplay.servings),3);
 await widgets.nth(0).getByRole('button',{name:'Gantt',exact:true}).click();
 await widgets.nth(0).locator('.rv-gantt svg').waitFor({state:'visible'});
 await widgets.nth(0).getByRole('button',{name:'Graph',exact:true}).click();
 await widgets.nth(0).locator('svg [data-recipe-kind="action"]').first().waitFor({state:'visible'});
 await widgets.nth(0).locator(`svg image[href="${artwork}"]`).first().waitFor({state:'visible'});
 const graphIngredient=widgets.nth(0).locator('svg [data-recipe-kind="ingredient"]').first();
 await graphIngredient.dispatchEvent('pointerover',{pointerType:'mouse'});
 assert.match(await graphIngredient.getAttribute('style'),/scale\(/);
 await widgets.nth(1).evaluate(el=>el.setAttribute('recipe-json','{invalid'));
 await widgets.nth(1).getByRole('status').filter({hasText:'Unable to load recipe'}).waitFor();
 await widgets.nth(1).evaluate((el,data)=>el.setAttribute('recipe-json',JSON.stringify(data)),storefrontData);
 await widgets.nth(1).locator('recipe-visualizer table').waitFor({state:'visible'});
 assert.equal(await widgets.nth(0).locator('recipe-visualizer').evaluate(el=>el.currentDisplay.view),'graph');
 await wix.setViewportSize({width:375,height:800});
 assert.ok(await wix.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await wix.emulateMedia({colorScheme:'dark'});
 const shell=widgets.nth(0).locator('.rv-shell');
 const shellColors=()=>shell.evaluate(el=>{
  const {backgroundColor,color}=getComputedStyle(el);
  return [backgroundColor,color];
 });
 assert.deepEqual(await shellColors(),['rgb(255, 255, 255)','rgb(23, 37, 84)']);
 await wix.evaluate(()=>{
  document.documentElement.style.setProperty('--wst-color-fill-background-primary','#27213b');
  document.documentElement.style.setProperty('--wst-color-text-primary','#f8efd4');
 });
 assert.deepEqual(await shellColors(),['rgb(39, 33, 59)','rgb(248, 239, 212)']);
 await widgets.nth(0).evaluate((el,data)=>el.setAttribute('recipe-json',JSON.stringify({
  ...data,display:{...data.display,colorScheme:'light'},
 })),wixData);
 assert.deepEqual(await shellColors(),['rgb(255, 255, 255)','rgb(23, 37, 84)']);
 await guide.goto(origin+base+'integrations/#wix');
 await guide.getByRole('heading',{name:'Embed a recipe URL in Wix'}).waitFor();
 assert.equal(await guide.getByRole('tab',{name:'Embed URL Recommended'}).getAttribute('aria-selected'),'true');
 assert.match(await guide.getByRole('tabpanel').textContent(),/Direct link/);
 await guide.getByRole('tab',{name:'Web Component',exact:true}).click();
 await guide.getByRole('heading',{name:'Add a Web Component to Wix'}).waitFor();
 assert.match(await guide.getByRole('tabpanel').textContent(),/Embed HTML/);
 await guide.getByRole('tab',{name:'AI assisted',exact:true}).click();
 const wixPrompt=await guide.getByRole('textbox',{name:'Wix integration prompt'}).inputValue();
 assert.match(wixPrompt,/QUICKSTART/);assert.match(wixPrompt,/Do not recreate the renderer/);
 await guide.getByRole('button',{name:'Copy prompt'}).click();
 await guide.getByRole('status').filter({hasText:'Copied to clipboard.'}).waitFor();
 assert.equal(await readClipboard(guide),wixPrompt);
 assert.ok(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log('Wix: widget registration, combined JSON, interaction, invalid input recovery, independent instances and integration tabs passed.');
 console.log('Shopify: actual loader, escaped data fixture, on-demand engine, malformed input, independent blocks and integration tabs passed.');
 console.log('Web integration: default recommended tab, keyboard navigation, all panels, both copy buttons, mobile layout and legacy redirects passed.');
 console.log('Playground: both HTML downloads preserve identical recipe/display JSON and render interactive table and graph.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
