import {defineConfig} from 'vite';
export default defineConfig({publicDir:false,build:{outDir:'public/library',emptyOutDir:true,lib:{entry:'src/library-entry.ts',formats:['es'],fileName:()=> 'recipe-visualizer.js',cssFileName:'recipe-visualizer'}}});
