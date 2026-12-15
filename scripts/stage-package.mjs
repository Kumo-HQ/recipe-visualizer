import {baselineVersion} from './release-version.mjs';
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
const {baseline}=JSON.parse(await readFile(new URL('../package-release.json',import.meta.url),'utf8'));
const dir=new URL('../dist-package/',import.meta.url);
await mkdir(dir,{recursive:true});
for(const file of ['recipe-visualizer.js','recipe-visualizer.css']){
 try{await copyFile(new URL('../public/library/'+file,import.meta.url),new URL(file,dir));}
 catch(e){if(file.endsWith('.css')&&e.code==='ENOENT')await writeFile(new URL(file,dir),'/* No extracted CSS. */\n');else throw e;}
}
await copyFile(new URL('../README.md',import.meta.url),new URL('README.md',dir));
await writeFile(new URL('package.json',dir),JSON.stringify({name:'@kumo-hq/recipe-visualizer',version:baselineVersion(baseline),repository:{type:'git',url:'git+https://github.com/Kumo-HQ/recipe-visualizer.git'},type:'module',main:'./recipe-visualizer.js',types:'./types/library.d.ts',exports:{'.':{types:'./types/library.d.ts',import:'./recipe-visualizer.js'},'./style.css':'./recipe-visualizer.css'},files:['recipe-visualizer.js','recipe-visualizer.css','types','README.md'],publishConfig:{access:'public'}},null,2)+'\n');
