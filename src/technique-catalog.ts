import {previewEntry,publicEntry,safeCatalogImage} from './catalog-preview';
import {MAIN_ROOT as ROOT,fetchCatalogJson,setArtworkSource} from './catalog-source';
interface Technique {id:string;name?:string;description?:string;translations?:Record<string,string>;images?:Record<string,string>;media?:{provider?:string;type?:string;url?:string;title?:string;language?:string}[]}
const cache=new Map<string,Promise<Technique|null>>();
export function loadTechnique(id:string){const preview=previewEntry('techniques',id);if(preview)return Promise.resolve(preview.entry as Technique);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))return Promise.resolve(null);let pending=cache.get(id);if(!pending){pending=fetchCatalogJson(ROOT+'techniques/'+id+'/metadata.json').then(v=>v&&(v as Technique).id===id?v as Technique:null).catch(()=>null);cache.set(id,pending);}return pending;}
function youtubeUrl(value:unknown){if(typeof value!=='string')return null;try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)return null;if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)&&u.pathname==='/watch'&&/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get('v')??''))return u.href;if(u.hostname==='youtu.be'&&/^\/[A-Za-z0-9_-]{11}$/.test(u.pathname))return u.href;}catch{}return null;}
export async function appendTechniques(host:HTMLElement,ids:string[],locale='en',showIcons=true){const entries=await Promise.all(ids.map(loadTechnique));if(!host.isConnected)return;for(let i=0;i<ids.length;i++){const t=entries[i];const section=document.createElement('section');section.style.cssText='border-top:1px solid #94a3b8;padding-top:10px;margin-top:10px';const title=document.createElement('strong');title.textContent=t?.translations?.[locale]??t?.name??ids[i];section.append(title);const path=t?.images?.['cute-cel'];if(showIcons&&typeof path==='string'&&path.startsWith('techniques/'+ids[i]+'/images/')&&!path.includes('..')){const img=document.createElement('img');img.alt='';img.width=48;img.height=48;img.style.cssText='object-fit:contain;vertical-align:middle;margin-right:8px';section.prepend(img);setArtworkSource(img,(previewEntry('techniques',ids[i])?.root??ROOT)+path);}if(typeof t?.description==='string'){const p=document.createElement('p');p.textContent=t.description;section.append(p);}for(const m of Array.isArray(t?.media)?t.media:[]){const url=youtubeUrl(m?.url);if(!url||m.provider!=='youtube')continue;const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='display:flex;align-items:center;gap:8px;background:#c90000;color:white;border-radius:6px;padding:8px;margin-top:6px;text-decoration:none;font-size:13px';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','20');icon.setAttribute('height','20');icon.innerHTML='<rect x="1" y="4" width="22" height="16" rx="5" fill="white"/><path d="M10 8 L16 12 L10 16 Z" fill="#c90000"/>';link.append(icon,document.createTextNode('Watch on YouTube'+(m.title?' · '+m.title:'')));section.append(link);}host.append(section);}}

export interface StepArtwork {url?:string;emoji?:string;fallbackEmoji?:string;label:string}
const techniqueEmoji:Record<string,string>={boil:'🍲',brown:'🍳',coat:'🥄',cover:'🍲',crush:'🔨',cut:'🔪',dice:'🔪',drain:'🥣','gentle-heat':'🍳',grease:'🧈','make-egg-ribbons':'🥚','pan-fry':'🍳',preheat:'🔥',rehydrate:'💧',rinse:'💧',saute:'🍳',season:'🧂',serve:'🍽️',simmer:'🍲',soak:'💧',stir:'🥄','thicken-with-slurry':'🥄',toss:'🥢',whisk:'🥣'};
function emojiFor(id:string){return techniqueEmoji[id]??'🍴';}
/** Artwork does not depend on a successful JSON fetch: the public catalog has a canonical WebP path. */
export async function resolveStepArt(action:import('./schema').Action):Promise<StepArtwork[]>{
 const config=action.image;
 if(config?.source==='none')return [];
 if(config?.source==='emoji')return config.value?[{emoji:config.value,label:action.label}]:[];
 if(config?.source==='url'){try{const u=new URL(config.value??'',document.baseURI);return (['https:','http:'].includes(u.protocol)||(u.protocol==='blob:'&&u.origin===location.origin))&&config.value?[{url:u.href,label:action.label,fallbackEmoji:config.fallback==='emoji'?emojiFor(action.techniques?.[0]??''):undefined}]:[];}catch{return [];}}
 const style=config?.style??'cute-cel';
 return (action.techniques??[]).flatMap<StepArtwork>(id=>{
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))return [];
  const indexed=previewEntry('techniques',id)??publicEntry('techniques',id);
  const known=indexed?.entry.images?.[style];
  const path=safeCatalogImage('techniques',id,known)?known:/^[a-zA-Z0-9_-]+$/.test(style)?'techniques/'+id+'/images/'+style+'.webp':undefined;
  const fallbackEmoji=config?.fallback==='none'?undefined:emojiFor(id);
  const label=indexed?.entry.name??id;
  return path?[{url:(indexed?.root??ROOT)+path,label,fallbackEmoji}]:fallbackEmoji?[{emoji:fallbackEmoji,label}]:[];
 });
}
