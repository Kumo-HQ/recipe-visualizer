import {mountHeader} from './shared/header';
mountHeader('Docs');
const root=new URL(import.meta.env.BASE_URL,location.origin).href;
const main=document.querySelector<HTMLElement>('#docs')!;
main.style.cssText='max-width:1000px;margin:0 auto;padding:40px 20px 80px;line-height:1.65';
main.innerHTML='<h1>Integration documentation</h1><p>Render the same portable recipe JSON in any website. Use an iframe for quick embedding or JavaScript for independently positioned controls.</p><nav style="display:flex;gap:16px;flex-wrap:wrap"><a href="#quick">Quick start</a><a href="#components">Components</a><a href="#state">Custom controls</a><a href="#iframe">Iframe</a><a href="#cleanup">Lifecycle</a></nav>';
function section(id:string,title:string,description:string,code:string){const el=document.createElement('section');el.id=id;el.style.cssText='margin-top:40px;scroll-margin-top:90px';const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=description;const pre=document.createElement('pre');pre.style.cssText='padding:18px;border:1px solid var(--border);border-radius:12px;background:var(--surface);overflow:auto;font-size:13px;line-height:1.6';const c=document.createElement('code');c.textContent=code;pre.append(c);const b=document.createElement('button');b.textContent='Copy code';b.onclick=async()=>{try{await navigator.clipboard.writeText(code);b.textContent='Copied';}catch{b.textContent='Select code to copy';}};el.append(h,p,b,pre);main.append(el);}
section('quick','1. Browser JavaScript','No framework or npm installation required. Supply a public HTTPS recipe JSON URL with CORS enabled, or pass your own recipe object.',`<div id="recipe"></div>
<script type="module">
import { loadRecipeUrl, createRecipeController, mountRecipeView }
  from "${root}library/recipe-visualizer.js";
const recipe = await loadRecipeUrl("https://example.com/recipe.json");
const controller = createRecipeController(recipe, { view: "graph" });
const dispose = mountRecipeView(document.querySelector("#recipe"), controller);
</script>`);
section('components','2. Independent controls','Each control returns an element and a dispose function. Mount them anywhere in the same document, using one controller per recipe.',`import { viewSwitcher, iconSwitcher, servingControl }
  from "${root}library/recipe-visualizer.js";
// Reuse the controller created above.
const views = viewSwitcher(controller);
const icons = iconSwitcher(controller);
const servings = servingControl(controller);
document.querySelector("#toolbar").append(views.element);
document.querySelector("#sidebar").append(icons.element, servings.element);`);
section('state','3. Custom UI and shared state','Use your own buttons or framework components. Views: table, graph, timeline. Icons: all, ingredients, steps, none. Serving changes affect adjustable recipes only. These are runtime settings, not edits to the source JSON.',`controller.set({ view: "table", icons: "none", servings: 4 });
const unsubscribe = controller.subscribe(state => console.log(state));
console.log(controller.state);`);
section('iframe','4. Direct links and iframes','Use Playground to generate a real link from inline recipe JSON or a public URL. Controls inside one iframe share state. Separate iframes do not synchronize automatically.',`<iframe
  src="${root}embed/?src=https%3A%2F%2Fexample.com%2Frecipe.json&view=graph&tabs=false&servings=true&iconControls=true&title=false"
  width="100%" height="600" style="border:0"
  title="Recipe visualization">
</iframe>`);
section('cleanup','5. Cleanup and styling','Dispose subscriptions and renderers when unmounting. Host applications can style the rv-control-group and rv-serving-stepper classes and use CSS custom properties such as --rv-control-active, --rv-control-active-text and --rv-stepper-border. Recipe theme colors travel in JSON.',`unsubscribe();
views.dispose();
icons.dispose();
servings.dispose();
dispose();`);
const link=document.createElement('a');link.href='https://github.com/Kumo-HQ/recipe-visualizer';link.textContent='Source repository and README →';main.append(link);
