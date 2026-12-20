import type {Recipe} from '../schema';
import type {DisplayConfig} from '../display';
const json=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c');
/** The trusted library assets are built from the same entry as the npm package. */
export function standaloneHtml(recipe:Recipe,display:DisplayConfig,script:string,css:string,catalogPR?:string):string{
 if(!script.trim()||!css.trim()||/<\/script/i.test(script)||/<\/style/i.test(css))throw new Error('The standalone renderer assets are missing or unsafe to inline.');
 const pr=catalogPR&&/^\d+(,\d+)*$/.test(catalogPR)?catalogPR:'';
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recipe Visualizer</title><meta name="recipe-visualizer-template" content="1">
<style>${css}
:root{color-scheme:light;--rv-stepper-border:#94a3b8;--rv-stepper-bg:#fff;--rv-stepper-value:#28552f;--rv-control-active:#dbead7;--rv-control-active-text:#173c31}
:root{--page:#f1f5e9;--panel:#fff;--ink:#173c31;--edge:#cedcc8}
:root[data-theme=dark]{color-scheme:dark;--page:#081f1d;--panel:#102e2a;--ink:#edf7f1;--edge:#285049;--rv-stepper-bg:#102e2a;--rv-stepper-value:#b9f567;--rv-control-active:#285049;--rv-control-active-text:#edf7f1}
body{font:15px/1.5 system-ui,sans-serif;margin:0;background:var(--page);color:var(--ink)}main{max-width:1200px;margin:auto;padding:12px}h1{font-size:clamp(20px,4vw,30px);margin:0 0 12px}#toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px}#visual{overflow:auto;max-width:100%;min-height:240px;background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:10px;box-sizing:border-box}button,select{font:inherit}#status{font-size:13px;color:#855b1c;overflow-wrap:anywhere}#status:empty{display:none}[hidden]{display:none!important}
</style></head><body><main><h1 id="title"></h1><div id="toolbar"></div><div id="visual">Loading recipe…</div><p id="status" role="status"></p></main>
<script id="recipe-data" type="application/json">${json(recipe)}</script>
<script id="display-data" type="application/json">${json(display)}</script>
<script id="catalog-pr-data" type="application/json">${json(pr)}</script>
<script id="recipe-visualizer-engine">${script}</script>
<script>
(async()=>{const visual=document.getElementById('visual'),status=document.getElementById('status');try{
 const lib=RecipeVisualizer;
 const recipe=lib.validateRecipe(JSON.parse(document.getElementById('recipe-data').textContent));
 const display=lib.validateDisplay(JSON.parse(document.getElementById('display-data').textContent));
 const media=matchMedia('(prefers-color-scheme: dark)');
 const updateTheme=()=>{document.documentElement.dataset.theme=display.colorScheme==='dark'||(display.colorScheme!=='light'&&media.matches)?'dark':'light';};
 updateTheme();
 if(display.colorScheme!=='light'&&display.colorScheme!=='dark')media.addEventListener('change',updateTheme);
 const title=document.getElementById('title');title.textContent=recipe.title;title.hidden=display.controls?.title===false;
 const pr=JSON.parse(document.getElementById('catalog-pr-data').textContent);if(pr){try{const warnings=await lib.prepareCatalog(recipe,pr);if(warnings?.length)status.textContent=warnings.join('; ');}catch{status.textContent='Pending catalog artwork could not be loaded.';}}
 const controller=lib.createRecipeController(recipe,display);lib.mountRecipeControls(document.getElementById('toolbar'),controller);lib.mountRecipeView(visual,controller);
}catch(e){visual.textContent='Unable to render recipe.';status.textContent=String(e);}})();
</script></body></html>`;
}
export async function fetchStandaloneAssets(base:string,cacheKey:string){
 const fetchText=async(name:string)=>{const url=new URL(base+'library/'+name,location.origin);url.searchParams.set('build',cacheKey);const r=await fetch(url);if(!r.ok)throw new Error('Unable to load '+name+' ('+r.status+')');return r.text();};
 const [script,css]=await Promise.all([fetchText('recipe-visualizer-standalone.js'),fetchText('recipe-visualizer.css')]);return {script,css};
}
