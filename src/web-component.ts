import {validateRecipe,importRecipe} from './core';
import {validateDisplay,importDisplay,type DisplayConfig,type VersionedDisplay} from './display';
import type {Recipe} from './schema';
import {loadRecipeUrl,loadDisplayUrl,MAX_JSON} from './embed-source';
import {createRecipeController,mountRecipeControls,mountRecipeView,type RecipeController} from './recipe-controller';
import tableCss from './table.css?inline';

const tag='recipe-visualizer';
const css=tableCss+`
:host{display:block;min-width:0;color-scheme:light;--surface:#fff;--text:#172554;--border:#cbd5e1;--rv-table-border:#64748b;--rv-stepper-border:#94a3b8;--rv-stepper-bg:var(--surface);--rv-stepper-value:var(--text);--rv-control-active:#dbeafe;--rv-control-active-text:#172554;font:14px/1.5 system-ui,sans-serif;color:var(--text)}
:host([data-rv-scheme="dark"]){color-scheme:dark;--surface:#182232;--text:#e2e8f0;--border:#475569;--rv-table-border:#94a3b8;--rv-control-active:#334155;--rv-control-active-text:#e2e8f0}
@media(prefers-color-scheme:dark){:host(:not([data-rv-scheme="light"])){color-scheme:dark;--surface:#182232;--text:#e2e8f0;--border:#475569;--rv-table-border:#94a3b8;--rv-control-active:#334155;--rv-control-active-text:#e2e8f0}}
*,*::before,*::after{box-sizing:border-box} [hidden]{display:none!important}
.rv-shell{min-width:0;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:12px;padding:12px}
h2{font-size:clamp(18px,3vw,24px);line-height:1.3;margin:0 0 12px}
.rv-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-bottom:12px}
.rv-toolbar:empty{display:none}
.rv-visual{overflow:auto;max-width:100%;min-width:0}
button,select{font:inherit;color:inherit}button{cursor:pointer}
.rv-status{overflow-wrap:anywhere;margin:0}.rv-status:empty{display:none}
`;
function limited(text:string){if(new TextEncoder().encode(text).length>MAX_JSON)throw Error('JSON exceeds 1 MB');return text;}
function sourceURL(value:string){return new URL(value,document.baseURI).href;}
function inline(el:HTMLElement,name:string){return Array.from(el.children).find(n=>n.matches('script[type="application/json"][data-'+name+']'))?.textContent??undefined;}

/** Browser-only custom element. Recipe and display are independent inputs. */
export class RecipeVisualizerElement extends HTMLElement {
 static observedAttributes=['recipe-src','display-src','recipe','display'];
 private root:ShadowRoot;
 private observer:MutationObserver;
 private recipeInput:unknown;
 private displayInput:unknown;
 private generation=0;
 private queued=false;
 private cleanup:()=>void=()=>{};
 private controller?:RecipeController;
 constructor(){
  super();this.root=this.attachShadow({mode:'open'});
  this.observer=new MutationObserver(()=>this.schedule());
 }
 get recipe():unknown{return this.recipeInput;}
 set recipe(value:unknown){this.recipeInput=value;this.schedule();}
 get display():unknown{return this.displayInput;}
 set display(value:unknown){this.displayInput=value;this.schedule();}
 /** Runtime settings after user interaction; original display input is not mutated. */
 get currentDisplay():VersionedDisplay|undefined{return this.controller?.display;}
 connectedCallback(){
  // Properties set before the script loads survive custom-element upgrade.
  for(const key of ['recipe','display'] as const){if(Object.prototype.hasOwnProperty.call(this,key)){const value=this[key];delete (this as unknown as Record<string,unknown>)[key];this[key]=value;}}
  this.observer.observe(this,{childList:true,subtree:true,characterData:true});this.schedule();
 }
 disconnectedCallback(){this.observer.disconnect();this.generation++;this.cleanup();this.controller=undefined;}
 attributeChangedCallback(){this.schedule();}
 private schedule(){
  this.generation++;
  if(this.queued)return;
  this.queued=true;
  queueMicrotask(()=>{this.queued=false;if(this.isConnected)void this.render(this.generation);});
 }
 private async readRecipe():Promise<Recipe>{
  if(this.recipeInput!==undefined)return validateRecipe(this.recipeInput);
  const raw=this.getAttribute('recipe')??inline(this,'recipe');
  if(raw!==undefined)return importRecipe(limited(raw));
  const url=this.getAttribute('recipe-src');
  if(url)return loadRecipeUrl(sourceURL(url));
  throw Error('Provide recipe JSON or recipe-src.');
 }
 private async readDisplay():Promise<DisplayConfig>{
  if(this.displayInput!==undefined)return validateDisplay(this.displayInput);
  const raw=this.getAttribute('display')??inline(this,'display');
  if(raw!==undefined)return importDisplay(limited(raw));
  const url=this.getAttribute('display-src');
  return url?loadDisplayUrl(sourceURL(url)):{};
 }
 private async render(generation:number){
  this.cleanup();this.controller=undefined;
  const style=document.createElement('style');style.textContent=css;
  const shell=document.createElement('section');shell.className='rv-shell';
  const status=document.createElement('p');status.className='rv-status';status.setAttribute('role','status');status.textContent='Loading recipe…';
  shell.append(status);this.root.replaceChildren(style,shell);
  const current=()=>this.isConnected&&this.generation===generation;
  try{
   const [recipe,display]=await Promise.all([this.readRecipe(),this.readDisplay()]);
   if(!current())return;
   const c=createRecipeController(recipe,display);this.controller=c;
   this.setAttribute('data-rv-scheme',c.state.colorScheme??'auto');
   const heading=document.createElement('h2');heading.textContent=recipe.title;
   const toolbar=document.createElement('div');toolbar.className='rv-toolbar';
   const view=document.createElement('div');view.className='rv-visual';
   shell.prepend(heading,toolbar,view);status.textContent='';
   const disposers:(()=>void)[]=[];
   this.cleanup=()=>{for(const dispose of disposers.splice(0).reverse())dispose();};
   disposers.push(mountRecipeControls(toolbar,c),mountRecipeView(view,c));
   let initial=true;
   disposers.push(c.subscribe(state=>{
    heading.hidden=state.controls?.title===false;
    this.setAttribute('data-rv-scheme',state.colorScheme??'auto');
    if(!initial)this.dispatchEvent(new CustomEvent('recipe-display-change',{detail:structuredClone(state),bubbles:true,composed:true}));
    initial=false;
   }));
   this.dispatchEvent(new CustomEvent('recipe-ready',{bubbles:true,composed:true}));
  }catch(error){if(!current())return;this.cleanup();this.controller=undefined;status.textContent='Unable to render recipe: '+(error instanceof Error?error.message:String(error));this.dispatchEvent(new CustomEvent('recipe-error',{detail:status.textContent,bubbles:true,composed:true}));}
 }
}
declare global {interface HTMLElementTagNameMap {'recipe-visualizer':RecipeVisualizerElement}}
if(!customElements.get(tag))customElements.define(tag,RecipeVisualizerElement);
