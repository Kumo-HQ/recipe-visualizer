---
name: catalog-contributor
description: Prepare or submit optional public contributions of ingredient and cooking technique metadata and artwork to the Kumo HQ Cooking Catalog, including missing entries discovered during recipe creation.
---

# Catalog Contributor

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

For example, a request for nine missing catalog entries requires nine separately usable assets (one per entry for the selected style), not one image containing nine entries or an illustrated recipe. If the host cannot create separate usable assets, explain the limitation and continue with approved fallbacks. Image generation is an intermediate asset task; after it, continue with JSON validation, approved contribution and the actual editable Playground link. Never present a generated mockup as proof of a working link or contribution.


Read [contribution guide](references/contribution.md). Confirm which ingredient or technique is intended. Check the current catalog for duplicates, aliases and translations before proposing a new stable ID. Prefer improving an existing entry when appropriate.

Prepare metadata and artwork matching the repository's current conventions. Use image generation only if requested and available; accept user-supplied artwork with permission and suitable rights. Metadata-only proposals are acceptable for review but do not reference nonexistent images. Do not fabricate nutrition, translations, video links, licensing or provenance.

Show the proposed entry, artwork, changed paths and public sharing implications. Obtain explicit approval before publishing user content, pushing changes or opening a pull request. Use a branch/fork and PR, not direct main changes. If write access is unavailable, provide a contribution bundle or patch and instructions. Do not claim a PR exists without a returned URL. Return the actual PR URL, number and verified contributed IDs to recipe-creator/recipe-embedder. Unmerged entries are available only as preview artwork through the embed runtime option `pr=<actual number>`; do not claim they are merged. If GitHub write access is unavailable or approval is declined, let recipe-creator use online artwork overrides or emoji instead. Recipe creation must continue independently.
