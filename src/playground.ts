import type {Recipe} from './core';
const libraryUrl = new URL('./library/recipe-visualizer.js', document.baseURI).href;
const {compute,table,graph,timelineGraph}: typeof import('./library') = await import(/* @vite-ignore */ libraryUrl);
import {examples} from './example';
import './style.css';
const app=document.querySelector('#app')!;
app.innerHTML='<header><h1>Recipe Visualizer</h1><p>One recipe · multiple views</p></header><div class="workspace"><section><h2>Recipe JSON</h2><label for="examples">Example recipe</label> <select id="examples"></select><textarea aria-label="Recipe JSON" spellcheck="false"></textarea><button id="render">Render recipe</button> <button id="reset">Reset example</button><p id="error" role="alert"></p></section><section><h2 id="title"></h2><h3>Ingredient timeline</h3><div id="table" class="preview"></div><h3>Dependency graph (compact)</h3><div id="graph" class="preview"></div><h3>Dependency graph with vertical timeline</h3><div id="timeline-graph" class="preview"></div></section></div>';
const editor=app.querySelector('textarea')!;const error=app.querySelector('#error')!;let generation=0;
async function render(){const current=++generation;error.textContent='';try{const model=compute(JSON.parse(editor.value) as Recipe);const t=table(model);const timeline=timelineGraph(model);const g=await graph(model);if(current!==generation)return;app.querySelector('#title')!.textContent=model.recipe.title;app.querySelector('#table')!.replaceChildren(t);app.querySelector('#graph')!.replaceChildren(g);app.querySelector('#timeline-graph')!.replaceChildren(timeline);}catch(e){if(current===generation)error.textContent=String(e);}}
const picker=app.querySelector<HTMLSelectElement>('#examples')!;
examples.forEach((recipe,i)=>picker.add(new Option(recipe.title,String(i))));
function reset(){editor.value=JSON.stringify(examples[Number(picker.value)]??examples[0],null,2);void render();}
picker.addEventListener('change',reset);
app.querySelector('#render')!.addEventListener('click',()=>void render());app.querySelector('#reset')!.addEventListener('click',reset);reset();
