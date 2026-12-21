# Recipe Visualizer for Docusaurus

Use a React component imported by an MDX page to render the shared Recipe Visualizer Web Component. There is no iframe, separate renderer, or third-party script tag. The engine and its styles are bundled from the pinned npm package.

## Install in an existing site

1. Run `npm install --save-exact @kumo-hq/recipe-visualizer@0.1.25`.
2. Copy [`RecipeVisualizer.jsx`](./src/components/RecipeVisualizer.jsx) and [`register-recipe-visualizer.mjs`](./src/components/register-recipe-visualizer.mjs) into the same component folder in your project.
3. Import the component and pass a recipe source. For large recipes, pass browser-readable public HTTPS URLs with CORS if hosted on another origin:

```mdx
import RecipeVisualizer from '@site/src/components/RecipeVisualizer';

<RecipeVisualizer
  recipeSrc="https://example.com/recipe.json"
  displaySrc="https://example.com/display.json"
/>
```

Pass imported recipe/display objects for local development and small bundled recipes. The browser receives any data rendered by the component, so don’t embed private information. Use only one source per recipe or display. For larger files or when you want published JSON updates without rebuilding the site, use `recipeSrc` and optional `displaySrc`. The renderer fetches each URL without credentials and caps each JSON document at 1 MiB. Same-origin static assets work when served over HTTPS; include the site's base path in their URLs. Plain HTTP URLs, including localhost, are not valid remote sources.

For a local JSON import, see [the intro page](./docs/intro.mdx). The renderer is imported only in the browser to keep Docusaurus’s server-side build safe.

## Run the included starter and browser smoke test

```sh
npm install
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --no-open
```

In a second terminal, run `npx playwright install chromium` and `npm run test:browser`. The smoke test opens the built site on a non-root base path, checks imported and mocked HTTPS recipe/display JSON, switches Table → Graph, and checks that oversized hosted JSON is rejected. The hosted fixture uses reserved `recipes.example` URLs that are supplied by Playwright only; replace them with your real HTTPS sources for a manual hosted preview.

## Account, cost and publishing

No Docusaurus account, API key, paid subscription, or marketplace listing is required to test or build. Upload the generated static output to any static host or your existing site; account requirements and fees depend on that host. Nothing is submitted to a Docusaurus marketplace.

Official docs: [MDX and React](https://docusaurus.io/docs/markdown-features/react) · [Static site generation](https://docusaurus.io/docs/advanced/ssg) · [Static assets](https://docusaurus.io/docs/static-assets).
