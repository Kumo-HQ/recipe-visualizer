<img src="public/brand-tile.svg" width="96" alt="Recipe Visualizer Organic Graph">

# Recipe Visualizer

Framework-independent recipe visualization from semantic JSON. Initial targets: ingredient timeline table and ELK.js dependency graph. React and Storybook are demo-only; Lit provides a portable Web Component. The portable npm package is built from the library entry point; see [release workflow setup](.github/workflows/README.md) for publishing.

## AI agents: validated recipe JSON

Start with the [machine-readable JSON Schema](https://kumo-hq.github.io/recipe-visualizer/recipe.schema.json) and [agent authoring Quickstart](QUICKSTART.md). The npm package also ships `@kumo-hq/recipe-visualizer/recipe.schema.json`. The schema defines exact fields; the engine validates graph semantics:

```js
import { validateRecipe, auditRecipe } from '@kumo-hq/recipe-visualizer';
const recipe = validateRecipe(candidate, { requireAllIngredients: true });
const audit = auditRecipe(recipe);
console.log(audit.actionCount, audit.usedIngredientCount, audit.zeroDurationActions);
```

Use `actions[].after` for predecessor action IDs and `actions[].uses` for ingredients directly introduced at that action. Inherited ingredients flow automatically. Every action must reach `final`; never leave ingredients unused. Use positive, labeled estimates for real work when source timing is unspecified and reserve zero for genuine milestones or an unspecified overnight rest. Use the same validated JSON for all three views, enable Graph/Timeline by default, and test step and ingredient hover, click-to-pin, and view switching in the intended host. See the [agent entry point](https://kumo-hq.github.io/recipe-visualizer/llms.txt).

## Web Component (single JavaScript file)

Load the component using a browser module; no npm installation or extra stylesheet is required. Online Web Components follow the npm latest dist-tag through jsDelivr, subject to CDN and browser cache lifetimes. An exact published version pin is optional when reproducibility matters. The npm package bundles the same JavaScript file locally, with independent version selection; it never imports the Pages script at runtime.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@latest/recipe-visualizer-element.js"></script>
<recipe-visualizer recipe-src="https://example.com/recipe.json"
                   display-src="https://example.com/display.json"></recipe-visualizer>
```

Use HTTPS JSON URLs with CORS enabled. In Playground use **Embed → Web Component** and **Public JSON or GitHub URL** to generate a small snippet for a large recipe. The same source also works with the iframe fallback when the host blocks scripts. For inline data, put separate `<script type="application/json" data-recipe>` and `<script type="application/json" data-display>` children inside the element (escape literal less-than characters in JSON as `\\u003c`). Alternatively assign `element.recipe` and `element.display` as objects. Presentation is optional. Read live presentation via `element.currentDisplay` or the `recipe-display-change` event. A supplied property overrides the matching attribute or inline script; removing a property override with `undefined` restores declarative input. Do not load different releases of the same custom tag on one page.

- Latest CDN JS: https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@latest/recipe-visualizer-element.js
- Latest hosted JS: https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer-element.js
- Optional version-pinned JS: `https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@VERSION/recipe-visualizer-element.js`
- npm: `import '@kumo-hq/recipe-visualizer/web-component';` (browser only, use the installed package version).

The custom element uses the existing graph, Gantt, table, serving controls and catalog resolver inside a shadow root. Existing root exports and iframe/standalone HTML remain unchanged. Previously exported snippets with an exact version in the CDN URL will remain pinned; regenerate them or change only the renderer URL to @latest once. Bundled npm dependencies and Standalone HTML remain versioned snapshots and require their normal rebuild/export process.

## Shopify integration

Use [Custom Liquid with a Web Component or iframe](integrations/shopify/README.md) to display recipes on Shopify. No official Shopify app is currently available.

## Wix integration
Use [Wix Embed Site or Embed HTML](integrations/wix/README.md) to render recipes. A native Wix app is in development and not listed yet.

## Webflow integration

Use [Webflow Code Embed](integrations/webflow/README.md) with the Web Component or iframe. An eligible Webflow plan is required; there is no marketplace app.

## Ghost integration

Use a [Ghost HTML card](integrations/ghost/README.md) for interactive web posts and a linked preview for email newsletters. No native plugin is required.

## Design
- Schedule backwards from final serving action.
- Distinguish direct ingredient inputs from inherited ingredients.
- Keep ingredient flow continuous and derive ordering from merge hierarchy.
- All ingredient nodes at top; final dish at bottom; orthogonal obstacle-aware edges.
- Keep layout coordinates out of recipe JSON.

## Status
Initial development; recipe examples are illustrative until verified.

## Public cooking catalog

The default npm renderer automatically loads the public [cooking-catalog](https://github.com/Kumo-HQ/cooking-catalog) index when mounted. Catalog artwork uses jsDelivr first and retries raw GitHub on failure; if both fail, ingredient artwork falls back to an emoji (unless disabled). Built-in ingredient metadata remains available offline. No catalog URL or credentials are required from consumers. For low-level rendering APIs, call `await loadPublicCatalog(recipe)` before rendering to refresh catalog entries. Custom URL artwork is not rewritten.

Cooking-technique artwork can load directly from the public catalog’s canonical WebP paths even when catalog JSON requests are unavailable. Step and ingredient artwork both retry the mirror and fall back to emoji unless disabled. Technique descriptions and video links still require metadata access.

## Separate display configuration (schema 1.0)

Recipe JSON is still the same schema and remains the source of cooking data. Optional display JSON controls the initial view, graph/Gantt layout, icon visibility, serving target, recipe color theme, artwork style, nutrition visibility, interaction mode, and optional toolbar controls. Existing recipes and integrations remain compatible; legacy recipe-level appearance is used when no explicit override is provided.

```js
import { createRecipeController, mountRecipeView, mountRecipeControls, exportDisplay } from '@kumo-hq/recipe-visualizer';
import '@kumo-hq/recipe-visualizer/style.css';

const display = {
  schemaVersion: '1.0',
  view: 'graph',
  graphLayout: 'compact',
  icons: 'all',
  theme: { preset: 'forest' },
  artworkStyle: 'cute-cel',
  ingredientDetails: { showNutrition: true },
  interaction: 'hover-pin',
  controls: { viewSwitcher: true, servingControl: true, themeSwitcher: true }
};
const controller = createRecipeController(recipe, display);
mountRecipeControls(toolbar, controller);
mountRecipeView(container, controller);
// Save the current presentation independently of the recipe.
const displayJSON = exportDisplay(controller.display);
```

Use `importDisplay` / `validateDisplay` to validate settings and `controller.setDisplay(display)` to replace them, or `controller.set(patch)` to patch them. Existing `createRecipeController(recipe, {view, icons, servings, graphLayout, ganttLayout})` calls still work. Hosts can continue mounting their own controls, including their existing style selector; `themeSwitcher` and `artworkStyleSwitcher` are separately reusable components. The latter accepts a list of available catalog style IDs. Custom per-item URL artwork stays unchanged.

Dependency graphs show a floating ingredient preview next to the hovered or pinned step, using scaled quantities and the selected artwork preference. Set `"ingredientOverlay": false` in display JSON (or use `?ingredientOverlay=false` in a web embed) to disable it. Older display documents default to enabled. The recipe JSON and graph layout remain unchanged.

The Playground has distinct Recipe JSON and Display JSON editors. View/layout/serving/interaction and display controls update the display document, not the recipe. Import/export in the Display JSON tab handles only display settings. Studio saves both documents separately and accepts old backups.

For web embeds use `makeEmbedUrl(base, {recipe}, options, display)` to encode independent `#recipe=...&display=...` payloads. Alternatively use `?src=<public recipe HTTPS URL>&displaySrc=<public display HTTPS URL>`. The normal 8 KB combined URL limit and 1 MB JSON limit still apply. Existing recipe-only links and query options (including `pr`, `view`, `tabs`, `icons`, `iconControls`, `theme`) remain supported. Explicit legacy query options override display settings; the recipe's legacy appearance supplies the remaining defaults. For AFFiNE's style selector, use `controls.themeSwitcher: true` if mounting the shared toolbar, or retain the existing host-owned selector.

## Overnight rests

In the recipe form, choose **Cooking steps → Step timing → Overnight rest**. For JSON, add the optional `rest` field to a step:

```json
{
  "id": "chill",
  "label": "Chill dough",
  "after": ["mix"],
  "uses": [],
  "duration": 0,
  "rest": { "kind": "overnight", "label": "Refrigerate overnight" }
}
```

Set `rest.minMinutes` only for a stated minimum, or use a positive `duration` for an exact time. For an unspecified overnight rest, keep `duration: 0` and omit `minMinutes`. Add `"chill"` to the next dependent step’s `after` array. The views compress the break without turning an unspecified overnight rest into a fixed number of minutes.
