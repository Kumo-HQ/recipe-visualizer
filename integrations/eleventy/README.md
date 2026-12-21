# Recipe Visualizer for Eleventy

A reusable Eleventy shortcode, backed by the shared Recipe Visualizer Web Component. It works in Liquid and Nunjucks templates (including Markdown preprocessed with those engines). It does not load an iframe or inline the recipe JSON.

## Setup

No provider account, API key, or Marketplace is needed. Use an existing Eleventy site or the fixture below. Your static hosting provider may require its own account or charge separately.

1. Copy `recipe-visualizer.mjs` next to your Eleventy configuration.
2. Import it and use `eleventyConfig.addPlugin(recipeVisualizer)` (see `fixture/eleventy.config.mjs`).
3. In the site layout, load the module once:

   ```html
   <script type="module" src="https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js"></script>
   ```

   To avoid a third-party CDN, copy the same version's `recipe-visualizer-element.js` from the installed npm package to a site asset directory, copy it through Eleventy, and use the resulting site URL.
4. Export separate recipe and (optionally) display JSON from Recipe Visualizer. Make the files public over HTTPS. On your own site, passthrough-copy the files as shown in the fixture. On external hosts, allow cross-origin reads. The renderer fetches without credentials; do not use private files or embed bearer URLs. Limit: 1 MiB per JSON file.
5. Use the shortcode in a Liquid or Nunjucks template:

   ```liquid
   {% recipeVisualizer "/recipes/lemon-tea.json", "/recipes/visualizer.json" %}
   ```

   You can omit the display file. On a site published under a path such as `/cook/`, use `/cook/recipes/lemon-tea.json` or the absolute HTTPS address. The generated page loads JSON in the browser; a plain HTTP preview will not load root-relative sources. Use an external public HTTPS file during HTTP previews, or serve the preview via HTTPS.

## Local fixture

With Node and npm installed, run the shortcode tests and build:

```sh
node --test recipe-visualizer.checks.mjs
cd fixture
npx --yes @11ty/eleventy@3.1.8
```

This produces `fixture/_site/index.html` (relative to the integration directory) and a separately copied recipe file. Serve that output via HTTPS to exercise the renderer, or publish the generated files to your usual static host. No Eleventy registration or submission is required to deploy.

See [Eleventy shortcodes](https://www.11ty.dev/docs/shortcodes/) and [passthrough copy](https://www.11ty.dev/docs/copy/).
