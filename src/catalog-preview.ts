import type {Recipe} from './schema';
export const MAIN_ROOT='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/main/';
type Entry={id:string;name?:string;category?:string;emoji?:string;translations?:Record<string,string>;images?:Record<string,string>;description?:string;media?:unknown[]};
let generation=0;
const entries=new Map<string,{entry:Entry;root:string}>();
export function previewEntry(kind:string,id:string){return entries.get(kind+'/'+id);}
export function parseCatalogPRs(value:string){if(!/^[1-9]\d*(,[1-9]\d*){0,4}$/.test(value))throw Error('Use up to five positive catalog PR numbers');const ids=[...new Set(value.split(',').map(Number))];if(ids.some(n=>!Number.isSafeInteger(n)))throw Error('Invalid PR number');return ids;}
export function safeCatalogImage(kind:string,id:string,path:unknown):path is string{return typeof path==='string'&&path.startsWith(kind+'/'+id+'/images/')&&/^[a-zA-Z0-9_/-]+\.(webp|png|jpg|jpeg)$/i.test(path)&&!path.includes('..');}
async function json(url:string){const r=await fetch(url,{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Catalog request '+r.status);return r.json();}
export async function prepareCatalog(recipe:Recipe,pr?:string){const token=++generation;const next=new Map<string,{entry:Entry;root:string}>();const warnings:string[]=[];const keys=[...new Set([...recipe.ingredients.map(i=>'ingredients/'+(i.catalogId??i.id)),...recipe.actions.flatMap(a=>(a.techniques??[]).map(t=>'techniques/'+t))])].filter(k=>/^(ingredients|techniques)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k));
 async function load(key:string,root:string){try{const v=await json(root+key+'/metadata.json');const [kind,id]=key.split('/');if(!v||v.id!==id)return;const images=Object.fromEntries(Object.entries(v.images??{}).filter(([,p])=>safeCatalogImage(kind,id,p)));next.set(key,{entry:{...v,images},root});}catch{}}
 await Promise.all(keys.map(k=>load(k,MAIN_ROOT)));
 if(!pr){if(token===generation){entries.clear();for(const [k,v] of next)entries.set(k,v);}return warnings;}
 for(const n of parseCatalogPRs(pr)){try{const api='https://api.github.com/repos/Kumo-HQ/cooking-catalog/pulls/'+n;const info=await json(api);if(info.merged)continue;if(!/^[a-f0-9]{40}$/.test(info.head?.sha??''))throw Error('Missing PR revision');const changed=new Set<string>();for(let page=1;page<=30;page++){const files=await json(api+'/files?per_page=100&page='+page);if(!Array.isArray(files))throw Error('Invalid file list');for(const file of files){if(file.status==='removed')continue;const match=/^(ingredients|techniques)\/([a-z0-9-]+)\/(metadata\.json|images\/[^/]+)$/.exec(file.filename);if(match)changed.add(match[1]+'/'+match[2]);}if(files.length<100)break;}const root='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/'+info.head.sha+'/';await Promise.all(keys.filter(k=>changed.has(k)).map(k=>load(k,root)));}catch{warnings.push('Catalog PR #'+n+' could not be loaded; using available catalog artwork.');}}
 if(token===generation){entries.clear();for(const [k,v] of next)entries.set(k,v);}return warnings;
}
