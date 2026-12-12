# Recipe Visualizer — use directly with AI

No installation or account is required. These instructions are for chat-only assistants as well as coding agents.

## Create a recipe
Ask what the user wants to cook if no recipe is supplied. Preserve language, quantities and intent; label estimated durations. Read the [recipe format](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/recipe-format.md) and [catalog guidance](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/catalog.md). Never invent catalog IDs. Ask permission before generating or searching for custom artwork; never publish without separate approval.

Use schemaVersion "1.0", title, ingredients, actions and final. Ingredients have unique id and label; optional quantity may be a string or structured amount/unit/scaling. Actions have unique id, label, after (predecessor IDs), uses (direct ingredient IDs), and duration (nonnegative minutes). Every action must reach the single final action; no cycles, duplicate IDs or unknown references. Model independent preparation in parallel. Keep display settings out of recipe data. For adjustable servings use {"mode":"adjustable","base":2} with the actual base quantity.

## Artwork preferences — ask before final delivery

Unless already specified, ask the user in one concise question: "Would you like icons for ingredients, cooking steps, both, or neither? For missing icons, should I generate custom artwork, find suitable online images, or use catalog artwork only?" Offer generation only when the host supports it; offer online search when available. Do not silently choose a graph-only or text-only result. Respect explicit preferences and do not ask again when answered. If the user chooses neither, skip artwork work. Set the existing recipe iconMode to ingredients, steps, all, or none accordingly so the Playground honors the choice.

Resolve existing catalog artwork first for the requested placements. Identify missing items in a batch. When generation is approved and available, actually generate individual ingredient/technique icons (not a full recipe infographic), matching the catalog style. If generation is unavailable or generated files cannot be displayed in Playground, ask whether to find equivalent online artwork unless the user already approved that fallback. Use verified, reusable, stable direct HTTPS images with required attribution, matching the exact ingredient or technique. Never invent URLs or claim an image is visible without evidence.

Ask separately whether the user wants to contribute missing artwork to the public Cooking Catalog; only use authenticated contribution tools after explicit approval. On success preserve actual PR numbers in the Playground link. Otherwise use browser-accessible custom image overrides where possible. Private generated attachments are not automatically accessible to the website; offer private interactive HTML when supported, or explain the limitation and offer approved online equivalents, emoji or text. Do not publish private files merely to obtain a URL.

Before delivery, summarize which artwork is included and which is unavailable. Prefer an editable Open in Playground link for new recipes, with image overrides and verified PR references intact. Ask about a preferred visualization view only if it matters; the user can switch views in Playground.

## Deliver an interactive visualization
Read the [sharing reference](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/references/sharing.md). Prefer a clickable **Open in Playground** link for newly generated recipes; use the embed viewer for read-only sharing. If Node.js 22.18+ and the repository are available, run the official validation and link helpers (pass `target=playground` to generate-link.mjs) as described in the [creator](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/SKILL.md) and [embedder](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-embedder/SKILL.md) skills.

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
Return the actual URL as a clickable Markdown link labeled Open in Playground. Preserve verified catalog PR numbers in the query (`pr=42` is an example only) and ingredient/action image overrides (`image: {"source":"url","value":"https://..."}`). Custom images must be accessible to the browser; private chat attachments and sandbox paths are not public image URLs. Do not upload without permission. For private or large images offer private HTML or JSON with accessible image references instead. Do not guess encoded payloads or claim browser rendering or runtime validation unless performed. Inline links contain the recipe data; exclude secrets. If execution or encoding is unavailable, the URL is too long, or validation fails, provide compatible JSON (prefer a downloadable file when possible) and the [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) for import. Do not substitute a generated infographic. If repository access is unavailable, disclose that and avoid claiming full schema compatibility.

For persistent installation see [INSTALL.md](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/INSTALL.md).
