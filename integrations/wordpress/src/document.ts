import {validateRecipe,validateDisplay,type Recipe,type DisplayConfig} from '../../../src/library';

export const MAX_JSON_SIZE=1024*1024;
export function parseDocuments(recipeText:string,displayText='{}'){
 if(new TextEncoder().encode(recipeText).byteLength+new TextEncoder().encode(displayText).byteLength>MAX_JSON_SIZE)throw new Error('Recipe JSON exceeds 1 MB.');
 const input=JSON.parse(recipeText);
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Expected a recipe object.');
 const combined='recipe' in input;
 return {recipe:validateRecipe(combined?input.recipe:input),display:validateDisplay(combined?input.display??{}:JSON.parse(displayText||'{}'))};
}
// Offline projection is deliberately separate from stored recipe and display JSON.
// Strip technique IDs only in the runtime copy because opening technique details can fetch metadata.
// Preserve source-none settings and safe supplied emoji; never resolve a remote URL in offline mode.
export function runtimeDocuments(recipe:Recipe,display:DisplayConfig,externalArtwork:boolean){
 if(externalArtwork)return {recipe,display};
 const copy=structuredClone(recipe),prefs=structuredClone(display);
 const global=display.ingredientImages?.source??recipe.ingredientImages?.source;
 copy.ingredientImages={source:global==='none'?'none':'emoji'};
 copy.ingredients=copy.ingredients.map(i=>({...i,image:{source:i.image?.source==='none'||(!i.image?.source&&global==='none')?'none':'emoji',...(i.image?.source==='emoji'&&i.image.value?{value:i.image.value}:{})}}));
 copy.actions=copy.actions.map(a=>({...a,techniques:[],image:a.image?.source==='none'?{source:'none'}:{source:'emoji',value:a.image?.source==='emoji'&&a.image.value?a.image.value:'🍴'}}));
 prefs.ingredientImages={source:global==='none'?'none':'emoji'};
 prefs.controls={...prefs.controls,artworkStyleSwitcher:false};
 return {recipe:copy,display:prefs};
}
