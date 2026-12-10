import {defineConfig} from 'vite';
export default defineConfig({build:{target:'esnext',rollupOptions:{input:{home:'index.html',playground:'playground/index.html',studio:'studio/index.html',docs:'docs/index.html',embed:'embed/index.html'}}}});
