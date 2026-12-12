import {createRecipeController,viewSwitcher,displaySettings,iconSwitcher,servingControl,mountRecipeView} from './library';
import {loadRecipeUrl,decodeRecipe} from './embed-source';
import type {IconMode} from './schema';
import type {RecipeView} from './recipe-controller';
import './embed.css';
const app=document.querySelector<HTMLElement>('#app')!;
// Measure the content, not the iframe viewport: the parent must be able to shrink it too.
function reportEmbedHeight() {
  if (window.parent === window) return;
  let previousHeight = 0;
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (height <= 0 || height === previousHeight) return;
      previousHeight = height;
      // Only the numeric layout height is shared. The embedding site may have any origin.
      window.parent.postMessage({ type: 'recipe-visualizer:height', height }, '*');
    });
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(document.body, { box: 'border-box' });
  schedule();
}

reportEmbedHeight();
async function start(){const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1));const src=q.get('src'),inline=h.get('recipe');if(!src&&!inline){app.textContent='Provide a public recipe JSON URL using ?src= or an inline recipe using #recipe=.';return;}app.textContent='Loading recipe…';const recipe=src?await loadRecipeUrl(src):await decodeRecipe(inline!);const theme=q.get('theme');if(theme==='light'||theme==='dark')document.documentElement.dataset.theme=theme;const icons=q.get('icons');const view=q.get('view');const layout=q.get('ganttLayout');const c=createRecipeController(recipe,{graphLayout:q.get('graphLayout')==='timeline'?'timeline':'compact',ganttLayout:layout==='overview'||layout==='lanes'?layout:'inline',view:(['table','graph','timeline','gantt'].includes(view??'')?view:'table') as RecipeView,...(icons&&['all','ingredients','steps','none'].includes(icons)?{icons:icons as IconMode}:{})});app.replaceChildren();const header=document.createElement('header'),title=document.createElement('h1'),controls=document.createElement('div'),visual=document.createElement('section');title.textContent=recipe.title;if(q.get('title')!=='false')header.append(title);header.append(controls);app.append(header,visual);visual.className='embed-visual';if(c.adjustable&&q.get('servings')!=='false')controls.append(servingControl(c).element);if(q.get('tabs')!=='false')controls.append(viewSwitcher(c).element,displaySettings(c).element);if(q.get('iconControls')==='true')controls.append(iconSwitcher(c).element);mountRecipeView(visual,c);}
void start().catch(e=>{app.textContent='Unable to load recipe: '+(e instanceof Error?e.message:String(e));});
