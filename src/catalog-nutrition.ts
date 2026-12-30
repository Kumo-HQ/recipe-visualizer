import type {Nutrition} from './schema';
import {MAIN_ROOT,fetchCatalogJson} from './catalog-source';

const keys=['energyKcal','proteinG','fatG','carbohydrateG'] as const;
const validId=(id:string)=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
function record(value:unknown):Nutrition|undefined {
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const v=value as Record<string,unknown>,basis=v.basis as Record<string,unknown>|undefined;
 if(!basis||typeof basis.amount!=='number'||!Number.isFinite(basis.amount)||basis.amount<=0||(basis.unit!=='g'&&basis.unit!=='ml')||typeof v.source!=='string'||!v.source.trim())return;
 for(const key of keys){const n=v[key];if(n!==undefined&&(typeof n!=='number'||!Number.isFinite(n)||n<0))return;}
 const result:Nutrition={basis:{amount:basis.amount,unit:basis.unit},source:v.source};
 for(const key of keys){const n=v[key];if(typeof n==='number')result[key]=n;}
 return result;
}

const publicRecords=new Map<string,Nutrition>();
const requests=new Map<string,Promise<void>>();
let indexRequest:Promise<void>|undefined,expires=0,generation=0;
export function publicNutrition(id:string){return publicRecords.get(id);}
export async function readCatalogNutrition(root:string,id:string):Promise<Nutrition|undefined>{
 if(!validId(id))return;
 try{return record(await fetchCatalogJson(root+'ingredients/'+id+'/nutrition.json'));}catch{return;}
}

/** The published root aggregate is a generated read-only optimization; individual records are the authoritative editing source. */
export async function loadCatalogNutrition(ids:string[]){
 const selected=[...new Set(ids.filter(validId))];
 if(!selected.length)return;
 if(!indexRequest||Date.now()>=expires){
  const token=++generation;
  expires=Date.now()+60_000;requests.clear();publicRecords.clear();
  indexRequest=fetchCatalogJson(MAIN_ROOT+'nutrition.json').then(value=>{
   if(token!==generation||!value||typeof value!=='object'||Array.isArray(value))return;
   for(const [id,raw] of Object.entries(value)){if(!validId(id))continue;const n=record(raw);if(n)publicRecords.set(id,n);}
  }).catch(()=>{});
 }
 const token=generation;
 await indexRequest;
 if(token!==generation)return;
 await Promise.all(selected.filter(id=>!publicRecords.has(id)).map(id=>{
  let request=requests.get(id);
  if(!request){request=readCatalogNutrition(MAIN_ROOT,id).then(n=>{if(n&&generation===token)publicRecords.set(id,n);});requests.set(id,request);}
  return request;
 }));
}
