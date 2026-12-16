import {importRecipe,compute} from './core';
import type {Recipe} from './schema';
import {validateDisplay,type DisplayConfig} from './display';
export interface SavedRecipe{id:string;recipe:Recipe;display?:DisplayConfig;updated:number}
function db(){return new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('recipe-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('recipes',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function run<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>){const d=await db();try{return await new Promise<T>((resolve,reject)=>{const t=d.transaction('recipes',mode),r=fn(t.objectStore('recipes'));t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error??Error('Storage transaction aborted'));});}finally{d.close();}}
export const listRecipes=()=>run<SavedRecipe[]>('readonly',s=>s.getAll());
export const getRecipe=(id:string)=>run<SavedRecipe|undefined>('readonly',s=>s.get(id));
export async function saveRecipe(recipe:Recipe,id:string=crypto.randomUUID(),display?:DisplayConfig){const valid=importRecipe(JSON.stringify(recipe));compute(valid);await run('readwrite',s=>s.put({id,recipe:valid,...(display?{display:validateDisplay(display)}:{}),updated:Date.now()}));return id;}
export const deleteRecipe=(id:string)=>run('readwrite',s=>s.delete(id));
export function downloadJson(value:unknown,name:string){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
