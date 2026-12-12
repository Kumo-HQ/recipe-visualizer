---
name: recipe-embedder
description: Generate private interactive HTML, clickable Recipe Visualizer links and iframe embeds from existing recipe JSON or a public HTTPS recipe source. Use when asked to visualize, share, embed or open a recipe, including after creating a recipe.
---

# Recipe Embedder

0. Respect the requested delivery format. For private custom artwork and a host capable of HTML files or interactive artifacts (e.g. Codex desktop or Claude desktop when supported), read [local HTML](references/local-html.md) and use the official renderer. Do not assume capabilities from the client name. For embed links follow the steps below. Never publish private assets without approval.
1. Accept existing recipe JSON or a public HTTPS recipe source. If only cooking instructions are supplied, use recipe-creator first. Do not rewrite valid recipe data to change display settings.
2. Read [sharing](references/sharing.md). Choose the requested view and layout; default to graph with compact layout. Keep display options in the URL. Preserve verified pending Cooking Catalog PR numbers supplied by recipe-creator/catalog-contributor using `pr=42` or `pr=42,43` (examples only, up to five). Pass the option to the link helper, and never guess a PR number. Preserve custom image URL overrides.
3. For JSON, run `node scripts/generate-link.mjs recipe.json view=graph` from this skill directory (Node.js 22.18+). Use `-` for stdin. The helper validates the recipe and encodes it locally. No npm install or hosting is required.
4. Return the generated URL as a clickable Markdown link, e.g. **[Open interactive recipe](actual-generated-url)**. Make this the primary result, not a JSON dump or generated infographic. Never use image generation to replace the interactive recipe visualization. Provide JSON only when requested or when link generation is unavailable.
5. For an iframe request, use the generated URL as the escaped src attribute of an iframe with a descriptive title, width="100%", height="600" and loading="lazy". For an existing public HTTPS source use the src query parameter as documented. Do not upload private recipes without permission.
6. If Node is unavailable but another execution environment exists, use UTF-8 JSON, gzip and unpadded base64url according to the sharing reference. Validate the recipe structure and graph, and decode the payload to check the round trip. Never invent encoded links. If no execution is available, explain the limitation and offer the Playground with JSON.
7. A generated URL is not proof of browser rendering. If the link exceeds 8192 characters, offer JSON or a public HTTPS source with permission.

No MCP server, account or paid service is required.

For newly AI-generated recipes, prefer an **Open in Playground** link using the same `#recipe=` payload or `?src=` source at https://kumo-hq.github.io/recipe-visualizer/playground/. Pass `target=playground` to the link helper (default remains embed for compatibility). Preserve actual `pr` numbers and custom HTTPS image overrides. Private chat attachment URLs are not portable; do not publish them without permission. Playground opens the editable JSON and visualization; use embed for read-only sharing or iframe requests.
