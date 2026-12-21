# Recipe Visualizer for Astro

Use a native `.astro` component to render the shared Recipe Visualizer Web Component. There is no iframe, separate renderer, or third-party script tag. The engine and its styles are bundled from the pinned npm package.

## Install in an existing site

1. Run `npm install --save-exact @kumo-hq/recipe-visualizer@0.1.25`.
2. Copy [`src/components/RecipeVisualizer.astro`](./src/components/RecipeVisualizer.astro) into your project.
3. Import the component and pass a recipe source. For large recipes, pass browser-readable public HTTPS URLs with CORS if hosted on another origin:

```astro
---
import RecipeVisualizer from '../components/RecipeVisualizer.astro';
---
<RecipeVisualizer recipeSrc="https://example.com/recipe.json"
                  displaySrc="https://example.com/display.json" />
```

Pass imported recipe/display objects for local development and small bundled recipes. The browser receives any data rendered by the component, so don’t embed private information. Use only one source per recipe or display. For larger files or when you want published JSON updates without rebuilding the site, use `recipeSrc` and optional `displaySrc`. The renderer fetches each URL without credentials and caps each JSON document at 1 MiB. Same-origin static assets work when served over HTTPS; include the site's base path in their URLs. Plain HTTP URLs, including localhost, are not valid remote sources.

For a local JSON import, see [the index page](./src/pages/index.astro). Astro bundles the component’s client-side script once, even if the page has multiple recipes.

## Run the included starter and browser smoke test

```sh
npm install
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

In a second terminal, run `npx playwright install chromium` and `npm run test:browser`. The smoke test opens the built site on a non-root base path, checks imported and mocked HTTPS recipe/display JSON, switches Table → Graph, and checks that oversized hosted JSON is rejected. The hosted fixture uses reserved `recipes.example` URLs that are supplied by Playwright only; replace them with your real HTTPS sources for a manual hosted preview.

## Account, cost and publishing

No Astro account, API key, paid subscription, or marketplace listing is required to test or build. Upload the generated static output to any static host or your existing site; account requirements and fees depend on that host. Nothing is submitted to a Astro marketplace.

Official docs: [Astro components](https://docs.astro.build/en/basics/astro-components/) · [Client-side scripts](https://docs.astro.build/en/guides/client-side-scripts/).
