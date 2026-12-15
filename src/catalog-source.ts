/** The public cooking catalog is the default for every renderer and npm consumer. */
export const MAIN_ROOT='https://cdn.jsdelivr.net/gh/Kumo-HQ/cooking-catalog@main/';
export const RAW_ROOT='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/main/';
const cdnPrefix='https://cdn.jsdelivr.net/gh/Kumo-HQ/cooking-catalog@';
const rawPrefix='https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/';
export function catalogAlternatives(url:string):string[]{
 const prefix=url.startsWith(cdnPrefix)?cdnPrefix:url.startsWith(rawPrefix)?rawPrefix:null;
 if(!prefix)return [url];
 const rest=url.slice(prefix.length);
 // Only mirror known catalog refs, never arbitrary external image URLs.
 if(!/^(main|[a-f0-9]{40})\/[a-zA-Z0-9_./-]+$/.test(rest)||rest.includes('..'))return [url];
 return [url,(prefix===cdnPrefix?rawPrefix:cdnPrefix)+rest];
}
export async function fetchCatalogJson(url:string):Promise<unknown>{
 let failure:unknown;
 for(const candidate of catalogAlternatives(url)){
  try{
   const r=await fetch(candidate,{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
   if(!r.ok)throw Error('Catalog request '+r.status);
   return await r.json();
  }catch(e){failure=e;}
 }
 throw failure??Error('Catalog unavailable');
}
/** Works for HTML img and SVG image. Retries the mirror once, then invokes the caller's fallback. */
export function setArtworkSource(image:HTMLImageElement|SVGImageElement,url:string,onUnavailable:()=>void=()=>image.remove()){
 const sources=catalogAlternatives(url);
 const attr=image.namespaceURI==='http://www.w3.org/2000/svg'?'href':'src';
 let index=0;
 const cleanup=()=>{image.removeEventListener('error',error);image.removeEventListener('load',cleanup);};
 function error(){index++;if(index<sources.length){image.setAttribute(attr,sources[index]);return;}cleanup();onUnavailable();}
 image.addEventListener('error',error);
 image.addEventListener('load',cleanup);
 image.setAttribute(attr,sources[index]);
}
