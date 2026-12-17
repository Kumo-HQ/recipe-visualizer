import {defineConfig} from 'vite';
export default defineConfig({publicDir:false,build:{outDir:'public/library',emptyOutDir:true,lib:{entry:'src/library-entry.ts',name:'RecipeVisualizer',formats:['es','iife'],fileName:(format)=> format==='iife'?'recipe-visualizer-standalone.js':'recipe-visualizer.js',cssFileName:'recipe-visualizer'}}});
