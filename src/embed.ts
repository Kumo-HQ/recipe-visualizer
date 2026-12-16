import {prepareCatalog} from './catalog-preview';
import {createRecipeController,mountRecipeControls,mountRecipeView} from './library-entry';
import {loadRecipeUrl,decodeRecipe,readDisplaySource} from './embed-source';
const app=document.querySelector<HTMLElement>('#app')!;
async function start(){
 const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1));
 const src=q.get('src'),inline=h.get('recipe');
 if(!src&&!inline){app.textContent='Provide a public recipe JSON URL using ?src= or an inline recipe using #recipe=.';return;}
 app.textContent='Loading recipe…';
 const [recipe,display]=await Promise.all([src?loadRecipeUrl(src):decodeRecipe(inline!),readDisplaySource(q,h)]);
 const warnings=await prepareCatalog(recipe,q.get('pr')??undefined);
 const scheme=display.colorScheme;if(scheme==='light'||scheme==='dark')document.documentElement.dataset.theme=scheme;
 const c=createRecipeController(recipe,display);
 app.replaceChildren();
 const header=document.createElement('header'),title=document.createElement('h1'),controls=document.createElement('div'),visual=document.createElement('section');
 title.textContent=recipe.title;
 if(c.state.controls?.title!==false){const brand=document.createElement('img');brand.src=new URL('../brand-tile.svg',location.href).href;brand.alt='Recipe Visualizer';brand.width=28;brand.height=28;brand.style.cssText='vertical-align:middle;margin-right:8px';title.prepend(brand);header.append(title);}
 header.append(controls);app.append(header,visual);
 if(q.has('pr')||warnings.length){const notice=document.createElement('small');notice.textContent=warnings.join(' ')||'Catalog preview · PR '+q.get('pr');header.append(notice);}
 visual.className='embed-visual';mountRecipeControls(controls,c);mountRecipeView(visual,c);
}
void start().catch(e=>{app.textContent='Unable to load recipe: '+(e instanceof Error?e.message:String(e));});
