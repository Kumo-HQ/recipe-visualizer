export const SCHEMA_VERSION='1.0' as const;
export type Quantity=string|{amount:number;unit:string;scaling?:'linear'|'fixed'}|{text:string;scaling?:'none'};
export type Servings={mode:'generic'}|{mode:'adjustable';base:number};
export interface ImageConfig {source?:'catalog'|'emoji'|'url'|'none';style?:string;fallback?:'emoji'|'none';value?:string}
export interface Nutrition {basis:{amount:number;unit:'g'|'ml'};energyKcal?:number;proteinG?:number;fatG?:number;carbohydrateG?:number;source?:string}
export interface Ingredient {id:string;label:string;quantity?:Quantity;catalogId?:string;translations?:Record<string,string>;image?:ImageConfig;nutrition?:Nutrition}
export interface Action {id:string;label:string;after:string[];uses:string[];duration:number;note?:string;techniques?:string[];instructions?:string;image?:ImageConfig}
export type IconMode='all'|'ingredients'|'steps'|'none';
export function iconsEnabled(recipe:Pick<Recipe,'iconMode'|'showIcons'>,kind:'ingredient'|'action'){const mode=recipe.iconMode??(recipe.showIcons===false?'none':'all');return mode==='all'||mode===(kind==='ingredient'?'ingredients':'steps');}
export interface Recipe {schemaVersion?:typeof SCHEMA_VERSION;title:string;showIcons?:boolean;iconMode?:IconMode;locale?:string;ingredientImages?:ImageConfig;ingredientDetails?:{enabled?:boolean;showNutrition?:boolean};servings?:Servings;ingredients:Ingredient[];actions:Action[];final:string}
export type VersionedRecipe=Recipe & {schemaVersion:typeof SCHEMA_VERSION;servings:Servings};
function obj(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null&&!Array.isArray(v);}
function str(v:unknown):v is string{return typeof v==='string'&&v.trim().length>0;}
function num(v:unknown):v is number{return typeof v==='number'&&Number.isFinite(v);}
function strings(v:unknown):v is string[]{return Array.isArray(v)&&v.every(str)&&new Set(v).size===v.length;}
function check(ok:unknown,message:string):asserts ok{if(!ok)throw Error(message);}
function validImage(v:unknown){return obj(v)&&(v.source===undefined||['catalog','emoji','url','none'].includes(String(v.source)))&&(v.style===undefined||str(v.style))&&(v.value===undefined||str(v.value))&&(v.fallback===undefined||['emoji','none'].includes(String(v.fallback)));}
export function normalizeRecipe(input:unknown):VersionedRecipe{
 check(obj(input),'Recipe must be an object');
 check(input.schemaVersion===undefined||input.schemaVersion===SCHEMA_VERSION,'Unsupported schema version');
 check(str(input.title)&&str(input.final),'Recipe title and final action are required');
 check(input.locale===undefined||str(input.locale),'Invalid locale');
 check(input.iconMode===undefined||['all','ingredients','steps','none'].includes(String(input.iconMode)),'Invalid icon mode');
 check(input.ingredientImages===undefined||validImage(input.ingredientImages),'Invalid image configuration');
 check(input.ingredientDetails===undefined||(obj(input.ingredientDetails)&&['enabled','showNutrition'].every(k=>{const d=input.ingredientDetails as Record<string,unknown>;return d[k]===undefined||typeof d[k]==='boolean';})),'Invalid details configuration');
 const servings=input.servings===undefined?{mode:'generic'}:input.servings;
 check(obj(servings)&&(servings.mode==='generic'||(servings.mode==='adjustable'&&num(servings.base)&&servings.base>0)),'Invalid servings configuration');
 check(Array.isArray(input.ingredients)&&Array.isArray(input.actions),'Ingredients and actions must be arrays');
 for(const i of input.ingredients){
 check(obj(i)&&str(i.id)&&str(i.label),'Invalid ingredient');
 check(i.catalogId===undefined||str(i.catalogId),'Invalid catalog ID');
 check(i.translations===undefined||(obj(i.translations)&&Object.values(i.translations).every(str)),'Invalid translations');
 check(i.image===undefined||validImage(i.image),'Invalid ingredient image');
 if(i.nutrition!==undefined){const n=i.nutrition;check(obj(n)&&obj(n.basis)&&num(n.basis.amount)&&n.basis.amount>0&&['g','ml'].includes(String(n.basis.unit))&&['energyKcal','proteinG','fatG','carbohydrateG'].every(k=>n[k]===undefined||(num(n[k])&&(n[k] as number)>=0))&&(n.source===undefined||str(n.source)),'Invalid nutrition');}
 const q=i.quantity;
 if(q===undefined||str(q))continue;
 check(obj(q),'Invalid quantity: '+i.id);
 if('amount' in q)check(num(q.amount)&&q.amount>=0&&str(q.unit)&&(q.scaling===undefined||q.scaling==='linear'||q.scaling==='fixed')&&!('text' in q),'Invalid numeric quantity: '+i.id);
 else check(str(q.text)&&(q.scaling===undefined||q.scaling==='none'),'Invalid qualitative quantity: '+i.id);
 }
 for(const a of input.actions)check(obj(a)&&str(a.id)&&str(a.label)&&strings(a.after)&&strings(a.uses)&&num(a.duration)&&a.duration>=0&&(a.note===undefined||typeof a.note==='string')&&(a.techniques===undefined||strings(a.techniques))&&(a.instructions===undefined||typeof a.instructions==='string')&&(a.image===undefined||validImage(a.image)),'Invalid action');
 return {...structuredClone(input),schemaVersion:SCHEMA_VERSION,servings:structuredClone(servings)} as VersionedRecipe;
}
export function scaleIngredients(recipe:VersionedRecipe,target?:number):Ingredient[]{
 if(target!==undefined)check(recipe.servings.mode==='adjustable'&&num(target)&&target>0,'Serving adjustment requires a positive serving size and an adjustable recipe');
 const factor=recipe.servings.mode==='adjustable'?(target??recipe.servings.base)/recipe.servings.base:1;
 return recipe.ingredients.map(i=>{const q=i.quantity;if(q&&typeof q==='object'&&'amount' in q&&q.scaling!=='fixed'){const amount=q.amount*factor;check(Number.isFinite(amount),'Scaled quantity exceeds numeric range');return {...i,quantity:{...q,amount}};}return {...i};});
}
export function formatQuantity(q?:Quantity):string{if(q===undefined)return '';if(typeof q==='string')return q;if('text' in q)return q.text;return Number(q.amount.toPrecision(10))+' '+q.unit;}
