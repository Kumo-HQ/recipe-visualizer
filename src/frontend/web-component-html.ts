import type {Recipe} from '../schema';
import type {DisplayConfig} from '../display';
import {normalizeRecipeUrl} from '../embed-source';
import hostThemeCss from '../../integrations/shopify/extensions/recipe-visualizer/assets/recipe-host-theme.css?inline';

// CDN embeds follow the npm latest dist-tag. Saved pinned exports stay pinned until regenerated.
export const WEB_COMPONENT_VERSION='latest';
export const WEB_COMPONENT_URL='https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@'+WEB_COMPONENT_VERSION+'/recipe-visualizer-element.js';
const json=(value:unknown)=>JSON.stringify(value,null,2).replace(/</g,'\\u003c');
export const WEB_COMPONENT_SCRIPT='<script type="module" src="'+WEB_COMPONENT_URL+'"></script>';
export const WEB_COMPONENT_HOST_STYLE='<style>'+hostThemeCss+'</style>';
type RecipeSource={recipe:Recipe}|{url:string};
type DisplaySource={display:DisplayConfig}|{url:string};
const attribute=(value:string)=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const sourceAttribute=(name:string,source:{url:string})=>' '+name+'-src="'+attribute(normalizeRecipeUrl(source.url))+'"';
export function webComponentSourceSnippet(recipe:RecipeSource,display:DisplaySource,followHost=true):string{
 const recipeAttr='url' in recipe?sourceAttribute('recipe',recipe):'';
 const displayAttr='url' in display?sourceAttribute('display',display):'';
 return WEB_COMPONENT_SCRIPT+'\n'+(followHost?WEB_COMPONENT_HOST_STYLE+'\n':'')+
 '<recipe-visualizer'+(followHost?' data-rv-follow-host':'')+recipeAttr+displayAttr+'>\n'+
 ('recipe' in recipe?'  <script type="application/json" data-recipe>'+json(recipe.recipe)+'</script>\n':'')+
 ('display' in display?'  <script type="application/json" data-display>'+json(display.display)+'</script>\n':'')+
 '  <p>Recipe visualization requires JavaScript and access to the renderer CDN.</p>\n</recipe-visualizer>';
}
export function webComponentSnippet(recipe:Recipe,display:DisplayConfig,followHost=true):string{
 return webComponentSourceSnippet({recipe},{display},followHost);
}
export function webComponentHtml(recipe:Recipe,display:DisplayConfig):string{
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'+
 '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Recipe Visualizer</title>'+
 '<style>body{margin:0;padding:12px;font:15px/1.5 system-ui,sans-serif;color-scheme:light dark} main{max-width:1200px;margin:auto}</style>'+
 '</head><body><main>\n'+webComponentSnippet(recipe,display,false)+'\n</main></body></html>\n';
}
