import {readFile,writeFile} from 'node:fs/promises';
const [templatePath,recipePath,displayPath,outputPath,pr='']=process.argv.slice(2);
if(!templatePath||!recipePath||!displayPath||!outputPath)throw new Error('Usage: node fill-standalone-html.mjs template.html recipe.json visualizer.json output.html [catalog-pr]');
if(pr&&!/^\d+(,\d+)*$/.test(pr))throw new Error('Catalog PRs must be comma-separated numbers');
const [template,recipe,display]=await Promise.all([templatePath,recipePath,displayPath].map(p=>readFile(p,'utf8')));
if(!template.includes('<meta name="recipe-visualizer-template" content="1">')||!template.includes('<script id="recipe-visualizer-engine">')||!template.includes('lib.mountRecipeView'))throw new Error('Not an official Recipe Visualizer template');
let html=template;
for(const [id,value] of [['recipe-data',JSON.parse(recipe)],['display-data',JSON.parse(display)],['catalog-pr-data',pr]]){
 const pattern=new RegExp('(<script id="'+id+'" type="application/json">)([\\s\\S]*?)(</script>)','g');
 if([...html.matchAll(pattern)].length!==1)throw new Error('Missing or duplicate '+id+' blocks');
 html=html.replace(pattern,(_,before,old,after)=>before+JSON.stringify(value).replace(/</g,'\\u003c')+after);
}
await writeFile(outputPath,html,'utf8');
