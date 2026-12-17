import {isRecordTheme, type Recipe, type RecipeTheme, type IconMode, type ImageConfig} from './schema';
import type {InteractionOptions} from './interaction';
import type {GanttLayout} from './gantt';
export const DISPLAY_SCHEMA_VERSION='1.0' as const;
export type RecipeView='table'|'graph'|'timeline'|'gantt';
export type GraphLayout='compact'|'timeline';
export const GRAPH_LAYOUT_ORDER=['timeline','compact'] as const;
export const RECIPE_VIEW_ORDER=['graph','gantt','table'] as const;
export const DEFAULT_GRAPH_LAYOUT=GRAPH_LAYOUT_ORDER[0];
export const DEFAULT_RECIPE_VIEW=RECIPE_VIEW_ORDER[0];
export interface DisplayControls {
 title?:boolean; viewSwitcher?:boolean; displaySettings?:boolean; servingControl?:boolean;
 iconSwitcher?:boolean; themeSwitcher?:boolean; artworkStyleSwitcher?:boolean;
}
export interface DisplayConfig {
 schemaVersion?:typeof DISPLAY_SCHEMA_VERSION;
 view?:RecipeView; graphLayout?:GraphLayout; ganttLayout?:GanttLayout; icons?:IconMode; servings?:number;
 theme?:RecipeTheme; artworkStyle?:string; ingredientImages?:ImageConfig;
 ingredientDetails?:Recipe['ingredientDetails']; interaction?:InteractionOptions['mode']; ingredientOverlay?:boolean;
 colorScheme?:'auto'|'light'|'dark'; controls?:DisplayControls;
}
export type VersionedDisplay=DisplayConfig & {schemaVersion:typeof DISPLAY_SCHEMA_VERSION};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const oneOf=(v:unknown,values:readonly string[])=>typeof v==='string'&&values.includes(v);
const boolKeys=(v:unknown,keys:string[])=>object(v)&&Object.entries(v).every(([k,x])=>keys.includes(k)&&typeof x==='boolean');
function check(ok:unknown,field:string):asserts ok{if(!ok)throw Error('Invalid display configuration: '+field);}
export function validateDisplay(input:unknown):VersionedDisplay{
 check(object(input),'expected an object');
 const d=input;
 check(d.schemaVersion===undefined||d.schemaVersion===DISPLAY_SCHEMA_VERSION,'schemaVersion');
 const choices={view:['table','graph','timeline','gantt'],graphLayout:['compact','timeline'],ganttLayout:['inline','overview','lanes'],icons:['all','ingredients','steps','none'],interaction:['hover-pin','hover','click','none'],colorScheme:['auto','light','dark']};
 for(const [k,values] of Object.entries(choices))check(d[k]===undefined||oneOf(d[k],values),k);
 check(d.ingredientOverlay===undefined||typeof d.ingredientOverlay==='boolean','ingredientOverlay');
 check(d.servings===undefined||(typeof d.servings==='number'&&Number.isFinite(d.servings)&&d.servings>0),'servings');
 check(d.theme===undefined||isRecordTheme(d.theme),'theme');
 check(d.artworkStyle===undefined||(typeof d.artworkStyle==='string'&&/^[a-zA-Z0-9_-]+$/.test(d.artworkStyle)),'artworkStyle');
 check(d.ingredientImages===undefined||(object(d.ingredientImages)&&Object.entries(d.ingredientImages).every(([k,v])=>k==='source'?oneOf(v,['catalog','emoji','url','none']):k==='fallback'?oneOf(v,['emoji','none']):['style','value'].includes(k)&&typeof v==='string'&&!!v.trim())),'ingredientImages');
 check(d.ingredientDetails===undefined||boolKeys(d.ingredientDetails,['enabled','showNutrition']),'ingredientDetails');
 check(d.controls===undefined||boolKeys(d.controls,['title','viewSwitcher','displaySettings','servingControl','iconSwitcher','themeSwitcher','artworkStyleSwitcher']),'controls');
 check(Object.keys(d).every(k=>['schemaVersion','servings','theme','artworkStyle','ingredientImages','ingredientDetails','controls','ingredientOverlay',...Object.keys(choices)].includes(k)),'unknown field');
 return {...structuredClone(d),schemaVersion:DISPLAY_SCHEMA_VERSION} as VersionedDisplay;
}
export const importDisplay=(json:string)=>validateDisplay(JSON.parse(json));
export const exportDisplay=(display:DisplayConfig)=>JSON.stringify(validateDisplay(display),null,2);
export function mergeDisplay(base:DisplayConfig,patch:DisplayConfig):VersionedDisplay{
 return validateDisplay({...base,...patch,...(base.controls||patch.controls?{controls:{...base.controls,...patch.controls}}:{}),...(base.ingredientDetails||patch.ingredientDetails?{ingredientDetails:{...base.ingredientDetails,...patch.ingredientDetails}}:{}),...(base.ingredientImages||patch.ingredientImages?{ingredientImages:{...base.ingredientImages,...patch.ingredientImages}}:{})});
}
/** Extract legacy defaults without modifying or migrating the recipe. */
export function legacyDisplay(recipe:Recipe):VersionedDisplay{
 return validateDisplay({icons:recipe.iconMode??(recipe.showIcons===false?'none':'all'),...(recipe.theme?{theme:recipe.theme}:{}),...(recipe.ingredientImages?{ingredientImages:Object.fromEntries(Object.entries(recipe.ingredientImages).filter(([k,v])=>['source','style','fallback','value'].includes(k)&&v!==undefined))}:{}),...(recipe.ingredientDetails?{ingredientDetails:Object.fromEntries(Object.entries(recipe.ingredientDetails).filter(([k,v])=>['enabled','showNutrition'].includes(k)&&v!==undefined))}:{})});
}
/** Render on a derived recipe; the original data and custom image sources stay intact. */
export function applyDisplay(recipe:Recipe,display:DisplayConfig):Recipe{
 const d=validateDisplay(display);
 const result:Recipe={...recipe,...(d.icons?{iconMode:d.icons}:{}),...(d.theme?{theme:d.theme}:{}),...(d.ingredientImages?{ingredientImages:{...recipe.ingredientImages,...d.ingredientImages}}:{}),...(d.ingredientDetails?{ingredientDetails:{...recipe.ingredientDetails,...d.ingredientDetails}}:{})};
 if(d.artworkStyle){
  const style=d.artworkStyle;
  result.ingredientImages={...result.ingredientImages,style};
  result.ingredients=recipe.ingredients.map(i=>i.image&&(!i.image.source||i.image.source==='catalog')?{...i,image:{...i.image,style}}:i);
  result.actions=recipe.actions.map(a=>!a.image?.source||a.image.source==='catalog'?{...a,image:{...a.image,style}}:a);
 }
 return result;
}
/** Old query parameters remain accepted and explicitly supplied values override display JSON. */
export function displayFromQuery(q:Pick<URLSearchParams,'get'>):DisplayConfig{
 const d:DisplayConfig={}; const controls:DisplayControls={};
 for(const [k,values] of Object.entries({view:['table','graph','timeline','gantt'],graphLayout:['compact','timeline'],ganttLayout:['inline','overview','lanes'],icons:['all','ingredients','steps','none']}) as [keyof DisplayConfig,string[]][]){const v=q.get(k);if(v&&values.includes(v))Object.assign(d,{[k]:v});}
 const overlay=q.get('ingredientOverlay');if(overlay==='true'||overlay==='false')d.ingredientOverlay=overlay==='true';
 const theme=q.get('theme');if(theme==='light'||theme==='dark'||theme==='auto')d.colorScheme=theme;
 for(const [query,key] of [['title','title'],['tabs','viewSwitcher'],['tabs','displaySettings'],['servings','servingControl'],['iconControls','iconSwitcher'],['themeControls','themeSwitcher'],['styleControls','artworkStyleSwitcher']] as const){const v=q.get(query);if(v==='true'||v==='false')controls[key]=v==='true';}
 if(Object.keys(controls).length)d.controls=controls;
 return d;
}
