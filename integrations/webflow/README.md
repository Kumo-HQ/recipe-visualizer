# Recipe Visualizer for Webflow

New Web Component snippets follow the surrounding page's color scheme in Auto mode. Set `--recipe-visualizer-background`, `--recipe-visualizer-text`, and `--recipe-visualizer-accent` in the surrounding CSS for exact colors. Iframe embeds follow the parent `color-scheme` when the host exposes it.

No native marketplace app or additional Recipe Visualizer fee is required. Webflow's Code Embed feature is available with an eligible Workspace (Core, Growth, Agency, Freelancer) or active Site plan. This is a manual integration, not a Webflow Marketplace listing.

## Web Component (recommended)

1. Open [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and create or import your recipe.
2. Choose **Embed → Web Component**, generate and copy the snippet. Use **Public JSON or GitHub URL** for large recipes so recipe bytes don’t count against the Code Embed limit. The version-pinned module keeps display settings separate.
3. In Webflow Designer open the intended page or CMS template. In Add, insert a **Code Embed** element, not a Code Block.
4. Paste the snippet, save and close, then test on a published staging page before publishing live.

Do not paste a complete HTML document with head/body/html tags. Webflow limits the Code Embed element to 50,000 characters. For larger recipes, use the public recipe-src and display-src URLs documented in [Web embeds](https://kumo-hq.github.io/recipe-visualizer/integrations/#web), or use a compact iframe.

## Iframe

In Playground select Embed → HTML iframe, generate the link and copy the iframe snippet. Paste in a Webflow Code Embed element, adjust height, preview on staging and publish when satisfied. Short inline recipes or public recipe URLs work best.

Both routes use Recipe Visualizer's existing rendering engine and require no developer-hosted service. Recipe contents on a published website are visible to visitors. External artwork and the CDN require internet access. No native Webflow app or marketplace submission is planned.

Official reference: [Webflow Code Embed](https://help.webflow.com/hc/en-us/articles/33961332238611-Custom-code-embed).
