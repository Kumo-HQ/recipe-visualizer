export const integrationCategories = [
 {id:'notes',name:'Notes & knowledge',desc:'Keep the visualization alongside recipes in your notes and docs.'},
 {id:'automation',name:'AI & automation',desc:'Create or update visual recipes with an AI assistant or automation.'},
 {id:'website-builders',name:'Website builders',desc:'Add a recipe in a visual site editor or embed it on a web page.'},
 {id:'cms-commerce',name:'CMS & commerce',desc:'Add an interactive recipe to a blog, publication, CMS, or store.'},
 {id:'developer-sites',name:'Developer sites',desc:'Use a component in a framework, docs site, or static-site build.'},
] as const;
// Brand assets for discovered cards, including adapters not yet published.
export const providerBrandIcons = [
 'astro','blogger','confluence','contentful','docusaurus','drupal','eleventy',
 'gitbook','hugo','jekyll','joomla','logseq','mkdocs','sanity','squarespace','typo3',
] as const;
const providerBrandIconIds = new Set<string>(providerBrandIcons);

export function integrationCardIcons(id:string,icon?:string,existing?:readonly string[]):readonly string[]{
 if(icon)return [icon];
 if(existing?.length)return existing;
 return providerBrandIconIds.has(id)?[id]:['web'];
}

export type IntegrationCategory = typeof integrationCategories[number]['id'];

export interface ProviderCatalogEntry {
 readonly name:string;
 readonly category:IntegrationCategory;
 readonly description:string;
 readonly method:string;
 readonly availability:string;
 readonly setup:readonly string[];
 readonly requirements:string;
 readonly icon?:string;
 readonly readme?:string;
}
export type ProviderCatalog = ProviderCatalogEntry & {readonly id:string;readonly readme:string};
const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const categories=new Set<string>(integrationCategories.map(({id})=>id));
const allowedFields=new Set(['name','category','description','method','availability','setup','requirements','icon','readme']);

function isRecord(value:unknown):value is Record<string,unknown>{
 return typeof value==='object' && value!==null && !Array.isArray(value);
}
function plainText(value:unknown,max:number):value is string{
 return typeof value==='string' && value.trim().length>0 && value.length<=max && !/[\u0000-\u001f\u007f]/.test(value);
}
export function readProviderCatalog(sources:Record<string,unknown>):ProviderCatalog[]{
 const entries:ProviderCatalog[]=[];
 const ids=new Set<string>();
 for(const [path,value] of Object.entries(sources)){
  const id=path.split('/').at(-2);
  if(!id||!idPattern.test(id)||id.startsWith('category-')||ids.has(id))throw new Error('Invalid or duplicate integration ID: '+path);
  if(!isRecord(value)||Object.keys(value).some(key=>!allowedFields.has(key)))throw new Error('Invalid integration manifest fields: '+path);
  const {name,category,description,method,availability,setup,requirements,icon,readme}=value;
  const prefix='integrations/'+id+'/';
  if(readme!==undefined&&(!plainText(readme,240)||!readme.startsWith(prefix)||!/^([A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.md$/.test(readme.slice(prefix.length))))throw new Error('Invalid integration README path: '+path);
  if(!plainText(name,80)||typeof category!=='string'||!categories.has(category)||
    !plainText(description,300)||!plainText(method,120)||!plainText(availability,120)||
    !plainText(requirements,500)||!Array.isArray(setup)||setup.length<2||setup.length>6||
    !setup.every(step=>plainText(step,500))||
    (icon!==undefined&&(!plainText(icon,80)||!idPattern.test(icon)))){
   throw new Error('Invalid integration manifest values: '+path);
  }
  ids.add(id);
  entries.push({id,name,category:category as IntegrationCategory,description,method,availability,setup,requirements,icon,readme:readme??(prefix+'README.md')});
 }
 return entries.sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}) || a.id.localeCompare(b.id,'en'));
}

// Vite discovers provider entries independently: adapter PRs add their own manifest
// and instructions without needing to modify the central website card list.
export const providerCatalog = readProviderCatalog(
 import.meta.glob<unknown>('../../integrations/*/catalog.json',{eager:true,import:'default'}),
);
