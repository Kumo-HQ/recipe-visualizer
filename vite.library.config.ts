import {defineConfig} from 'vite';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {standaloneHtml} from './src/frontend/standalone-html';
import {englishExamples} from './src/example';
export default defineConfig({publicDir:false,plugins:[{name:'recipe-visualizer-standalone-template',async closeBundle(){
 const dir=resolve('public/library');
 const [script,css]=await Promise.all([readFile(resolve(dir,'recipe-visualizer-standalone.js'),'utf8'),readFile(resolve(dir,'recipe-visualizer.css'),'utf8')]);
 await writeFile(resolve(dir,'recipe-visualizer-template.html'),standaloneHtml(englishExamples[0],{view:'graph'},script,css));
}}],build:{outDir:'public/library',emptyOutDir:true,lib:{entry:'src/library-entry.ts',name:'RecipeVisualizer',formats:['es','iife'],fileName:(format)=> format==='iife'?'recipe-visualizer-standalone.js':'recipe-visualizer.js',cssFileName:'recipe-visualizer'}}});
