# Catalog and artwork

Read https://raw.githubusercontent.com/Kumo-HQ/cooking-catalog/main/index.json and relevant ingredients/<id>/metadata.json or techniques/<id>/metadata.json. Match IDs, names, aliases and translations semantically. Keep the recipe label in the user's language. Distinguish a missing entry from a failed network request. Do not claim a lookup succeeded when offline.

Use ingredient catalogId and action techniques for verified matches. The current ingredient renderer uses a bundled catalog snapshot; newly added IDs may not resolve until the library updates. Technique metadata is fetched live. If necessary use a verified durable artwork URL override.

For missing ingredients or techniques, offer:
- Generate custom artwork if image generation is available.
- Use the user's uploaded image or durable URL.
- Use an emoji (image.source emoji, value emoji).
- No image (image.source none).
- Optionally contribute to the public catalog with the separate catalog-contributor skill.

Custom ingredients omit catalogId; custom techniques can be described in action label/instructions without an invented technique ID. Custom action artwork uses action.image. Users may override existing catalog artwork too.

An uploaded/generated file is not automatically a durable web URL. Do not publish it or use temporary attachment URLs as permanent references. If durable storage is unavailable, deliver the artwork separately, explain the limitation, and keep a valid text-only recipe or emoji until the user supplies a supported URL. Never embed private assets into public URLs without permission. Contribution is opt-in and independent of artwork generation.
