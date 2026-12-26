# Recipe Visualizer for Squarespace

**Recommended: the Web Component in a Code Block.** This is a manual embed, not a Squarespace Extension. It doesn't install anything or require API credentials.

1. Create or import your recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/). In **Embed → Web Component**, choose **Public JSON or GitHub URL**, generate the embed and copy the fragment. For a starter template, use [web-component.html](web-component.html).
2. Edit a site page, add a **Code** block, set the language to **HTML**, and turn **Display Source** off. Paste the fragment, not a complete HTML document. Don't use the CSS or JavaScript display mode.
3. Save and open the page outside editing mode. If Squarespace shows “Embedded Scripts” while editing, review the actual preview or the saved page as an authorized visitor. Check desktop and mobile separately.
4. If custom element rendering fails and iframes are supported, use **Embed → HTML iframe** in Playground and paste it in the same Code block. [iframe.html](iframe.html) is a starter. Adjust the height in the iframe if necessary. Keep the plain recipe link in either case.

**Account and plan:** A Squarespace account and editing rights on a Squarespace site. Squarespace offers a 14-day trial without a card. Core, Plus, Advanced and eligible legacy plans support JavaScript/iframe Code Blocks; current Basic does not. If a trial lets you preview the block, it still won't run after switching to Basic. On Basic, add a Button or Link to the Playground **Direct link**; no inline interactive recipe. No Squarespace developer account, external API key, or additional Recipe Visualizer subscription. No app review; you publish the site normally after previewing it.

Official references: [Code Blocks](https://support.squarespace.com/hc/en-us/articles/206543167-Add-custom-code-to-a-page-with-code-blocks) · [Plan eligibility](https://support.squarespace.com/hc/en-us/articles/206536797-Choose-the-right-Squarespace-plan) · [Trial](https://support.squarespace.com/hc/en-us/articles/206536827-Start-a-Squarespace-trial-site).

## Host recipe and display JSON separately

Upload [demo recipe](fixtures/recipe.json) and [demo display settings](fixtures/display.json) to a public HTTPS host such as GitHub Pages. Use the raw file URLs; the host must allow browser cross-origin reads (CORS). Replace the example URLs in the fragments or generate the snippet in Playground. Each JSON file is limited to 1 MiB by the renderer, and complex graphs still take time to render. No JSON body is pasted into the editor. The files are public even if the embedding page is private; don't use confidential data. To verify, change view, check the cooking steps and keyboard focus, then follow the plain link.

The snippets are browser fixtures, not proof that a specific Squarespace editor, theme, or plan accepts them. Check by saving and reopening a draft before going live.

## Renderer updates

The default Web Component URL uses the npm `@latest` release through jsDelivr. After adding this updated script once to an existing frontend or embed, future stable renderer updates arrive automatically as CDN/browser caches refresh. To freeze a production deployment at a tested version, replace `@latest` with an exact published npm version. Load only one renderer version per page; the recipe and display JSON do not need to change.
