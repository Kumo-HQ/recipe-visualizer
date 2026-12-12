# Catalog and artwork

Read https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/main/index.json and relevant ingredients/<id>/metadata.json or techniques/<id>/metadata.json. Match IDs, names, aliases and translations semantically. Keep the recipe label in the user's language. Distinguish missing entries from network failures. Never invent IDs or substitute a different ingredient for artwork.

## Missing artwork workflow

1. Use verified existing catalog IDs first. Preserve explicit user image overrides.
2. Check whether the agent has authenticated GitHub tools capable of contributing via branch/fork and PR. Do not infer access merely from the user's technical ability. If available, ask once whether the user wants to contribute the missing entries publicly. Batch the entries. Use catalog-contributor only with explicit approval.
3. After a successful PR, use the verified IDs from its metadata and pass the actual Cooking Catalog PR number to recipe-embedder as `pr=42` (example only). For multiple PRs use `pr=42,43`, up to five. Keep PR numbers out of recipe JSON. Pending artwork is preview-only. If a PR fails or permission is declined, continue with the alternatives below.
4. If GitHub contribution is unavailable or declined, proactively search online for individual ingredient or technique icons when web tools are available. Prefer transparent backgrounds, rounded shapes, bold outlines and soft cel shading matching cute-cel. Prefer openly licensed or public-domain reusable artwork from stable sources; check the source license, attribution requirements and permission for embedding. Verify the image depicts the exact ingredient or technique and the direct HTTPS image URL loads without credentials, temporary tokens or expiring signatures. Do not use search thumbnails, page URLs, invented URLs or unlicensed hotlinks. Use `image: { "source": "url", "value": "https://..." }` on the ingredient or action. Preserve required attribution in the accompanying response; if the license requires attribution within the visualization and it cannot be preserved, choose another image.
5. If no suitable online artwork is available, use a user-provided durable image URL, a suitable emoji, or text-only. Respect explicit no-image preferences. Generate individual custom artwork only with permission and available tools; an uploaded/generated file is not automatically a durable URL. Never publish private artwork without permission.

Custom ingredients omit catalogId unless a verified main or pending PR entry exists. Custom techniques can use action label/instructions without invented technique IDs. Action artwork uses action.image. Existing artwork can also be overridden.

Never generate a full-recipe infographic as a substitute for Recipe Visualizer. Deliver the interactive link even if some icons are unavailable. No GitHub account is required to view a public catalog PR preview.
