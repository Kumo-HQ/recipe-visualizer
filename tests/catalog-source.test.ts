import {afterEach,describe,expect,it,vi} from 'vitest';
import {MAIN_ROOT,RAW_ROOT,catalogAlternatives,fetchCatalogJson,setArtworkSource} from '../src/catalog-source';
import {loadPublicCatalog,prepareCatalog,previewEntry} from '../src/catalog-preview';
import {resolveIngredient} from '../src/ingredient-catalog';
import type {Nutrition,Recipe} from '../src/schema';

afterEach(()=>vi.unstubAllGlobals());

describe('public cooking catalog',()=>{
 it('uses the public repo via CDN with raw GitHub as a mirror, preserving PR revisions',()=>{
  const path='ingredients/garlic/images/cute-cel.webp';
  expect(catalogAlternatives(MAIN_ROOT+path)).toEqual([MAIN_ROOT+path,RAW_ROOT+path]);
  expect(catalogAlternatives(RAW_ROOT+path)).toEqual([RAW_ROOT+path,MAIN_ROOT+path]);
  const sha='a'.repeat(40);
  expect(catalogAlternatives(RAW_ROOT.replace('/main/','/'+sha+'/')+path)[1]).toBe(MAIN_ROOT.replace('@main/','@'+sha+'/')+path);
  expect(catalogAlternatives('https://example.com/image.webp')).toEqual(['https://example.com/image.webp']);
 });
 it('tries raw GitHub if the CDN fails',async()=>{
  const fetchMock=vi.fn().mockResolvedValueOnce(new Response(null,{status:503})).mockResolvedValueOnce(Response.json({ok:true}));
  vi.stubGlobal('fetch',fetchMock);
  expect(await fetchCatalogJson(MAIN_ROOT+'index.json')).toEqual({ok:true});
  expect(fetchMock.mock.calls.map(c=>c[0])).toEqual([MAIN_ROOT+'index.json',RAW_ROOT+'index.json']);
 });
 it('discovers ingredients added after the package was built without a new package release',async()=>{
  const id='catalog-test-ingredient';
  const ingredient={id,label:'New ingredient'};
  const recipe:Recipe={title:'Demo',ingredients:[ingredient],actions:[{id:'serve',label:'Serve',duration:1,uses:[id],after:[]}],final:'serve'};
  const image='ingredients/'+id+'/images/cute-cel.webp';
  const nutrition:Nutrition={basis:{amount:100,unit:'g'},energyKcal:20,source:'Test source'};
  const fetchMock=vi.fn(async(input:RequestInfo|URL)=>String(input)===MAIN_ROOT+'nutrition.json'?Response.json({[id]:nutrition}):Response.json({ingredients:[{id,name:'New ingredient',emoji:'🥬',images:{'cute-cel':image,'unsafe':'../../invalid.webp'}}],techniques:[]}));
  vi.stubGlobal('fetch',fetchMock);
  expect(resolveIngredient(ingredient,recipe).image).toBeUndefined();
  await loadPublicCatalog(recipe);
  expect(resolveIngredient(ingredient,recipe).image).toEqual(MAIN_ROOT+image);
  expect(resolveIngredient(ingredient,recipe).fallbackEmoji).toEqual('🥬');
  expect(resolveIngredient({...ingredient,image:{fallback:'none'}},recipe).fallbackEmoji).toBeUndefined();
  expect(resolveIngredient({...ingredient,image:{style:'unsafe'}},recipe).image).toBeUndefined();
  await loadPublicCatalog(recipe);
  expect(resolveIngredient(ingredient,recipe).nutrition).toEqual(nutrition);
  expect(fetchMock).toHaveBeenCalledTimes(2);
 });
 it('previews a source-only catalog PR without its generated root index or nutrition file',async()=>{
  const id='source-only-preview-ingredient';
  const ingredient={id,label:'Preview ingredient'};
  const recipe:Recipe={title:'Demo',ingredients:[ingredient],actions:[{id:'serve',label:'Serve',duration:1,uses:[id],after:[]}],final:'serve'};
  const image='ingredients/'+id+'/images/cute-cel.webp';
  const sha='b'.repeat(40);
  const root=RAW_ROOT.replace('/main/','/'+sha+'/');
  const api='https://api.github.com/repos/Kumo-HQ/cooking-catalog/pulls/42';
  const nutrition:Nutrition={basis:{amount:100,unit:'g'},proteinG:7,source:'Test source'};
  const fetchMock=vi.fn(async(input:RequestInfo|URL)=>{
   const url=String(input);
   if(url===MAIN_ROOT+'index.json')return Response.json({ingredients:[],techniques:[]});
   if(url===api)return Response.json({merged:false,head:{sha}});
   if(url===api+'/files?per_page=100&page=1')return Response.json([
    {filename:'ingredients/'+id+'/metadata.json',status:'added'},
    {filename:image,status:'added'},
    {filename:'ingredients/'+id+'/nutrition.json',status:'added'},
   ]);
   if(url===root+'ingredients/'+id+'/metadata.json')return Response.json({id,name:'Preview ingredient',images:{'cute-cel':image}});
   if(url===root+'ingredients/'+id+'/nutrition.json')return Response.json(nutrition);
   return new Response(null,{status:404});
  });
  vi.stubGlobal('fetch',fetchMock);
  try{
   await prepareCatalog(recipe,'42');
   expect(previewEntry('ingredients',id)).toEqual({entry:{id,name:'Preview ingredient',images:{'cute-cel':image}},root});
   expect(resolveIngredient(ingredient,recipe).image).toEqual(root+image);
   expect(resolveIngredient(ingredient,recipe).nutrition).toEqual(nutrition);
   const override:Nutrition={basis:{amount:25,unit:'g'},energyKcal:5,source:'Recipe-specific measurement'};
   expect(resolveIngredient({...ingredient,nutrition:override},recipe).nutrition).toEqual(override);
   const urls=fetchMock.mock.calls.map(c=>String(c[0]));
   expect(urls).toContain(root+'ingredients/'+id+'/metadata.json');
   expect(urls).toContain(root+'ingredients/'+id+'/nutrition.json');
   expect(urls).not.toContain(root+'index.json');
   expect(urls).not.toContain(root+'nutrition.json');
  }finally{await prepareCatalog({title:'Reset',ingredients:[],actions:[],final:''});}
 });
 it('loads a fresh individual nutrition record when the public aggregate is stale and overlays a nutrition-only PR',async()=>{
  const id='nutrition-source-test';
  const ingredient={id,label:'Ingredient'};
  const recipe:Recipe={title:'Test',ingredients:[ingredient],actions:[{id:'serve',label:'Serve',duration:1,uses:[id],after:[]}],final:'serve'};
  const path='ingredients/'+id;
  const sha='c'.repeat(40),root=RAW_ROOT.replace('/main/','/'+sha+'/'),api='https://api.github.com/repos/Kumo-HQ/cooking-catalog/pulls/43';
  const main:Nutrition={basis:{amount:100,unit:'g'},energyKcal:25,source:'Main source'};
  const pending:Nutrition={basis:{amount:100,unit:'g'},energyKcal:30,source:'Updated source'};
  const fetchMock=vi.fn(async(input:RequestInfo|URL)=>{
   const url=String(input);
   if(url===MAIN_ROOT+'nutrition.json')return Response.json({});
   if(url===MAIN_ROOT+'index.json')return Response.json({ingredients:[{id,images:{'cute-cel':path+'/images/cute-cel.webp'}}],techniques:[]});
   if(url===MAIN_ROOT+path+'/nutrition.json')return Response.json(main);
   if(url===api)return Response.json({merged:false,head:{sha}});
   if(url===api+'/files?per_page=100&page=1')return Response.json([{filename:path+'/nutrition.json',status:'modified'}]);
   if(url===root+path+'/nutrition.json')return Response.json(pending);
   return new Response(null,{status:404});
  });
  vi.stubGlobal('fetch',fetchMock);
  try{
   await prepareCatalog(recipe);
   expect(resolveIngredient(ingredient,recipe).nutrition).toEqual(main);
   await prepareCatalog(recipe,'43');
   expect(resolveIngredient(ingredient,recipe).nutrition).toEqual(pending);
   expect(resolveIngredient(ingredient,recipe).image).toEqual(MAIN_ROOT+path+'/images/cute-cel.webp');
   const urls=fetchMock.mock.calls.map(c=>String(c[0]));
   expect(urls).toContain(MAIN_ROOT+path+'/nutrition.json');
   expect(urls).toContain(root+path+'/nutrition.json');
   expect(urls).not.toContain(root+path+'/metadata.json');
   expect(urls).not.toContain(root+'nutrition.json');
  }finally{await prepareCatalog({title:'Reset',ingredients:[],actions:[],final:''});}
 });
 it('retries the image mirror exactly once, then falls back without a broken image',()=>{
  class MockImage extends EventTarget {
   namespaceURI='http://www.w3.org/1999/xhtml';
   attributes:Record<string,string>={};
   setAttribute(k:string,v:string){this.attributes[k]=v;}
  }
  const img=new MockImage();
  const fallback=vi.fn();
  const path='ingredients/garlic/images/cute-cel.webp';
  setArtworkSource(img as unknown as HTMLImageElement,MAIN_ROOT+path,fallback);
  expect(img.attributes.src).toBe(MAIN_ROOT+path);
  img.dispatchEvent(new Event('error'));
  expect(img.attributes.src).toBe(RAW_ROOT+path);
  expect(fallback).not.toHaveBeenCalled();
  img.dispatchEvent(new Event('error'));
  img.dispatchEvent(new Event('error'));
  expect(fallback).toHaveBeenCalledTimes(1);
 });
});
