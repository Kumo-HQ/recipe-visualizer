# Notion (no plugin)

Create or edit the recipe first using the normal recipe-creator workflow. Keep the recipe JSON and visualizer JSON separately editable. **The interactive output must use the official Recipe Visualizer engine, not an AI-designed HTML recipe page.** Notion's HTML iframe may block remote JavaScript and dynamic imports.

## Recommended: external AI + Notion MCP

Connect your preferred AI assistant to [Notion MCP](https://www.notion.com/help/notion-mcp) using your own authorized workspace connection. No Recipe Visualizer MCP endpoint or Notion AI subscription is required for this route. Give the assistant the integration prompt from the website.

- If the recipe is not identified, ask only which recipe first. Once known, resolve the intended page. Read the exact existing recipe and display JSON if present, preserving unrelated page content and validated data.
- Inspect the available MCP operations before writing. Use the connected Notion tools to read/update the page and, **if supported**, upload the official standalone HTML as a file-backed HTML block. Follow the exact HTML contract below. Do not assume specific tool names or that all MCP clients expose file upload. Avoid delegating the task to Notion AI.
- Keep the two editable JSON sources alongside the HTML. Update the existing block on edits rather than creating duplicates. If the connection can write text but cannot upload files, do not paste raw HTML as a substitute: supply the validated JSON and use the manual steps.
- Read back the saved blocks; if the host cannot inspect the rendered HTML, report that separately.

## Manual (two steps)
1. Open the recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and choose Export → Standalone HTML.
2. In Notion, type /html and upload the file as an interactive HTML block, not via the standard HTML import dialog. Test the graph, table, Gantt, serving controls and artwork.

For later edits, keep the combined JSON export or separate JSON documents. Regenerate the HTML after editing. If HTML is unavailable, use /embed with a short direct Playground embed URL instead.

## In-app AI (optional)
Notion AI may use the same HTML contract when its tools can fetch, edit and upload the real template file. If its tools cannot perform those operations, use the manual workflow instead. Never ask it to reconstruct the renderer.

## Agent: required HTML contract (both AI methods)

Use an actual Playground Standalone HTML export or fetch the official, fully bundled template **as a file**, not as rendered page text:

https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer-template.html

The template is generated from the exact shared engine used by the npm library and Playground. It already contains the renderer and stylesheet inline and a sample recipe. Do not regenerate the HTML markup, visualizer CSS or JavaScript. Do not use CDN scripts, a module script, import(), an external JS URL, an iframe inside the HTML file, or a handwritten visualizer. Keep the template's `recipe-visualizer-template` meta marker and `recipe-visualizer-engine` script intact.

1. Download the entire official template. Validate the desired recipe and visualizer JSON using the official schema. Replace **only** the text inside the script elements with IDs `recipe-data`, `display-data`, and optionally `catalog-pr-data` (JSON string containing actual verified PR numbers separated by commas, or an empty string). When serializing each object, escape every literal less-than sign as the JSON escape sequence `\\u003c` to prevent closing the script element. Do not modify anything else. The sample recipe must not remain in the output.
2. If you have a shell, use the programmatic helper below or perform the exact same file operation. Do not paste the bundled engine into the model context or create a substitute page. The template file is roughly 100 KB; carry its bytes through a file operation.
3. Upload the resulting .html file via Notion's HTML block (where supported by the connector; Notion API: upload file, then attach with embed.file_upload). Replace the previous block rather than duplicating it. Keep editable recipe and visualizer JSON on the page. Verify the visible recipe and controls if your tools allow; an uploaded file alone does not prove it rendered.

### File-based helper (no package install)

From a shell with Node.js installed, download the template above to `template.html`, save validated inputs as `recipe.json` and `visualizer.json`, and download [fill-standalone-html.mjs](https://raw.githubusercontent.com/Kumo-HQ/recipe-visualizer/main/scripts/fill-standalone-html.mjs). Run:

```sh
node fill-standalone-html.mjs template.html recipe.json visualizer.json recipe.html
```

An optional fifth argument supplies verified catalog PR numbers. No runtime remote JavaScript is necessary; artwork can still require network access.

## If your tools cannot do this

**Do not invent a custom HTML fallback.** If you cannot fetch the actual template bytes, edit them, or upload a file, tell the user exactly which operation is unavailable; provide a valid short direct Embed link if possible, or the validated JSON and instructions to open it in Playground and export Standalone HTML manually. Do not claim successful rendering without seeing it. Never publish private recipe data just to get a URL. See [Notion HTML blocks](https://developers.notion.com/reference/block#html-blocks) for API details.

Notion rendering and external catalog imagery still need verification in a real workspace. No native plugin or paid Worker is required for the standard URL embed route.
