import {afterEach,describe,expect,it,vi} from 'vitest';
import {MAIN_ROOT,RAW_ROOT,catalogAlternatives,fetchCatalogJson,setArtworkSource} from '../src/catalog-source';
import {loadPublicCatalog} from '../src/catalog-preview';
import {resolveIngredient} from '../src/ingredient-catalog';
import type {Recipe} from '../src/schema';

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
  const fetchMock=vi.fn().mockResolvedValue(Response.json({ingredients:[{id,name:'New ingredient',emoji:'🥬',images:{'cute-cel':image,'unsafe':'../../invalid.webp'}}],techniques:[]}));
  vi.stubGlobal('fetch',fetchMock);
  expect(resolveIngredient(ingredient,recipe).image).toBeUndefined();
  await loadPublicCatalog(recipe);
  expect(resolveIngredient(ingredient,recipe).image).toEqual(MAIN_ROOT+image);
  expect(resolveIngredient(ingredient,recipe).fallbackEmoji).toEqual('🥬');
  expect(resolveIngredient({...ingredient,image:{fallback:'none'}},recipe).fallbackEmoji).toBeUndefined();
  expect(resolveIngredient({...ingredient,image:{style:'unsafe'}},recipe).image).toBeUndefined();
  await loadPublicCatalog(recipe);
  expect(fetchMock).toHaveBeenCalledTimes(1);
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
