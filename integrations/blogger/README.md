# Recipe Visualizer for Blogger

**Recommended: the hosted iframe in a post or page.** This is a manual embed, not an installed Blogger plugin. No app review or global theme edit required.

1. Create or import your recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/). In **Embed → HTML iframe**, choose **Public JSON or GitHub URL** and make sure **Icons → All** and the **View switcher** are enabled. Generate and copy the iframe fragment. Switch the output to **Direct link** and copy that URL for the plain fallback link. For a starter template, use [iframe.html](iframe.html).
2. In **Posts** or **Pages**, open a draft; use the editor's mode menu to switch to **HTML view**. Paste the iframe where the recipe belongs. Leave the plain link below it. Keep the draft in HTML view while working on the embed; switching to Compose may rewrite custom markup.
3. Preview the draft and verify controls, frame height, and image rendering on desktop and mobile. Reopen it to check that the embed survived saving. If your editor/theme strips the iframe, use the plain **Direct link** from Playground rather than changing the whole theme.

**Optional site-wide placement:** If the theme offers it, use **Layout → Add a Gadget → HTML/JavaScript**, paste the same iframe and save the layout. Pick a wide region: a narrow sidebar is usually not suitable for a recipe graph. A gadget is optional and is not a per-post plugin or a prerequisite for post HTML.

**Account and plan:** Google account and permission to edit a Blogger blog; layout editing needs access to Layout. Blogger's Blogspot host doesn't require a paid plan or custom domain for this setup. No Blogger API key, Recipe Visualizer account, or marketplace submission; publish the draft through the normal post/page editor after verifying it.

Official references: [Create a blog](https://support.google.com/blogger/answer/1623800) · [Layout and gadgets](https://support.google.com/blogger/answer/176245) · [HTTPS and mixed content](https://support.google.com/blogger/answer/6286127).

## Try the sample with Cooking Catalog icons

Upload [demo recipe](fixtures/recipe.json) and [demo display settings](fixtures/display.json) to a public HTTPS host such as GitHub Pages. Use the raw file URLs; the host must allow browser cross-origin reads (CORS). Replace the example URLs in the fragments or generate the snippet in Playground. Each JSON file is limited to 1 MiB by the renderer, and complex graphs still take time to render. No JSON body is pasted into the editor. The files are public even if the embedding page is private; don't use confidential data. To verify, change view, check the cooking steps and keyboard focus, then follow the plain link.

The sample references the public Cooking Catalog for all three ingredients (cherry tomatoes, basil, olive oil) and all three steps (cut, toss, drizzle). Keep the catalog references; there are no image uploads or inline image data. With **Icons → All**, confirm the six illustrations in Graph, Gantt and Table, including the zero-minute drizzle step.

The iframe snippet can be opened in a standard browser for a preview, but that does not verify Blogger’s editor or a specific theme. Save and reopen a real Blogger draft before going live.
