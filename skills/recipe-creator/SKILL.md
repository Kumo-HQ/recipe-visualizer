---
name: recipe-creator
description: Create, convert, validate or edit portable Recipe Visualizer JSON and interactive cooking charts from recipes, notes or cooking instructions. Resolve individual ingredient and technique artwork and return interactive embed links, not generated recipe infographics.
---

# Recipe Creator

1. Read the user's recipe and preserve its language, quantities, cooking instructions and intent. Ask only for essential ambiguities; label estimated durations.
2. Read [recipe format](references/recipe-format.md) and model the cooking process as a dependency graph, including parallel preparation where justified.
3. Read [catalog and artwork](references/catalog.md). Resolve ingredients and techniques against the current Cooking Catalog. Never invent catalog IDs or substitute a different ingredient merely to obtain artwork.
4. Ask once for permission to generate or find missing individual ingredient and cooking-step artwork, batching the missing items. Respect existing approval and explicit preferences. Do not generate or search for custom artwork without approval. Artwork creation and public contribution are separate choices.
5. If the user wants public contribution and authenticated GitHub write tools are available, invoke catalog-contributor with explicit approval. Use verified pending IDs and pass actual PR numbers to recipe-embedder as `pr=<number>`. Otherwise keep artwork private or use licensed direct HTTPS overrides. See [catalog and artwork](references/catalog.md).
6. Run `node scripts/validate.mjs recipe.json` from the skill directory (Node.js 22.18+ required). It uses the bundled canonical engine. Fix errors and rerun until exit code 0. Otherwise check the format and graph invariants manually and disclose that runtime validation was not performed.
7. Ask which delivery method the user wants if not already clear: interactive embed link, private interactive HTML (when supported), or recipe JSON. Use recipe-embedder for links or HTML. Prefer a link when the user has no preference and artwork is web-accessible; recommend private HTML when approved custom artwork is local and the host can create HTML files/artifacts. Never publish artwork just to make a link. Never generate a full-recipe infographic as a substitute for the engine.

No MCP server, account, paid service or GitHub write access is required for recipe creation. Use available host capabilities; explain unavailable image generation, file storage or execution rather than pretending to perform them.
