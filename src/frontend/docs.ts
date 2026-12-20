import {mountHeader} from './shared/header';
import './docs.css';
mountHeader('How to use');
const root=new URL(import.meta.env.BASE_URL,location.origin).href;
const main=document.querySelector<HTMLElement>('#docs')!;
main.className='docs-layout';
main.innerHTML='<h1>Developer documentation</h1><p>Render the same portable recipe JSON in any website. Use an iframe for quick embedding or JavaScript for independently positioned controls.</p><nav style="display:flex;gap:16px;flex-wrap:wrap"><a href="#quick">Quick start</a><a href="#components">Components</a><a href="#state">Custom controls</a><a href="#iframe">Iframe</a><a href="#cleanup">Lifecycle</a></nav>';
function section(id:string,title:string,description:string,code:string){const el=document.createElement('section');el.id=id;el.style.cssText='margin-top:40px;scroll-margin-top:90px';const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=description;const pre=document.createElement('pre');pre.style.cssText='padding:18px;border:1px solid var(--border);border-radius:12px;background:var(--surface);overflow:auto;font-size:13px;line-height:1.6';const c=document.createElement('code');c.textContent=code;pre.append(c);const b=document.createElement('button');b.className='docs-copy';b.setAttribute('aria-label','Copy code');b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><span>Copy</span>';b.onclick=async()=>{try{await navigator.clipboard.writeText(code);b.querySelector('span')!.textContent='Copied';setTimeout(()=>{b.querySelector('span')!.textContent='Copy';},1800);}catch{b.querySelector('span')!.textContent='Copy manually';}};const block=document.createElement('div');block.className='docs-code-block';const bar=document.createElement('div');bar.className='docs-code-bar';const lang=document.createElement('span');lang.textContent=code.trim().startsWith('<')?'HTML':'JavaScript';bar.append(lang,b);block.append(bar,pre);el.append(h,p,block);main.append(el);}
section('web-component','Web Component','Load one module and use the native custom element. The Pages URL follows main; for production choose an actual published npm version and pin the URL shown below. Both recipe and display JSON can be supplied via HTTPS/CORS URLs, or as separate JavaScript properties.',`<script type="module" src="${root}library/recipe-visualizer-element.js"></script>
<recipe-visualizer recipe-src="https://example.com/recipe.json"
  display-src="https://example.com/display.json"></recipe-visualizer>

<!-- Optional: use an exact published version instead of Pages. -->
<!-- https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@VERSION/recipe-visualizer-element.js -->

<!-- npm (client-side): import '@kumo-hq/recipe-visualizer/web-component'; -->
`);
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
section('state','3. Custom UI and shared state','Use your own buttons or framework components. Views: table, graph, gantt. Graph layouts: compact, timeline (graphLayout). Legacy view=timeline remains supported. Gantt layouts: inline, overview, lanes (set ganttLayout in controller state or embed URL). Icons: all, ingredients, steps, none. Set ingredientOverlay: false to turn off the floating ingredient cards in dependency graphs. Serving changes affect adjustable recipes only. These are runtime settings, not edits to the source JSON.',`controller.set({ view: "table", icons: "none", servings: 4 });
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
const intro=Array.from(main.children).filter(e=>e.tagName!=='SECTION'&&e.tagName!=='NAV');const sections=Array.from(main.querySelectorAll<HTMLElement>('section'));const article=document.createElement('article');article.className='docs-article';const sidebar=document.createElement('aside');sidebar.className='docs-sidebar';const nav=document.createElement('nav');nav.setAttribute('aria-label','Documentation sections');const groups=[{title:'Getting started',items:[['overview','Overview'],['quick','Browser quick start'],['web-component','Web Component']]},{title:'JavaScript API',items:[['components','Reusable components'],['state','Controller and state'],['cleanup','Lifecycle and styling']]},{title:'Integration',items:[['iframe','Links and iframe embeds']]}];for(const group of groups){const heading=document.createElement('h3');heading.textContent=group.title;nav.append(heading);for(const [id,label] of group.items){const a=document.createElement('a');a.href='#'+id;a.textContent=label;a.dataset.doc=id;nav.append(a);}}sidebar.append(nav);const overview=document.createElement('section');overview.id='overview';overview.append(...intro);const pages=[overview,...sections];const mobile=document.createElement('select');mobile.className='docs-mobile-nav';mobile.setAttribute('aria-label','Documentation page');for(const group of groups){const optgroup=document.createElement('optgroup');optgroup.label=group.title;for(const [id,label] of group.items){const option=document.createElement('option');option.value=id;option.textContent=label;optgroup.append(option);}mobile.append(optgroup);}mobile.onchange=()=>{location.hash=mobile.value;};article.append(mobile,...pages);main.replaceChildren(sidebar,article);function showPage(){const id=location.hash.slice(1);const active=pages.some(p=>p.id===id)?id:'overview';for(const page of pages)page.hidden=page.id!==active;for(const a of Array.from(nav.querySelectorAll('a')))if(a.dataset.doc===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');mobile.value=active;window.scrollTo(0,0);}window.addEventListener('hashchange',showPage);showPage();
const link=document.createElement('a');link.href='https://github.com/Kumo-HQ/recipe-visualizer';link.textContent='Source repository and README →';article.append(link);
