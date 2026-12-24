# Integrate the npm package into an application

Use the official [@kumo-hq/recipe-visualizer](https://www.npmjs.com/package/@kumo-hq/recipe-visualizer) browser library for applications. It is the same rendering engine used by the Playground and note-taking integrations. No Recipe Visualizer MCP server is necessary. For a standalone downloadable HTML file rather than an app integration, use [local HTML](local-html.md).

## Recommended: coding assistant

Copy the prompt from the [npm integration page](https://kumo-hq.github.io/recipe-visualizer/integrations/#npm) into a coding assistant with authorized repository access.

1. Inspect the existing framework, package manager, dependency versions, client/server boundaries, styling and current components. Ask only for missing requirements.
2. Check the current stable published version (`npm view @kumo-hq/recipe-visualizer version`), choose a compatible release, and install using the project's existing package manager. Respect its lockfile and check actual installed exports/types. Do not assume main branch APIs are already published.
3. Use the public package API shown below. Do not recreate the recipe renderer, dependency graph, Gantt chart, table, serving logic or catalog resolver. Use official controls or bind the host application's controls to the existing controller.
4. Keep the recipe and display objects separate. Read and validate existing JSON before editing; reuse valid data without repeating research or image generation. If creating a new recipe follow [QUICKSTART.md](../../../QUICKSTART.md).
5. Preserve unrelated app code, navigation and appearance. Run the actual app build, tests and relevant browser checks. Never claim a render was verified unless it was observed.

## Manual setup

```sh
npm install @kumo-hq/recipe-visualizer
```

Use the equivalent command in projects using pnpm, yarn or another package manager. Import the exported stylesheet once at a location permitted by the framework. These examples target the modern package API; if the installed version lacks an export, use a verified compatible version or explain the limitation. Do not reimplement the engine.

### Custom element (optional)

For simple HTML sites or frameworks that accept custom elements, verify the installed package exports `./web-component`, then import `@kumo-hq/recipe-visualizer/web-component` client-side. Use `<recipe-visualizer>` with `recipe-src` and `display-src` HTTPS/CORS URLs or set its `recipe` and `display` JavaScript properties. CSS is included; no separate stylesheet or Pages runtime is required. For no-install websites use the [Web Component documentation](https://kumo-hq.github.io/recipe-visualizer/docs/#web-component). Pin the locally installed npm package version in production. CDN-only embeds follow @latest by default.

### Mount and dispose

Pass separate DOM containers for the toolbar and visualization and supply validated JSON documents (not encoded URLs).

```js
import {
  validateRecipe, validateDisplay,
  createRecipeController, mountRecipeControls, mountRecipeView
} from '@kumo-hq/recipe-visualizer';
import '@kumo-hq/recipe-visualizer/style.css';

// Pass your existing DOM elements and JSON documents.
export function mountRecipe(toolbar, host, recipeJSON, displayJSON = {}) {
  const recipe = validateRecipe(recipeJSON);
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
}
```

In a framework, call this after the client DOM is mounted; use the returned disposer when unmounting or before replacing a recipe. Do not mount the DOM renderer during server-side rendering. Give the host a responsive width and ensure horizontal scrolling for wide tables and Gantt charts as needed. Use one controller per independently interactive recipe instance.

### Recipe and display

Recipe data contains ingredients, quantities, actions, dependencies, nutrition, techniques and image references. Display configuration contains graph/Gantt layouts, icons, theme, artwork style, controls and other presentation preferences. See the [schema](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/src/schema.ts) and [display schema](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/src/display.ts). Existing recipe-level presentation fields remain compatible.

```js
const displayJSON = {
  schemaVersion: '1.0',
  view: 'graph',
  graphLayout: 'compact',
  icons: 'all',
  controls: { viewSwitcher: true, servingControl: true }
};
```

Use `controller.set({view: 'gantt'})` for a presentation patch or `controller.setDisplay(displayJSON)` to replace display settings. Subscribe using `controller.subscribe(listener)` and call the returned unsubscribe function on cleanup. Persist `controller.display` separately if the user requests saved display preferences. A recipe change requires a new controller: dispose the old instance before mounting the new one. Serving adjustments are supported for adjustable recipes only.

### Artwork

The shared renderer automatically loads the public [Cooking Catalog](https://github.com/Kumo-HQ/cooking-catalog) when mounted. Reuse the official catalog, verify actual IDs, use `ingredients[].catalogId` for aliases and `actions[].techniques` for technique artwork. Preserve per-item overrides and the selected artwork style. Never hard-code an invented image URL or upload private recipe data. Catalog images need network access unless bundled separately and verified.

### Verification

- Build and run the application's tests and check the actual resolved package version.
- Verify graph, Gantt and table, including controls and adjustable servings where applicable; confirm ingredients and technique images render.
- Check desktop and mobile layout, theme, and repeated mounts/unmounts without duplicated controls or subscriptions.
- Report missing exports, blocked artwork, and untested behavior; do not replace unavailable rendering with a custom visualizer.

See the [developer documentation](https://kumo-hq.github.io/recipe-visualizer/docs/) for controller, individual controls, layout and styling APIs.
