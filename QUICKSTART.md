# Recipe Visualizer — use directly with AI

## Conversation entry gate

If the user supplies only the setup prompt or asks to start without identifying a recipe, your first response must be ONLY a short question such as "What recipe would you like to visualize? You can paste a recipe, share a link, or name a dish." STOP and wait. Do not ask about servings, artwork, nutrition, tutorials or contributions until a recipe is identified. If the initial message already includes an identifiable recipe, skip this gate and proceed to discovery. For an existing recipe, preserve its contents unless the user requests changes.

## Image tool failure and retry

Distinguish a tool error from a successfully generated image that fails visual quality checks. For a transient technical failure, retry the same single-asset request once if the host allows it; if it fails again, report the failure and continue with other assets or approved fallbacks. For an actual returned asset with unwanted shadows, collage, or wrong subject, retry with a clearer single-subject canonical prompt, at most twice per asset. Never claim an image was rejected by inspection unless you actually inspected it. If the tool explicitly refuses on safety or policy grounds, do not retry to evade the refusal; use an allowed alternative or omit that asset. Do not invent the reason for an opaque tool failure. If the host ends the turn after image generation or requires user interaction, explain the next step when possible and resume from the missing asset on the next turn; do not promise autonomous background retries. Preserve successful assets and do not restart the entire batch. Continue to validated JSON and selected delivery with approved fallbacks when retries are exhausted.


## Select artwork style and use exact catalog prompts

When custom artwork is requested, discover the currently available styles from the Cooking Catalog style definitions. If multiple styles are available and the user has not chosen one, ask which style they prefer during customization, before generating images. If only one is available, use it without another question. Preserve the selected style throughout the recipe unless the user requests a change.

For each missing asset, retrieve the actual canonical generation prompt for the selected style and asset kind. Prefer an applicable subject-specific catalog prompt if one exists; otherwise use the style's ingredient or technique template. Substitute only the required subject and description placeholders. Do not rewrite, summarize, embellish or append the full recipe, recipe title, visualization instructions, nutrition data, PR instructions or other subjects to the image request. State the exact populated single-icon prompt visibly before invoking the image tool when the host permits. Generate only that asset, then inspect and continue according to the sequential workflow. If the host does not expose control over the exact image prompt, do not claim exact prompt submission; explain the limitation and use the supported single-subject workflow. Never invent available styles or prompt templates.

## Sequential artwork execution (mandatory)

Maintain a queue of missing ingredient and technique assets. Generate exactly ONE icon per image-tool call (request one output, not a batch). Do not issue parallel image-generation calls or send the entire missing-assets list to the image model. Use the canonical template populated only with the current subject. Inspect the returned icon, save or record its actual usable file, and mark its status before moving to the next subject. Apply the bounded retry rules to that asset only. If the tool fails, record the actual error when available; never infer that batching caused a rejection or retry an explicit safety refusal. If the host requires another user turn, retain the queue and resume at the next unfinished asset rather than restarting or asking for approval again. Continue independent metadata research, approved draft PR creation and recipe delivery even if artwork remains incomplete. Never claim that sequential generation guarantees tool acceptance.

## NON-NEGOTIABLE: image tools produce assets, never the recipe visualization

In this workflow "generate customized images", "artwork", "icons", or "both" means generate **individual reusable catalog assets** for the selected ingredient and/or cooking technique IDs. It NEVER means generate a picture of the recipe, a finished dish cover, a recipe card, infographic, graph, table, screenshot, dashboard, UI mockup, nutrition panel, video thumbnail, or simulated Playground. Do not send the full recipe, UI layout, nutrition facts, instructions list, or application screenshot as an image-generation prompt. The actual recipe visualization must be rendered by the Recipe Visualizer engine from validated JSON, not by an image model.

Before calling any image tool:
1. Resolve the current Cooking Catalog and list the exact missing ingredient/technique IDs and subjects. Reuse existing artwork. Obtain user approval for missing artwork and separately for public contribution; do not repeat approval already granted.
2. Read the actual catalog style definitions and per-kind prompt templates from https://github.com/Kumo-HQ/cooking-catalog (styles/ and prompts/<style>/). Use those templates as the source of truth. For cute-cel read https://github.com/Kumo-HQ/cooking-catalog/blob/main/prompts/cute-cel/openai.json directly; use prompt for ingredients and techniquePrompt for techniques. Match existing catalog reference icons. No external cast, ground, contact or drop shadows; shading stays inside the outline. Reject shadowed assets. Historical source sheets are provenance, not generation instructions. If inaccessible, disclose it; do not claim catalog compliance.
3. Create one asset per subject per style. Each image tool request must describe ONLY that single subject, with no recipe title, text, labels, numbers, interface elements, collage, or other icons. Use separate outputs/calls for different subjects. Do not generate a contact sheet or crop icons out of a recipe screenshot.
4. Inspect each returned asset. Reject and regenerate any composite recipe image or multi-subject sheet. A valid asset is a standalone centered icon with transparent background and consistent catalog padding/style. Convert to the catalog-required 512 × 512 transparent WebP when tools permit; verify actual bytes, alpha, dimensions and format. Do not invent files or claim conversion if unavailable.
5. Map each verified asset to its own ingredient or technique entry. For approved contributions follow catalog-contributor, including metadata and actual image files; use actual PR numbers in the Playground URL. If unable to attach or publish files, report that limitation and offer approved stable online equivalents or private delivery. Do not replace the requested interactive output with an image.

Illustrative single-asset prompts (adapt to the actual catalog templates):
- Ingredient: "One isolated dried astragalus root ingredient icon, showing a few recognizable root slices as one centered subject, cute-cel catalog style, bold black outlines, internal cel shading only, no external shadows, transparent background, square composition, no text, no other ingredients, no recipe or UI."
- Technique: "One isolated cooking technique icon depicting blanching, a pot of boiling water with a small food item being briefly immersed, cute-cel catalog style, centered square composition, transparent background, no text, no recipe steps, no interface."

For example, a request for nine missing catalog entries requires nine separately usable assets (one per entry for the selected style), not one image containing nine entries or an illustrated recipe. If the host cannot create separate usable assets, explain the limitation and continue with approved fallbacks. Image generation is an intermediate asset task; after it, continue with JSON validation, approved contribution and the actual selected interactive output. Never present a generated mockup as proof of a working link or contribution.


No installation or account is required. These instructions are for chat-only assistants as well as coding agents.

## Required discovery turn (before generating JSON)

Treat a request to create a recipe as a conversation, not an immediate serialization task. Before generating recipe JSON, images, code, or a visualization link, identify unanswered preferences and ask a concise batch of relevant questions, then STOP and wait for the user's reply. Do not include a provisional JSON payload or generate a link in that same turn.

- Cooking intent: confirm the dish or source recipe, serving count (or generic recipe), dietary restrictions, available ingredients/equipment, and time or difficulty constraints where relevant. Preserve supplied facts; do not ask for details already given.
- Visual preferences: explicitly ask whether icons should appear on ingredients, cooking steps, both, or neither.
- Artwork: if icons are wanted, ask whether to use catalog only, generate missing individual icons, or find suitable reusable online images; offer only available capabilities. Ask whether online search is an acceptable fallback if generated images cannot be displayed. Public catalog contribution requires separate explicit approval.
- Delivery: Ask whether the user wants an interactive HTML file (recommended for AI chat), portable recipe JSON, editable Playground link, read-only Embed link, or a combination. Default to HTML when file creation is available; use JSON otherwise. URL links are optional lightweight sharing for short recipes. Preserve verified artwork and PR references across outputs.

Ask the most useful unanswered questions together in natural language, not a long mandatory questionnaire. For a simple recipe, servings/constraints and the two artwork questions are usually sufficient. Accept partial answers, follow up only for material missing decisions, and allow the user to explicitly delegate defaults or request immediate generation. If all relevant preferences are already known, or the user explicitly requests no questions, proceed without redundant confirmation. For converting existing JSON or editing a narrow detail, preserve existing choices and ask only about the requested change. Never treat silence as consent to generate/search custom artwork or publish it.

After the user replies, resolve catalog entries, obtain any remaining artwork permissions, perform the approved artwork work, then create and validate the JSON and deliver the selected format. Do not skip discovery merely because JSON can be generated from the initial dish name.

## Create a recipe
Ask what the user wants to cook if no recipe is supplied. Preserve language, quantities and intent; label estimated durations. Read the [recipe format](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/recipe-format.md) and [catalog guidance](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/catalog.md). Never invent catalog IDs. Ask permission before generating or searching for custom artwork; never publish without separate approval.

Use schemaVersion "1.0", title, ingredients, actions and final. Ingredients have unique id and label; optional quantity may be a string or structured amount/unit/scaling. Actions have unique id, label, after (predecessor IDs), uses (direct ingredient IDs), and duration (nonnegative minutes). Every action must reach the single final action; no cycles, duplicate IDs or unknown references. Model independent preparation in parallel. Keep display settings out of recipe data. For adjustable servings use {"mode":"adjustable","base":2} with the actual base quantity.

## Artwork preferences — ask before final delivery

Unless already specified, ask the user in one concise question: "Would you like icons for ingredients, cooking steps, both, or neither? For missing icons, should I generate custom artwork, find suitable online images, or use catalog artwork only?" Offer generation only when the host supports it; offer online search when available. Do not silently choose a graph-only or text-only result. Respect explicit preferences and do not ask again when answered. If the user chooses neither, skip artwork work. Set the existing recipe iconMode to ingredients, steps, all, or none accordingly so the Playground honors the choice.

Resolve existing catalog artwork first for the requested placements. Identify missing items in a batch. When generation is approved and available, actually generate individual ingredient/technique icons (not a full recipe infographic), matching the catalog style. If generation is unavailable or generated files cannot be displayed in Playground, ask whether to find equivalent online artwork unless the user already approved that fallback. Use verified, reusable, stable direct HTTPS images with required attribution, matching the exact ingredient or technique. Never invent URLs or claim an image is visible without evidence.

Ask separately whether the user wants to contribute missing artwork to the public Cooking Catalog; only use authenticated contribution tools after explicit approval. On success preserve actual PR numbers in the Playground link. Otherwise use browser-accessible custom image overrides where possible. Private generated attachments are not automatically accessible to the website; offer private interactive HTML when supported, or explain the limitation and offer approved online equivalents, emoji or text. Do not publish private files merely to obtain a URL.

Before delivery, summarize which artwork is included and which is unavailable. Deliver the selected HTML, JSON, Playground or Embed output, with image overrides and verified PR references intact. Ask about a preferred visualization view only if it matters; the user can switch views in Playground.

## Deliver an interactive visualization

For HTML delivery, create an actual downloadable HTML file using the official renderer and embedded validated recipe JSON, following the [HTML reference](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/local-html.md). Use a published, verified npm release via CDN when available; until then use the official hosted ES module. Never invent a package version. HTML and JSON delivery do not require encoding the recipe in a URL. The link instructions below apply only when links are selected.
Read the [sharing reference](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/sharing.md). Deliver clickable links in the selected format: **Open in Playground**, **Open Embed**, or both. If Node.js 22.18+ and the repository are available, run the official validation and link helpers (pass `target=playground` to generate-link.mjs) as described in the [creator](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/SKILL.md) and [embedder](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/SKILL.md) skills.

Alternatively, with Python execution available, after checking the schema and graph, encode the actual recipe object:
```python
import json, gzip, base64
raw = json.dumps(recipe, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
assert len(raw) <= 1048576
payload = base64.urlsafe_b64encode(gzip.compress(raw)).decode("ascii").rstrip("=")
assert json.loads(gzip.decompress(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))) == recipe
url = "https://kumo-hq.github.io/recipe-visualizer/playground/?view=graph&graphLayout=compact#recipe=" + payload
assert len(url) <= 8192
print(url)
```
Return the actual selected URL(s) as clickable Markdown links labeled Open in Playground and/or Open Embed. For Embed use the /embed/ route with the same validated payload and query options; for both generate both URLs and check each length. Preserve verified catalog PR numbers in the query (`pr=42` is an example only) and ingredient/action image overrides (`image: {"source":"url","value":"https://..."}`). Custom images must be accessible to the browser; private chat attachments and sandbox paths are not public image URLs. Do not upload without permission. For private or large images offer private HTML or JSON with accessible image references instead. Do not guess encoded payloads or claim browser rendering or runtime validation unless performed. Inline links contain the recipe data; exclude secrets. If execution or encoding is unavailable, the URL is too long, or validation fails, provide compatible JSON (prefer a downloadable file when possible) and the [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) for import. Do not substitute a generated infographic. If repository access is unavailable, disclose that and avoid claiming full schema compatibility.

For persistent installation see [INSTALL.md](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/INSTALL.md).

## Research nutrition and technique tutorials

During discovery ask whether the user wants nutrition and educational technique videos, unless already specified. Recommend both when relevant. When approved, actively research them rather than merely leaving optional fields empty.

- Nutrition: prefer USDA FoodData Central (https://fdc.nal.usda.gov/), Health Canada's Canadian Nutrient File (https://food-nutrition.canada.ca/cnf-fce/), or another authoritative national food composition database; use manufacturer nutrition labels for exact branded products. Match species, edible portion, preparation state and measurement basis. For uncommon herbs use credible food composition research when available; do not substitute unrelated foods or invent values. Store verified values in the recipe ingredient nutrition object using basis {amount,unit} (g or ml), energyKcal, proteinG, fatG, carbohydrateG and source (actual reference URL). Omit unavailable values and explain gaps. Do not present ingredient nutrition as measured finished-dish nutrition.
- Technique videos: actively search YouTube for a short, relevant educational tutorial for each missing or newly contributed technique, preferably from reputable culinary educators, chefs or established cooking channels. Verify actual video URL, title, channel and relevance to the generic technique; prefer clear demonstrations over full unrelated recipes. Check existing catalog media first and avoid duplicates. Use the catalog's actual media schema and verified URLs in the technique metadata. If no suitable video can be verified, omit it and report the gap.
- For approved catalog PRs, include artwork, verified metadata and technique media together where available. Include nutrition source links and research findings in the PR description when relevant, but do not add nutrition fields to catalog metadata unless the catalog schema explicitly supports them. Keep structured nutrition in recipe JSON under the current architecture. Never fabricate source links, video IDs, nutrition values or PRs. Report what was found and what remains unavailable; lack of a source should not block delivery of the recipe.

## Incremental contributions — do not block on artwork

Once the user has explicitly approved public contribution within the agreed scope, retain that approval across retries and subsequent commits. Do not repeatedly ask for the same permission. Ask again only if the publication scope materially changes.

Artwork generation, metadata research, nutrition references, tutorial research, and recipe delivery are independent workstreams. Do not wait for every image to pass quality checks before starting the other work. With authenticated GitHub write access and approval, prepare a branch and open a draft PR as soon as there is a meaningful, valid contribution (for example verified metadata or tutorial links). Metadata-only entries are acceptable if permitted by the current catalog rules. Never reference missing image files or commit invalid artwork, fabricated data, or placeholders masquerading as finished assets. Keep index and metadata consistent with the actual files.

Add successful artwork and research incrementally to the same branch/PR. Track missing assets and research gaps in the PR description. Keep the PR draft until required checks and review are complete; do not merge without authorization. If draft PR creation is unavailable, use an explicitly labeled incomplete PR only if supported by repository rules, otherwise retain the branch and report the limitation. Return the actual PR URL and number immediately when available. Do not claim a PR exists until GitHub confirms it.

If image generation fails or exhausts the bounded retries, continue with completed assets, metadata and approved alternatives. Do not hold the entire recipe or contribution hostage to a missing icon. Deliver the selected Playground and/or Embed link with verified PR references and clearly identify which artwork is still missing. If GitHub access fails, report the actual error and continue with the recipe; do not claim a permission blocker without evidence.

## Delivery choice
During customization, unless already specified, ask: Would you like an editable Playground link, a read-only interactive Embed link, or both? Respect the selection; both links must encode the same validated recipe and preserve identical verified PR references, artwork overrides and relevant view settings. If the user delegates the choice, default to Playground. Do not ask again at delivery.

For approved contributions, inspect authenticated connector capabilities before uploads. Use supported GitHub connector operations first; do not require CLI. Never send binary WebP or its base64 representation through a text-only file writer. If binary upload is unsupported, use an available authorized binary-capable method or deliver actual files separately, create a valid metadata draft PR where permitted, and continue recipe delivery.
