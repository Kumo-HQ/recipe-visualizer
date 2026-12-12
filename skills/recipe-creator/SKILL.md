---
name: recipe-creator
description: Create, convert, validate or edit portable Recipe Visualizer JSON and interactive cooking charts from recipes, notes or cooking instructions. Resolve individual ingredient and technique artwork and return interactive embed links, not generated recipe infographics.
---

# Recipe Creator

1. Read the user's recipe and preserve its language, quantities, cooking instructions and intent. Ask only for essential ambiguities; label estimated durations.
2. Read [recipe format](references/recipe-format.md) and model the cooking process as a dependency graph, including parallel preparation where justified.
3. Read [catalog and artwork](references/catalog.md). Resolve ingredients and techniques against the current Cooking Catalog. Never invent catalog IDs or substitute a different ingredient merely to obtain artwork.
4. Follow the artwork preferences workflow below before final delivery.
5. If the user wants public contribution and authenticated GitHub write tools are available, invoke catalog-contributor with explicit approval. Use verified pending IDs and pass actual PR numbers to recipe-embedder as `pr=<number>`. Otherwise keep artwork private or use licensed direct HTTPS overrides. See [catalog and artwork](references/catalog.md).
6. Run `node scripts/validate.mjs recipe.json` from the skill directory (Node.js 22.18+ required). It uses the bundled canonical engine. Fix errors and rerun until exit code 0. Otherwise check the format and graph invariants manually and disclose that runtime validation was not performed.
7. Ask which delivery method the user wants if not already clear: interactive embed link, private interactive HTML (when supported), or recipe JSON. Use recipe-embedder for links or HTML. Prefer an Open in Playground link when the user has no preference and artwork is web-accessible; recommend private HTML when approved custom artwork is local and the host can create HTML files/artifacts. Never publish artwork just to make a link. Never generate a full-recipe infographic as a substitute for the engine.

No MCP server, account, paid service or GitHub write access is required for recipe creation. Use available host capabilities; explain unavailable image generation, file storage or execution rather than pretending to perform them.

## Artwork preferences — ask before final delivery

Unless already specified, ask the user in one concise question: "Would you like icons for ingredients, cooking steps, both, or neither? For missing icons, should I generate custom artwork, find suitable online images, or use catalog artwork only?" Offer generation only when the host supports it; offer online search when available. Do not silently choose a graph-only or text-only result. Respect explicit preferences and do not ask again when answered. If the user chooses neither, skip artwork work. Set the existing recipe iconMode to ingredients, steps, all, or none accordingly so the Playground honors the choice.

Resolve existing catalog artwork first for the requested placements. Identify missing items in a batch. When generation is approved and available, actually generate individual ingredient/technique icons (not a full recipe infographic), matching the catalog style. If generation is unavailable or generated files cannot be displayed in Playground, ask whether to find equivalent online artwork unless the user already approved that fallback. Use verified, reusable, stable direct HTTPS images with required attribution, matching the exact ingredient or technique. Never invent URLs or claim an image is visible without evidence.

Ask separately whether the user wants to contribute missing artwork to the public Cooking Catalog; only use authenticated contribution tools after explicit approval. On success preserve actual PR numbers in the Playground link. Otherwise use browser-accessible custom image overrides where possible. Private generated attachments are not automatically accessible to the website; offer private interactive HTML when supported, or explain the limitation and offer approved online equivalents, emoji or text. Do not publish private files merely to obtain a URL.

Before delivery, summarize which artwork is included and which is unavailable. Prefer an editable Open in Playground link for new recipes, with image overrides and verified PR references intact. Ask about a preferred visualization view only if it matters; the user can switch views in Playground.
