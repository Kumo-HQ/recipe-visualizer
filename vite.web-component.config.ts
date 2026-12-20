import {defineConfig} from 'vite';
// One browser module, including engine and shadow-root CSS. Do not clear the other library outputs.
export default defineConfig({publicDir:false,build:{outDir:'public/library',emptyOutDir:false,lib:{entry:'src/web-component.ts',formats:['es'],fileName:()=> 'recipe-visualizer-element.js'},rollupOptions:{output:{inlineDynamicImports:true}}}});
