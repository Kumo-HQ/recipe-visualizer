# Interactive HTML — Web Component first

For normal browsers and websites, create a real downloadable HTML file using the official Web Component. This is the compact latest-CDN export available in Playground as **Web Component HTML (online)**; **Copy Web Component** provides a paste-ready fragment. The existing **Standalone HTML** export remains separate and bundles the engine and CSS locally, which is required for Notion, restricted hosts, and recipes with pending catalog PR artwork. External catalog images can still require internet access.

## Preferred Web Component (0.1.30+)

Use the npm latest dist-tag (@latest) for normal CDN exports, subject to cache expiry. An exact compatible version pin is an explicit opt-in for reproducibility. Existing saved exact-version exports do not update unless regenerated or their renderer URL is edited once. Include this module once per page, then one or more custom elements. The engine provides its own CSS, controls, catalog artwork, and rendering. Replace the sample with full validated recipe and display JSON. Escape each literal less-than character in JSON as `\u003c`; do not interpolate untrusted HTML.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recipe Visualizer</title>
<script type="module" src="https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@latest/recipe-visualizer-element.js"></script>
</head>
<body>
<recipe-visualizer>
  <script type="application/json" data-recipe>{"schemaVersion":"1.0","title":"Toast","ingredients":[{"id":"bread","label":"Bread","quantity":{"amount":2,"unit":"slices"}}],"actions":[{"id":"toast","label":"Toast bread","after":[],"uses":["bread"],"duration":3}],"final":"toast","servings":{"mode":"adjustable","base":2}}</script>
  <script type="application/json" data-display>{"schemaVersion":"1.0","view":"graph","graphLayout":"timeline","icons":"all","controls":{"viewSwitcher":true}}</script>
  <p>Recipe visualization requires JavaScript and access to the renderer CDN.</p>
</recipe-visualizer>
</body>
</html>
```

For pending catalog PRs, use the actual Playground Standalone HTML export or the [bundled template](https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer-template.html), fill its recipe-data, display-data and catalog-pr-data JSON blocks while preserving the bundled engine and CSS. For Notion follow [its platform guide](notion.md). If external modules are blocked, use the bundled template, not a custom replacement renderer.

## Advanced controller integration (existing legacy-compatible path)

Use the following advanced controller integration only when explicit host controls or existing low-level integrations require it. Create and return a real downloadable HTML file (or interactive artifact using the same engine) with the complete validated recipe JSON embedded. Check actual host file creation and JavaScript module capabilities. No plugin, npm installation, account or private API endpoint is required for CDN delivery.

## Official renderer and version

Use `@kumo-hq/recipe-visualizer` from npm, version **0.1.30 or later** (strict audit and Gantt hover fix). Use the npm latest dist-tag for normal CDN integration. Check the current release at https://registry.npmjs.org/@kumo-hq%2frecipe-visualizer/latest or with `npm view @kumo-hq/recipe-visualizer version`. Import `recipe-visualizer.js` via jsDelivr, then unpkg with the same latest tag if needed; cache expiry can differ across CDNs. If a host explicitly requires reproducibility or integrity hashes, pin the same verified exact release in both instead. Do not silently downgrade, use an unrelated library, or recreate the graph/table by hand. If neither CDN works, an actual locally installed/bundled copy of the same release is an alternative when supported; otherwise disclose the limitation and offer the downloadable HTML for a normal browser or another selected format. Only use the GitHub Pages renderer as an explicitly labeled alternative, not as the normal npm-powered delivery.

## Catalog artwork and controls

- The public catalog at https://github.com/Kumo-HQ/cooking-catalog is the package default. No custom catalog setup is needed.
- Use verified ingredient IDs (set `catalogId` for recipe-local aliases) and **`actions[].techniques`** with the actual technique IDs. A step label or step ID alone does not resolve artwork. Use the user's iconMode and selected style. Do not set catalog artwork to emoji or none unless requested; emoji can be the image fallback.
- `mountRecipeView` automatically loads the public catalog. It also handles view updates and interactions. For pending public catalog contributions, call `prepareCatalog(recipe, "42,43")` with the actual verified PR numbers before mounting (numbers here are examples only). Report warnings. For direct low-level APIs, load catalog data when needed with `loadPublicCatalog(recipe)`.
- Use the official controller, viewSwitcher, displaySettings, iconSwitcher and servingControl rather than manually drawing a static table. The serving control automatically hides for generic recipes. Include host layout CSS for readable cells and scrolling.


## Separate display JSON (schema 1.0)

When the verified published renderer exports `validateDisplay` and `mountRecipeControls`, prefer a separate display document for presentation: `{"schemaVersion":"1.0","view":"graph","graphLayout":"timeline","icons":"all","theme":{"preset":"forest"},"artworkStyle":"cute-cel","controls":{"viewSwitcher":true,"servingControl":true,"themeSwitcher":true}}`. Set icon visibility, layout, theme, catalog artwork style and nutrition visibility in this document, rather than changing the recipe's semantic JSON. Preserve per-item custom image references. Pass `createRecipeController(recipe, display)`, optionally use `mountRecipeControls(toolbar, controller)`, and deliver/export both JSON documents if requested. For URLs use `makeEmbedUrl(base, {recipe}, options, display)` or separate public `src` and `displaySrc` URLs. Old recipe-level display fields and old links remain supported. For an older published renderer without the new exports, retain the legacy instructions below and disclose the fallback; never invent a package version.

## Complete working HTML example (legacy-compatible baseline)

Use this template as the baseline; replace the sample recipe with the user's full validated JSON and preserve preferences, nutrition, tutorial references and image overrides. The sample intentionally has both an ingredient icon and a technique icon. Escape literal less-than characters in serialized JSON as `\\u003c` before embedding it in the JSON script element. Never interpolate untrusted HTML; use textContent for labels.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recipe Visualizer</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; color: #28552f; background: #f1f5e9; }
main { max-width: 1100px; margin: auto; padding: 20px; }
#toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
#visual { overflow: auto; min-height: 240px; background: white; padding: 12px; border-radius: 12px; }
.recipe-table { border-collapse: collapse; width: 100%; }
.recipe-table th, .recipe-table td { padding: 10px; text-align: center; min-width: 72px; }
#visual svg { display: block; max-width: 100%; margin: auto; }
button { font: inherit; }
</style>
</head>
<body>
<main>
<h1 id="title">Recipe Visualizer</h1>
<div id="toolbar"></div>
<div id="visual" aria-busy="true">Loading recipe…</div>
<p id="status" role="status"></p>
</main>
<script id="recipe-data" type="application/json">
{
  "schemaVersion": "1.0",
  "title": "Boiled egg",
  "iconMode": "all",
  "servings": {"mode":"adjustable","base":1},
  "ingredientImages": {"source":"catalog","style":"cute-cel","fallback":"emoji"},
  "ingredients": [
    {"id":"egg","catalogId":"egg","label":"Egg","quantity":{"amount":1,"unit":"egg"}}
  ],
  "actions": [
    {"id":"cook","label":"Boil the egg","duration":10,"after":[],"uses":["egg"],
      "techniques":["boil"],"image":{"source":"catalog","style":"cute-cel","fallback":"emoji"}}
  ],
  "final":"cook"
}
</script>
<script type="module">
const version = "latest"; // Optional: exact verified release for reproducible deployments.
const catalogPRs = ""; // Set only to verified pending PR numbers, comma-separated.
const path = "@kumo-hq/recipe-visualizer@" + version + "/recipe-visualizer.js";
const visual = document.getElementById("visual");
const status = document.getElementById("status");
try {
  let library, source;
  try {
    library = await import("https://cdn.jsdelivr.net/npm/" + path);
    source = "jsDelivr";
  } catch {
    library = await import("https://unpkg.com/" + path);
    source = "unpkg";
  }
  const recipe = library.validateRecipe(JSON.parse(document.getElementById("recipe-data").textContent), {requireAllIngredients: true});
  const audit = library.auditRecipe(recipe);
  console.info("Recipe audit", audit);
  document.getElementById("title").textContent = recipe.title;
  const warnings = catalogPRs ? await library.prepareCatalog(recipe, catalogPRs) : [];
  const controller = library.createRecipeController(recipe, {view:"graph", graphLayout:"timeline"});
  document.getElementById("toolbar").append(
    library.viewSwitcher(controller).element,
    library.displaySettings(controller).element,
    library.iconSwitcher(controller).element,
    library.servingControl(controller).element
  );
  library.mountRecipeView(visual, controller);
  status.textContent = "Loaded npm v" + version + " via " + source +
    (warnings.length ? " · " + warnings.join("; ") : "");
} catch (error) {
  visual.textContent = "Unable to load or render the recipe. Open the HTML in a browser with internet access.";
  status.textContent = String(error);
} finally {
  visual.setAttribute("aria-busy", "false");
}
</script>
</body>
</html>
```

## Private artwork and verification

Keep the original recipe JSON unchanged. For approved local PNG, JPEG or WebP artwork, read actual bytes and encode as a data URL, then create a Blob URL at runtime and assign it as an image override on a runtime clone. Revoke Blob URLs when the visualization is disposed. Do not upload private files or put their data in a public embed URL. Include required artwork attribution.

When browser execution is available, open the actual generated HTML and wait for the catalog artwork to load; verify that both selected kinds of images render (not only that elements or URLs exist), that Graph → Gantt → Table → Graph and relevant layout controls work, all actions including zero-duration milestones and overnight steps remain visible, and actual pointer hover, click-to-pin and keyboard focus work, and that adjustable serving controls update the quantities. Check the loaded package version and any console/network errors. If ingredient icons load but step images don't, check `actions[].techniques`, `iconMode`, action image source/style and the package version first. Never mistake emojis, mockups or a successful HTTP request alone for proof of rendered catalog art. Report any unverified or unavailable artwork and host restrictions honestly. The CDN and live catalog require internet access; do not claim offline support unless the library and necessary assets are bundled and tested.
