import type {Nutrition,Recipe} from './schema';
import {loadCatalogNutrition,readCatalogNutrition} from './catalog-nutrition';
import {MAIN_ROOT,fetchCatalogJson} from './catalog-source';
export {MAIN_ROOT} from './catalog-source';
type Entry={id:string;name?:string;category?:string;emoji?:string;translations?:Record<string,string>;images?:Record<string,string>;description?:string;media?:unknown[]};
let generation=0;
const publicEntries=new Map<string,{entry:Entry;root:string}>();
const metadataRequests=new Map<string,Promise<void>>();
let indexRequest:Promise<void>|undefined;
let indexExpires=0;
export function publicEntry(kind:string,id:string){return publicEntries.get(kind+'/'+id);}
function storePublic(kind:string,id:string,value:unknown){
 if(!value||typeof value!=='object'||(value as Entry).id!==id)return;
 const v=value as Entry;
 const images=Object.fromEntries(Object.entries(v.images??{}).filter(([,p])=>safeCatalogImage(kind,id,p)));
 publicEntries.set(kind+'/'+id,{entry:{...v,images},root:MAIN_ROOT});
}
export async function loadPublicCatalog(recipe:Recipe){
 const keys=[...new Set([...recipe.ingredients.map(i=>'ingredients/'+(i.catalogId??i.id)),...recipe.actions.flatMap(a=>(a.techniques??[]).map(t=>'techniques/'+t))])].filter(k=>/^(ingredients|techniques)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k));
 if(!keys.length)return;
 const nutrition=loadCatalogNutrition(keys.filter(k=>k.startsWith('ingredients/')).map(k=>k.split('/')[1]));
 if(!indexRequest||Date.now()>=indexExpires){
  indexExpires=Date.now()+60_000;
  metadataRequests.clear();
  indexRequest=fetchCatalogJson(MAIN_ROOT+'index.json').then(value=>{
   if(!value||typeof value!=='object')return;
   const index=value as Record<string,unknown>;
   for(const kind of ['ingredients','techniques']){const list=index[kind];if(!Array.isArray(list))continue;for(const v of list)if(v&&typeof v.id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.id))storePublic(kind,v.id,v);}
  }).catch(()=>{});
 }
 await Promise.all([indexRequest,nutrition]);
 await Promise.all(keys.filter(k=>!publicEntries.has(k)).map(key=>{
  let pending=metadataRequests.get(key);
  if(!pending){const [kind,id]=key.split('/');pending=fetchCatalogJson(MAIN_ROOT+key+'/metadata.json').then(v=>storePublic(kind,id,v)).catch(()=>{});metadataRequests.set(key,pending);}
  return pending;
 }));
}
const entries=new Map<string,{entry:Entry;root:string}>();
const nutritionEntries=new Map<string,Nutrition|null>();
export function previewNutrition(id:string){return nutritionEntries.get(id);}
export function previewEntry(kind:string,id:string){return entries.get(kind+'/'+id);}
export function parseCatalogPRs(value:string){if(!/^[1-9]\d*(,[1-9]\d*){0,4}$/.test(value))throw Error('Use up to five positive catalog PR numbers');const ids=[...new Set(value.split(',').map(Number))];if(ids.some(n=>!Number.isSafeInteger(n)))throw Error('Invalid PR number');return ids;}
export function safeCatalogImage(kind:string,id:string,path:unknown):path is string{return typeof path==='string'&&path.startsWith(kind+'/'+id+'/images/')&&/^[a-zA-Z0-9_/-]+\.(webp|png|jpg|jpeg)$/i.test(path)&&!path.includes('..');}
async function json(url:string):Promise<any>{return fetchCatalogJson(url);}
export async function prepareCatalog(recipe:Recipe,pr?:string){const token=++generation;const next=new Map<string,{entry:Entry;root:string}>();const nextNutrition=new Map<string,Nutrition|null>();const warnings:string[]=[];const keys=[...new Set([...recipe.ingredients.map(i=>'ingredients/'+(i.catalogId??i.id)),...recipe.actions.flatMap(a=>(a.techniques??[]).map(t=>'techniques/'+t))])].filter(k=>/^(ingredients|techniques)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k));
 const ingredientIds=keys.filter(k=>k.startsWith('ingredients/')).map(k=>k.split('/')[1]);
 const publicNutritionRequest=loadCatalogNutrition(ingredientIds);
 async function load(key:string,root:string){try{const v=await json(root+key+'/metadata.json');const [kind,id]=key.split('/');if(!v||v.id!==id)return;const images=Object.fromEntries(Object.entries(v.images??{}).filter(([,p])=>safeCatalogImage(kind,id,p)));next.set(key,{entry:{...v,images},root});}catch{}}
 // Prefer one current catalog index request, then fetch individual metadata for missing entries.
 try{const index=await json(MAIN_ROOT+'index.json');for(const kind of ['ingredients','techniques'] as const){const list=index[kind];if(!Array.isArray(list))continue;for(const v of list){if(!v||typeof v.id!=='string')continue;const key=kind+'/'+v.id;if(!keys.includes(key))continue;const images=Object.fromEntries(Object.entries(v.images??{}).filter(([,p])=>safeCatalogImage(kind,v.id,p)));next.set(key,{entry:{...v,images},root:MAIN_ROOT});}}}catch{}
 await Promise.all([publicNutritionRequest,...keys.filter(k=>!next.has(k)).map(k=>load(k,MAIN_ROOT))]);
 if(!pr){const missing=keys.filter(k=>!next.has(k));if(missing.length)warnings.push('Catalog metadata unavailable: '+missing.join(', '));if(token===generation){entries.clear();nutritionEntries.clear();for(const [k,v] of next)entries.set(k,v);}return warnings;}
 for(const n of parseCatalogPRs(pr)){try{const api='https://api.github.com/repos/Kumo-HQ/cooking-catalog/pulls/'+n;const info=await json(api);if(info.merged)continue;if(!/^[a-f0-9]{40}$/.test(info.head?.sha??''))throw Error('Missing PR revision');const changed=new Set<string>();const changedNutrition=new Map<string,boolean>();for(let page=1;page<=30;page++){const files=await json(api+'/files?per_page=100&page='+page);if(!Array.isArray(files))throw Error('Invalid file list');for(const file of files){const nutritionMatch=/^ingredients\/([a-z0-9]+(?:-[a-z0-9]+)*)\/nutrition\.json$/.exec(file.filename);if(nutritionMatch){changedNutrition.set(nutritionMatch[1],file.status==='removed');continue;}if(file.status==='removed')continue;const match=/^(ingredients|techniques)\/([a-z0-9-]+)\/(metadata\.json|images\/[^/]+)$/.exec(file.filename);if(match)changed.add(match[1]+'/'+match[2]);}if(files.length<100)break;}const root='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/'+info.head.sha+'/';await Promise.all([...keys.filter(k=>changed.has(k)).map(k=>load(k,root)),...ingredientIds.filter(id=>changedNutrition.has(id)).map(async id=>{if(changedNutrition.get(id)){nextNutrition.set(id,null);return;}const value=await readCatalogNutrition(root,id);if(value)nextNutrition.set(id,value);else warnings.push('Catalog PR #'+n+' nutrition unavailable for '+id+'; using available nutrition.');})]);}catch{warnings.push('Catalog PR #'+n+' could not be loaded; using available catalog artwork.');}}
 const missing=keys.filter(k=>!next.has(k));if(missing.length)warnings.push('Catalog metadata unavailable: '+missing.join(', '));
 if(token===generation){entries.clear();nutritionEntries.clear();for(const [k,v] of next)entries.set(k,v);for(const [id,value] of nextNutrition)nutritionEntries.set(id,value);}return warnings;
}
