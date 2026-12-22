import {readFileSync} from 'node:fs';
import {validateRecipe,compute,auditRecipe} from './runtime/core.ts';
try{
 const args=process.argv.slice(2);
 const strict=args.includes('--strict');
 if(strict)args.splice(args.indexOf('--strict'),1);
 if(args.length!==1)throw Error('Usage: node validate.mjs [--strict] recipe.json (or - for stdin)');
 const recipe=validateRecipe(JSON.parse(readFileSync(args[0]==='-'?0:args[0],'utf8')),{requireAllIngredients:strict});
 const model=compute(recipe);
 const audit=auditRecipe(recipe);
 const warnings=audit.unusedIngredients.map(id=>'Unused ingredient: '+id);
 console.log(JSON.stringify({valid:true,schemaVersion:recipe.schemaVersion,title:recipe.title,durationMinutes:Math.max(...model.actions.map(a=>a.end)),actionCount:audit.actionCount,ingredientCount:audit.ingredientCount,usedIngredientCount:audit.usedIngredientCount,zeroDurationActions:audit.zeroDurationActions,warnings},null,2));
}catch(e){console.log(JSON.stringify({valid:false,error:e.message}));process.exitCode=1;}
