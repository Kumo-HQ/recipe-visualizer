---
name: recipe-embedder
description: Generate private interactive HTML, clickable Recipe Visualizer links and iframe embeds from existing recipe JSON or a public HTTPS recipe source. Use when asked to visualize, share, embed or open a recipe, including after creating a recipe.
---

# Recipe Embedder

For Notion or Obsidian destinations, use the [note-taking integration instructions](#note-taking-integrations) before generic HTML/link delivery.

For integrating the renderer into an existing JavaScript or TypeScript application, use the [npm application integration guide](references/npm.md) instead of generating a standalone HTML snapshot or a custom renderer.

## HTML-first delivery
For AI chat users prefer an actual HTML file containing validated recipe JSON and the official renderer, following https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/local-html.md. Use the official published npm package `@kumo-hq/recipe-visualizer` (minimum 0.1.3 for reliable ingredient and technique artwork). Verify the latest stable npm release and pin its exact version in the HTML; follow the HTML reference for the CDN import, same-version fallback, official controller and catalog setup. Do not use a hand-built renderer or the GitHub Pages library as the default. Offer portable JSON as well. Link-generation instructions apply only when links are requested; do not encode long recipes into URLs or publish private data. Preserve approved artwork and verified PR IDs.


## Catalog artwork in npm-powered HTML

The npm renderer automatically reads the public [Cooking Catalog](https://github.com/Kumo-HQ/cooking-catalog); no token, plugin, custom catalog endpoint or separate catalog download is required. Resolve actual IDs against the current catalog during recipe creation. For ingredients use `ingredients[].catalogId` when a recipe-local ID differs from its catalog ID; for cooking steps populate `actions[].techniques` with verified technique IDs (e.g. `["boil"]`, not the step's ID or label). Set `iconMode: "all"` when both kinds of icons are wanted. Use `ingredientImages: { "source": "catalog", "style": "cute-cel", "fallback": "emoji" }` and each action's `image: { "source": "catalog", "style": "cute-cel", "fallback": "emoji" }` for the default style, or use the user's selected catalog style consistently. Do not override catalog icons with emojis unless requested or needed as a fallback. Mount with `mountRecipeView`, which loads catalog metadata automatically; version 0.1.3+ also resolves step icons without waiting for metadata. Check both ingredient and technique artwork in the actual rendered view, not just the JSON or a screenshot mockup. Preserve verified pending contributor PR numbers via `prepareCatalog(recipe, prNumbers)` before mounting when relevant.

## NON-NEGOTIABLE: image tools produce assets, never the recipe visualization

In this workflow "generate customized images", "artwork", "icons", or "both" means generate **individual reusable catalog assets** for the selected ingredient and/or cooking technique IDs. It NEVER means generate a picture of the recipe, a finished dish cover, a recipe card, infographic, graph, table, screenshot, dashboard, UI mockup, nutrition panel, video thumbnail, or simulated Playground. Do not send the full recipe, UI layout, nutrition facts, instructions list, or application screenshot as an image-generation prompt. The actual recipe visualization must be rendered by the Recipe Visualizer engine from validated JSON, not by an image model.

Before calling any image tool:
1. Resolve the current Cooking Catalog and list the exact missing ingredient/technique IDs and subjects. Reuse existing artwork. Obtain user approval for missing artwork and separately for public contribution.
2. Read the actual catalog style definitions and per-kind prompt templates from https://github.com/Kumo-HQ/cooking-catalog (styles/ and prompts/<style>/). Use those templates as the source of truth. For cute-cel read https://github.com/Kumo-HQ/cooking-catalog/blob/main/prompts/cute-cel/openai.json directly; use prompt for ingredients and techniquePrompt for techniques. Match existing catalog reference icons. No external cast, ground, contact or drop shadows; shading stays inside the outline. Reject shadowed assets. Historical source sheets are provenance, not generation instructions. If inaccessible, disclose it; do not claim catalog compliance.
3. Create one asset per subject per style. Each image tool request must describe ONLY that single subject, with no recipe title, text, labels, numbers, interface elements, collage, or other icons. Use separate outputs/calls for different subjects. Do not generate a contact sheet or crop icons out of a recipe screenshot.
4. Inspect each returned asset. Reject and regenerate any composite recipe image or multi-subject sheet. A valid asset is a standalone centered icon with transparent background and consistent catalog padding/style. Convert to the catalog-required 512 × 512 transparent WebP when tools permit; verify actual bytes, alpha, dimensions and format. Do not invent files or claim conversion if unavailable.
5. Map each verified asset to its own ingredient or technique entry. For approved contributions follow catalog-contributor, including metadata and actual image files; use actual PR numbers in the Playground URL. If unable to attach or publish files, report that limitation and offer approved stable online equivalents or private delivery. Do not replace the requested interactive output with an image.

Illustrative single-asset prompts (adapt to the actual catalog templates):
- Ingredient: "One isolated dried astragalus root ingredient icon, showing a few recognizable root slices as one centered subject, cute-cel catalog style, bold black outlines, internal cel shading only, no external shadows, transparent background, square composition, no text, no other ingredients, no recipe or UI."
- Technique: "One isolated cooking technique icon depicting blanching, a pot of boiling water with a small food item being briefly immersed, cute-cel catalog style, centered square composition, transparent background, no text, no recipe steps, no interface."

For example, a request for nine missing catalog entries requires nine separately usable assets (one per entry for the selected style), not one image containing nine entries or an illustrated recipe. If the host cannot create separate usable assets, explain the limitation and continue with approved fallbacks. Image generation is an intermediate asset task; after it, continue with JSON validation, approved contribution and the selected interactive output. Never present a generated mockup as proof of a working link or contribution.


0. Respect the requested delivery format. For private custom artwork and a host capable of HTML files or interactive artifacts (e.g. Codex desktop or Claude desktop when supported), read [local HTML](references/local-html.md) and use the official renderer. Do not assume capabilities from the client name. For embed links follow the steps below. Never publish private assets without approval.
1. Accept existing recipe JSON or a public HTTPS recipe source. If only cooking instructions are supplied, use recipe-creator first. Do not rewrite valid recipe data to change display settings.
2. Read [sharing](references/sharing.md). Choose the requested view and layout; default to graph with compact layout. Keep display options in the URL. Preserve verified pending Cooking Catalog PR numbers supplied by recipe-creator/catalog-contributor using `pr=42` or `pr=42,43` (examples only, up to five). Pass the option to the link helper, and never guess a PR number. Preserve custom image URL overrides.
3. For JSON, run `node scripts/generate-link.mjs recipe.json view=graph` from this skill directory (Node.js 22.18+). Use `-` for stdin. The helper validates the recipe and encodes it locally. No npm install or hosting is required.
4. Return the generated URL as a clickable Markdown link, e.g. **[Open interactive recipe](actual-generated-url)**. Make this the primary result, not a JSON dump or generated infographic. Never use image generation to replace the interactive recipe visualization. Provide JSON only when requested or when link generation is unavailable.
5. For an iframe request, use the generated URL as the escaped src attribute of an iframe with a descriptive title, width="100%", height="600" and loading="lazy". For an existing public HTTPS source use the src query parameter as documented. Do not upload private recipes without permission.
6. If Node is unavailable but another execution environment exists, use UTF-8 JSON, gzip and unpadded base64url according to the sharing reference. Validate the recipe structure and graph, and decode the payload to check the round trip. Never invent encoded links. If no execution is available, explain the limitation and offer the Playground with JSON.
7. A generated URL is not proof of browser rendering. If the link exceeds 8192 characters, offer JSON or a public HTTPS source with permission.

No MCP server, account or paid service is required for standalone HTML or link generation. Note-taking integrations can reuse the user's existing authorized MCP.

When the user selects Playground, deliver an **Open in Playground** link using the same `#recipe=` payload or `?src=` source at https://kumo-hq.github.io/recipe-visualizer/playground/. Pass `target=playground` to the link helper (default remains embed for compatibility). Preserve actual `pr` numbers and custom HTTPS image overrides. Private chat attachment URLs are not portable; do not publish them without permission. Playground opens the editable JSON and visualization; use embed for read-only sharing or iframe requests.

## Delivery choice
During customization, unless already specified, ask: Would you like interactive HTML (recommended), portable recipe JSON, a Playground link, an Embed link, or a combination? Respect the selection; both links must encode the same validated recipe and preserve identical verified PR references, artwork overrides and relevant view settings. If the user delegates the choice, default to HTML if file creation is supported, otherwise JSON. Do not ask again at delivery.



## Note-taking integrations

When a user selects Notion or Obsidian, route to its platform-specific guide **before** the generic HTML/link delivery workflow. Prefer an existing authorized MCP connection to the destination; manual import and in-app AI are also supported. Inspect available connector capabilities, resolve the exact target, and never invent tool names or require a separate Recipe Visualizer MCP.

- **Notion:** Follow the [Notion guide](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/notion.md). Use an actual Playground Standalone HTML export or the [official bundled template](https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer-template.html), modifying only the JSON data blocks. Do not generate a custom renderer, use runtime imports or paste raw HTML into a code block as a substitute. Use a file-backed HTML block if supported; preserve editable recipe and display JSON and replace the existing snapshot on edits. If actual file editing/upload is unavailable, supply validated JSON for manual export or an appropriate short embed link if requested. No Notion plugin or Worker required.
- **Obsidian:** Follow the [Obsidian guide](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/obsidian.md). With the installed community plugin, create or update an ordinary Markdown fence named `recipe-visualizer` containing JSON with separate `recipe` and `display` objects. Never generate HTML, JavaScript or a new renderer. If vault write tools are unavailable, return the fence or combined JSON for manual import.

Read existing source data before editing, preserve unrelated content and display preferences, and avoid repeating research or artwork generation for valid supplied JSON. Report precisely which write/render operations were verified; never publish private recipes to get a URL.
