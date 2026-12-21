# Recipe Visualizer for Webflow

New Web Component snippets follow the surrounding page's color scheme in Auto mode. Set `--recipe-visualizer-background`, `--recipe-visualizer-text`, and `--recipe-visualizer-accent` in the surrounding CSS for exact colors. Iframe embeds follow the parent `color-scheme` when the host exposes it.

The manual methods below do not require a Recipe Visualizer app or any additional Recipe Visualizer fee. Webflow's Code Embed feature is available with an eligible Workspace (Core, Growth, Agency, Freelancer) or active Site plan.

## Native Designer component (DevLink)

Use this route if you want authors to drag **Recipe Visualizer** onto the Designer canvas and edit it using the Properties panel. It is an installable Webflow **Code Component** in your Workspace Library, not a Marketplace app, Designer Extension, Code Embed, or iframe.

| Requirement | What to set up |
| --- | --- |
| Account | A Webflow account, a test site, and access to share a Library into the target Workspace. |
| Plan | The [DevLink import quickstart](https://developers.webflow.com/code-components/importing/quick-start) lists Workspace Freelancer, Core, Growth, Agency, or Enterprise; or a Site on CMS, Business, or Enterprise. Verify the exact account entitlement before upgrading. No separate Recipe Visualizer charge. See [Webflow pricing](https://webflow.com/pricing). |
| Authorization | `npm run share` opens Webflow's browser authorization if the CLI has no authorized Workspace session. Do not create or paste a Site Data API key into a component. Site editors installing an existing Workspace Library do not need developer credentials. |
| Distribution | Share to your Workspace Library, install the Library in the site, then add the component. No public marketplace submission is included. |
| Tools | Node.js 22.13.0 or newer and npm. |

From this repository:

```sh
cd integrations/webflow/code-component
npm install
npm test
npm run typecheck
npm run check:devlink
# Only when ready to authorize and upload to your Workspace:
npm run share
```

1. Open your Webflow test site in Designer. In **Libraries**, install **Recipe Visualizer**.
2. Open **Components** and add **Recipe Visualizer → Recipe Visualizer** to the canvas.
3. Set **Recipe JSON URL** to an exported Recipe JSON file hosted on a public HTTPS endpoint. To use a separate export for appearance, set **Display JSON URL (optional)**. You can also set **Initial view** (Graph, Gantt, Table) and **Color scheme** (Auto, Light, Dark); explicit values override only those fields in the display file.
4. Save, reopen the Designer, then preview on staging. Check Graph/Gantt/Table, ingredient and step images, and narrow layouts before publishing to production.

Only URLs and small settings are stored in Webflow; the browser uses the same pinned Recipe Visualizer engine to load and validate a recipe. Use public endpoints whose CORS setup allows your published and Designer/preview origins. Each JSON response is bounded to 1 MiB and requests omit cookies. Do not put secrets, signed access links, or private recipes in public properties. To check with a larger recipe, use a valid 50–200 KB exported recipe and confirm it and a separate display JSON both render. Catalog images still need network access.

`npm run check:devlink` builds a dry run without uploading. The first real interactive share writes its Workspace library ID into your local manifest; don't publish that workspace-specific edit back to this repository. A dry run is not proof that an account grants permission or that a specific Webflow site's Designer and published preview permit the JSON requests. If no eligible Workspace/site is available, keep the manual route below where your plan allows Code Embed.

## Manual Code Embed: Web Component

1. Open [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and create or import your recipe.
2. Choose **Embed → Web Component**, generate and copy the snippet. Use **Public JSON or GitHub URL** for large recipes so recipe bytes don’t count against the Code Embed limit. The version-pinned module keeps display settings separate.
3. In Webflow Designer open the intended page or CMS template. In Add, insert a **Code Embed** element, not a Code Block.
4. Paste the snippet, save and close, then test on a published staging page before publishing live.

Do not paste a complete HTML document with head/body/html tags. Webflow limits the Code Embed element to 50,000 characters. For larger recipes, use the public recipe-src and display-src URLs documented in [Web embeds](https://kumo-hq.github.io/recipe-visualizer/integrations/#web), or use a compact iframe.

## Iframe

In Playground select Embed → HTML iframe, generate the link and copy the iframe snippet. Paste in a Webflow Code Embed element, adjust height, preview on staging and publish when satisfied. Short inline recipes or public recipe URLs work best.

Both routes use Recipe Visualizer's existing rendering engine and require no developer-hosted service. Recipe contents on a published website are visible to visitors. External artwork and the CDN require internet access.

Official reference: [Webflow Code Embed](https://help.webflow.com/hc/en-us/articles/33961332238611-Custom-code-embed).
