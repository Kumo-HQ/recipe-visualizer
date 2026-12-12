import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {importRecipe,exportRecipe} from './runtime/core.ts';
try{
 const [file,...args]=process.argv.slice(2);
 if(!file)throw Error('Usage: node generate-link.mjs recipe.json [view=graph] [graphLayout=timeline]');
 const allowed={view:['table','graph','gantt'],graphLayout:['compact','timeline'],ganttLayout:['inline','overview','lanes'],icons:['all','ingredients','steps','none'],theme:['light','dark'],title:['true','false'],tabs:['true','false'],servings:['true','false'],iconControls:['true','false']};
 const url=new URL('https://kumo-hq.github.io/recipe-visualizer/embed/');
 for(const arg of args){const [key,value,...rest]=arg.split('=');if(key==='target'&&!rest.length&&['playground','embed'].includes(value)){url.pathname='/recipe-visualizer/'+value+'/';continue;}if(rest.length||(key==='pr'?!/^[1-9]\d*(,[1-9]\d*){0,4}$/.test(value):!Object.hasOwn(allowed,key)||!allowed[key].includes(value)))throw Error('Invalid option: '+arg);url.searchParams.set(key,value);}
 const data=Buffer.from(exportRecipe(importRecipe(readFileSync(file==='-'?0:file,'utf8'))),'utf8');
 if(data.length>1048576)throw Error('Recipe exceeds 1 MiB');
 url.hash='recipe='+gzipSync(data).toString('base64url');
 if(url.href.length>8192)throw Error('Embed URL exceeds 8 KB; use a public HTTPS JSON source with permission.');
 console.log(url.href);
}catch(e){console.error(e.message);process.exitCode=1;}
