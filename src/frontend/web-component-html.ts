import type {Recipe} from '../schema';
import type {DisplayConfig} from '../display';

// Pin a verified published release; never silently change a saved export.
export const WEB_COMPONENT_VERSION='0.1.20';
export const WEB_COMPONENT_URL='https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@'+WEB_COMPONENT_VERSION+'/recipe-visualizer-element.js';
const json=(value:unknown)=>JSON.stringify(value,null,2).replace(/</g,'\\u003c');
export function webComponentSnippet(recipe:Recipe,display:DisplayConfig):string{
 return '<script type="module" src="'+WEB_COMPONENT_URL+'"></script>\n'+
 '<recipe-visualizer>\n  <script type="application/json" data-recipe>'+json(recipe)+'</script>\n'+
 '  <script type="application/json" data-display>'+json(display)+'</script>\n'+
 '  <p>Recipe visualization requires JavaScript and access to the renderer CDN.</p>\n</recipe-visualizer>';
}
export function webComponentHtml(recipe:Recipe,display:DisplayConfig):string{
 return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'+
 '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Recipe Visualizer</title>'+
 '<style>body{margin:0;padding:12px;font:15px/1.5 system-ui,sans-serif;color-scheme:light dark} main{max-width:1200px;margin:auto}</style>'+
 '</head><body><main>\n'+webComponentSnippet(recipe,display)+'\n</main></body></html>\n';
}
