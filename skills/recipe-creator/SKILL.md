---
name: recipe-creator
description: Create, convert, validate or edit portable Recipe Visualizer JSON and interactive cooking charts from recipes, notes or cooking instructions. Resolve ingredient and technique artwork, including missing catalog entries.
---

# Recipe Creator

1. Read the user's recipe and preserve its language, quantities, cooking instructions and intent. Ask only for essential ambiguities; label estimated durations.
2. Read [recipe format](references/recipe-format.md) and model the cooking process as a dependency graph, including parallel preparation where justified.
3. Read [catalog and artwork](references/catalog.md). Resolve ingredients and techniques against the current Cooking Catalog. Never invent catalog IDs or substitute a different ingredient merely to obtain artwork.
4. If entries are missing, offer the user a choice of custom generated artwork, their own uploaded image or durable image URL, emoji, no image, or optional public catalog contribution. Batch missing entries rather than interrupting for every item. Default to text-only when the user wants to proceed without choosing. Never block recipe creation on catalog contributions.
5. For a public contribution, use the catalog-contributor skill if available, only with explicit permission. Keep private artwork private by default. A pending contribution is not an available catalog entry.
6. Run `node scripts/validate.mjs recipe.json` from the skill directory (Node.js 22.18+ required). It uses the bundled canonical engine. Fix errors and rerun until exit code 0. Otherwise check the format and graph invariants manually and disclose that runtime validation was not performed.
7. By default, invoke recipe-embedder with the validated JSON and deliver its clickable interactive visualization link as the primary result. If that skill is unavailable, use the bundled compatibility helper `node scripts/generate-link.mjs recipe.json view=graph` and [sharing](references/sharing.md). Supply JSON when requested or when link generation is unavailable. Never invent encoded links.

No MCP server, account, paid service or GitHub write access is required for recipe creation. Use available host capabilities; explain unavailable image generation, file storage or execution rather than pretending to perform them.
