# Recipe Visualizer — use directly with AI

No installation or account is required. These instructions are for chat-only assistants as well as coding agents.

## Create a recipe
Ask what the user wants to cook if no recipe is supplied. Preserve language, quantities and intent; label estimated durations. Read the [recipe format](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/recipe-format.md) and [catalog guidance](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/skills/recipe-creator/references/catalog.md). Never invent catalog IDs. Ask permission before generating or searching for custom artwork; never publish without separate approval.

Use schemaVersion "1.0", title, ingredients, actions and final. Ingredients have unique id and label; optional quantity may be a string or structured amount/unit/scaling. Actions have unique id, label, after (predecessor IDs), uses (direct ingredient IDs), and duration (nonnegative minutes). Every action must reach the single final action; no cycles, duplicate IDs or unknown references. Model independent preparation in parallel. Keep display settings out of recipe data. For adjustable servings use {"mode":"adjustable","base":2} with the actual base quantity.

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
