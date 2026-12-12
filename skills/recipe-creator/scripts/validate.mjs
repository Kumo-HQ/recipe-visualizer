import {readFileSync} from 'node:fs';
import {importRecipe,compute} from './runtime/core.ts';
try{
 const args=process.argv.slice(2);
 if(args.length!==1)throw Error('Usage: node validate.mjs recipe.json (or - for stdin)');
 const recipe=importRecipe(readFileSync(args[0]==='-'?0:args[0],'utf8'));
 const model=compute(recipe);
 const warnings=recipe.ingredients.filter(i=>!model.ingredientOrder.includes(i.id)).map(i=>'Unused ingredient: '+i.id);
 console.log(JSON.stringify({valid:true,schemaVersion:recipe.schemaVersion,title:recipe.title,durationMinutes:Math.max(...model.actions.map(a=>a.end)),warnings},null,2));
}catch(e){console.log(JSON.stringify({valid:false,error:e.message}));process.exitCode=1;}
