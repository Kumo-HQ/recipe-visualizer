import {readFileSync} from 'node:fs';
import {importRecipe,compute} from './runtime/core.ts';
try{
 const args=process.argv.slice(2);
 const strict=args.includes('--strict');
 if(strict)args.splice(args.indexOf('--strict'),1);
 if(args.length!==1)throw Error('Usage: node validate.mjs [--strict] recipe.json (or - for stdin)');
 const recipe=importRecipe(readFileSync(args[0]==='-'?0:args[0],'utf8'));
 const model=compute(recipe);
 const warnings=recipe.ingredients.filter(i=>!model.ingredientOrder.includes(i.id)).map(i=>'Unused ingredient: '+i.id);
 if(strict&&warnings.length)throw Error(warnings.join('; '));
 console.log(JSON.stringify({valid:true,schemaVersion:recipe.schemaVersion,title:recipe.title,durationMinutes:Math.max(...model.actions.map(a=>a.end)),actionCount:model.actions.length,ingredientCount:recipe.ingredients.length,usedIngredientCount:model.ingredientOrder.length,zeroDurationActions:model.actions.filter(a=>a.duration===0&&!a.rest).map(a=>a.id),warnings},null,2));
}catch(e){console.log(JSON.stringify({valid:false,error:e.message}));process.exitCode=1;}
