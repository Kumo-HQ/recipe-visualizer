# Sharing

Use https://kumo-hq.github.io/recipe-visualizer/embed/ with a public HTTPS JSON URL in the src query parameter, or an inline recipe in the fragment #recipe=BASE64URL. Inline payload is UTF-8 JSON compressed with gzip and encoded as unpadded base64url. Maximum JSON size 1 MiB; full URL maximum 8192 characters. Use actual code execution or makeEmbedUrl from src/embed-source.ts, not guessed encoding. If too large, deliver JSON and offer a public HTTPS source only with permission. Public source must be accessible without credentials and permit browser fetching.

Default to `view=graph&graphLayout=timeline` with view switching enabled; preserve the user's explicit display choice.

Supported runtime query options: view=table|graph|gantt; graphLayout=compact|timeline; ganttLayout=inline|overview|lanes; icons=all|ingredients|steps|none; theme=light|dark; title=false; tabs=false; servings=false (hide control); iconControls=true. Do not put layout into recipe JSON. Inline URLs contain the recipe itself and can be read by recipients. Never include secrets or private URLs. If execution is unavailable, provide the JSON and https://kumo-hq.github.io/recipe-visualizer/playground/ instead.

Run `node scripts/generate-link.mjs recipe.json view=gantt ganttLayout=lanes` from the skill directory. Requires Node.js 22.18+; no npm install. The script validates before encoding and prints the URL to stdout. A generated URL is not proof of browser rendering.

For explicitly approved pending Cooking Catalog contributions, use `pr=42` (or `pr=42,43`, up to five PRs) as a runtime option. Use actual PR numbers from the Cooking Catalog repository; never guess. Preview artwork is unreviewed and may change or become unavailable. No viewer GitHub account is required.

When the user selects Playground, deliver an **Open in Playground** link using the same `#recipe=` payload or `?src=` source at https://kumo-hq.github.io/recipe-visualizer/playground/. Pass `target=playground` to the link helper (default remains embed for compatibility). Preserve actual `pr` numbers and custom HTTPS image overrides. Private chat attachment URLs are not portable; do not publish them without permission. Playground opens the editable JSON and visualization; use embed for read-only sharing or iframe requests.

## Delivery choice
During customization, unless already specified, ask: Would you like an editable Playground link, a read-only interactive Embed link, or both? Respect the selection; both links must encode the same validated recipe and preserve identical verified PR references, artwork overrides and relevant view settings. If the user delegates the choice, default to Playground. Do not ask again at delivery.
