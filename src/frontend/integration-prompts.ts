export type NoteIntegration='notion'|'obsidian';
export type IntegrationMethod='mcp'|'manual'|'native';
export const integrationMethods=[
 {id:'mcp',label:'AI + MCP'},
 {id:'manual',label:'Manual'},
 {id:'native',label:'In-app AI'}
] as const satisfies readonly {id:IntegrationMethod;label:string}[];
export const DEFAULT_INTEGRATION_METHOD:IntegrationMethod='mcp';
const repo='https://github.com/Kumo-HQ/recipe-visualizer/blob/main/';
const raw='https://raw.githubusercontent.com/Kumo-HQ/recipe-visualizer/main/';
export const standaloneTemplate='https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer-template.html';
export const notionGuide=repo+'skills/recipe-embedder/references/notion.md';
export const obsidianGuide=repo+'skills/recipe-embedder/references/obsidian.md';
export const obsidianListing='https://community.obsidian.md/plugins/recipe-visualizer';
const entry='If the recipe is not identified, first ask only which recipe I want. Once identified, confirm the destination page or note if unclear. Read the existing recipe and display JSON first; preserve unrelated content, existing catalog IDs, artwork and settings. If I supply valid JSON, reuse it without repeating research or artwork generation. For a new recipe or requested recipe-data changes, follow '+repo+'QUICKSTART.md. Validate both JSON objects, strictly audit ingredient coverage and action reachability, then verify Graph/Gantt/Table and hover/click in the real renderer. Never invent assets or publish private recipes.';
export function integrationPrompt(platform:NoteIntegration,method:'mcp'|'native'):string{
 if(platform==='notion'){
  const access=method==='mcp'?'Use my connected Notion MCP to read and edit the destination. Inspect the tools available for page updates and HTML/file upload; use them directly, not Notion AI.':'Use Notion AI to read and edit the destination page. Inspect whether you can obtain and upload the actual HTML file.';
  return [
   'Help me create or edit a Recipe Visualizer in Notion. '+access,entry,
   'Read '+notionGuide+' for the exact HTML contract. Use ONLY an actual Playground Standalone HTML export or download '+standaloneTemplate+' as a file (not rendered text). Use '+raw+'scripts/fill-standalone-html.mjs with the validated recipe and display JSON, or perform the same byte-preserving file edit: replace only recipe-data, display-data and optional catalog-pr-data. Preserve the existing engine script, stylesheet and template marker. Never generate a new renderer, layout, JS module, CDN import, image mockup or iframe inside the HTML.',
   'Upload the resulting .html as a Notion HTML block (file-backed embed), not a Notion code block or standard HTML import. Keep the two editable JSON sources next to it. For edits replace the existing HTML block or its attachment; do not duplicate the recipe. Do not publish a recipe to an external service.',
   'If the actual template, file editing or HTML upload is unavailable, explain the specific limitation and provide validated combined JSON plus manual Playground export instructions, or an appropriate short embed link if requested. Verify saved content and rendering when possible; distinguish a successful write from a verified interactive render.'
  ].join('\n\n');
 }
 const access=method==='mcp'?'Use my connected Obsidian MCP or authorized vault connector to read and update the exact note. Inspect its read/write capabilities; do not invent tool names.':'Use the installed Obsidian AI assistant\'s vault editing tools to read and update the exact note.';
 return [
  'Help me create or edit a Recipe Visualizer in Obsidian. '+access,entry,
  'Read '+obsidianGuide+' for the Markdown contract. The installed Recipe Visualizer community plugin ('+obsidianListing+') already contains the shared engine. Write a Markdown fenced code block with language recipe-visualizer, containing one JSON object with recipe and display keys. Keep those objects separate. Do not generate HTML, JavaScript, iframe, custom CSS or a new renderer; the existing plugin renders the block.',
  'For edits locate the exact existing fence and replace only the requested JSON object or fields, preserving other Markdown and recipe settings. Do not duplicate the block. Verify the saved note and, if available, its Reading view or Live Preview. If there is no authorized vault write capability, return the Markdown block or validated combined JSON for manual import; do not claim a write or render occurred.'
 ].join('\n\n');
}

export const npmGuide=repo+'skills/recipe-embedder/references/npm.md';
export type NpmIntegrationMethod='ai'|'manual';
export const npmIntegrationMethods=[
 {id:'ai',label:'Build with AI'},
 {id:'manual',label:'Manual setup'}
] as const satisfies readonly {id:NpmIntegrationMethod;label:string}[];
export const DEFAULT_NPM_INTEGRATION_METHOD:NpmIntegrationMethod='ai';
export const npmIntegrationPrompt=[
 'Integrate the official @kumo-hq/recipe-visualizer npm package into my existing application. Read '+npmGuide+' and inspect the current application architecture, package manager, existing components and dependency lockfile before editing. Ask only for missing integration requirements.',
 'Use the latest stable compatible release verified from the npm registry; install with the project’s existing package manager and preserve its lockfile. Verify exports against the installed version. Use createRecipeController, mountRecipeView, mountRecipeControls and @kumo-hq/recipe-visualizer/style.css. Do not recreate the dependency graph, Gantt chart, table, artwork system, or rendering engine. Use official controls or bind existing host controls to the same controller.',
 'Keep recipe JSON and display JSON separate and validate them with validateRecipe and validateDisplay. Reuse valid supplied data; for new recipes follow '+repo+'QUICKSTART.md. Preserve existing recipe content, catalog IDs, custom artwork and display preferences. The public Cooking Catalog is loaded by the engine; do not hard-code catalog artwork or require a new MCP endpoint. Never publish private recipes or assets.',
 'Mount browser-only rendering after the host DOM is ready, including client-side lifecycle handling for SSR frameworks. Dispose views, controls and subscriptions on cleanup, and recreate the controller when the recipe changes. Keep the app’s existing theme and navigation. Use controller.set or setDisplay for presentation changes without rewriting the recipe.',
 'Run the project’s build and relevant tests. Verify graph, Gantt, table, ingredient and technique artwork, serving controls, mobile layout and cleanup in the actual application where possible. Report any unsupported API, unavailable artwork or unverified behavior. Do not substitute a handwritten renderer or claim rendering you have not tested.'
].join('\n\n');
export const npmMountExample=`import {
  validateRecipe, validateDisplay,
  createRecipeController, mountRecipeControls, mountRecipeView
} from '@kumo-hq/recipe-visualizer';
import '@kumo-hq/recipe-visualizer/style.css';

// Pass your existing DOM elements and JSON documents.
export function mountRecipe(toolbar, host, recipeJSON, displayJSON = {}) {
  const recipe = validateRecipe(recipeJSON, { requireAllIngredients: true });
  const display = validateDisplay(displayJSON);
  const controller = createRecipeController(recipe, display);
  const disposeControls = mountRecipeControls(toolbar, controller);
  const disposeView = mountRecipeView(host, controller);

  return {
    controller,
    dispose() {
      disposeControls();
      disposeView();
    }
  };
}`;
