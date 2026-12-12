---
name: recipe-creator
description: Create, convert, validate or edit portable Recipe Visualizer JSON and interactive cooking charts from recipes, notes or cooking instructions. Resolve individual ingredient and technique artwork and return interactive embed links, not generated recipe infographics.
---

# Recipe Creator

1. Read the user's recipe and preserve its language, quantities, cooking instructions and intent. Ask only for essential ambiguities; label estimated durations.
2. Read [recipe format](references/recipe-format.md) and model the cooking process as a dependency graph, including parallel preparation where justified.
3. Read [catalog and artwork](references/catalog.md). Resolve ingredients and techniques against the current Cooking Catalog. Never invent catalog IDs or substitute a different ingredient merely to obtain artwork.
4. For missing artwork, follow the capability-aware fallback workflow in [catalog and artwork](references/catalog.md). If authenticated GitHub contribution tools are available, ask once for explicit permission to contribute the batch. If unavailable or declined, proactively search for suitable licensed online artwork and use verified direct HTTPS image URL overrides. Do not require a GitHub account or block the recipe.
5. If approved, invoke catalog-contributor. For a successfully opened Cooking Catalog PR, use the verified pending catalog IDs and collect its actual PR number. Pass `pr=<number>` (comma-separated for multiple PRs, up to five) to recipe-embedder or the compatibility link helper. Pending entries are preview-only, not merged catalog entries. If contribution fails, use the online artwork fallback.
6. Run `node scripts/validate.mjs recipe.json` from the skill directory (Node.js 22.18+ required). It uses the bundled canonical engine. Fix errors and rerun until exit code 0. Otherwise check the format and graph invariants manually and disclose that runtime validation was not performed.
7. By default, invoke recipe-embedder with the validated JSON and deliver its clickable interactive visualization link as the primary result. If that skill is unavailable, use the bundled compatibility helper `node scripts/generate-link.mjs recipe.json view=graph` and [sharing](references/sharing.md). Supply JSON when requested or when link generation is unavailable. Never invent encoded links. Do not generate a full-recipe infographic or chart image as a substitute for the interactive link; image generation is only for individual artwork with permission.

No MCP server, account, paid service or GitHub write access is required for recipe creation. Use available host capabilities; explain unavailable image generation, file storage or execution rather than pretending to perform them.
