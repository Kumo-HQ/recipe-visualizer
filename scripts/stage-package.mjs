import {baselineVersion} from './release-version.mjs';
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
const {baseline}=JSON.parse(await readFile(new URL('../package-release.json',import.meta.url),'utf8'));
const dir=new URL('../dist-package/',import.meta.url);
await mkdir(dir,{recursive:true});
for(const file of ['recipe-visualizer.js','recipe-visualizer.css','recipe-visualizer-element.js']){
 await copyFile(new URL('../public/library/'+file,import.meta.url),new URL(file,dir));
}
await copyFile(new URL('../public/recipe.schema.json',import.meta.url),new URL('recipe.schema.json',dir));
await copyFile(new URL('../README.md',import.meta.url),new URL('README.md',dir));
await copyFile(new URL('../LICENSE',import.meta.url),new URL('LICENSE',dir));
await writeFile(new URL('package.json',dir),JSON.stringify({name:'@kumo-hq/recipe-visualizer',version:baselineVersion(baseline),license:'MIT',repository:{type:'git',url:'git+https://github.com/Kumo-HQ/recipe-visualizer.git'},type:'module',main:'./recipe-visualizer.js',types:'./types/library.d.ts',exports:{'.':{types:'./types/library.d.ts',import:'./recipe-visualizer.js'},'./style.css':'./recipe-visualizer.css','./recipe.schema.json':'./recipe.schema.json','./web-component':{types:'./types/web-component.d.ts',import:'./recipe-visualizer-element.js'}},files:['recipe-visualizer.js','recipe-visualizer.css','recipe-visualizer-element.js','types','README.md','LICENSE','recipe.schema.json'],publishConfig:{access:'public'}},null,2)+'\n');
