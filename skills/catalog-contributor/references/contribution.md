# Cooking Catalog contribution

Repository: https://github.com/Kumo-HQ/cooking-catalog. Read its README, current index.json, relevant metadata examples, style definitions and prompt templates before editing. Follow current repository contribution rules if present.

Stable IDs: lowercase kebab-case. Ingredient metadata lives at ingredients/<id>/metadata.json; technique metadata at techniques/<id>/metadata.json. Artwork at the corresponding images/<style>.webp. Paths in metadata/index are relative to repository root.

Ingredient metadata examples contain id, name, category, aliases, metadataVersion "1.0", translations, optional emoji, images map. Technique examples contain id, name, category, description, metadataVersion, translations, images and optional media. Use verified relevant educational video links only; do not invent links. Match existing categories and language tags. Catalog README says external nutrition and ontology data are not hosted here.

Artwork: follow the actual style and prompt files in styles/ and prompts/<style>/. Current cute-cel artwork uses 512 × 512 transparent WebP, individual centered icons, consistent padding and visual style. Do not submit contact sheets as individual artwork. Verify dimensions, transparency, file format and visual quality when tools allow. Record generation provenance or user-provided rights as appropriate; do not assume a license.

Update the appropriate index collection following its current structure, preserving unrelated entries. Validate JSON, unique IDs, referenced paths and image files. Check existing repository CI and run relevant tests if available. Prepare a focused PR with a description of changes and provenance. No public upload without explicit approval. If no GitHub access, return files and exact proposed paths instead.
