# Recipe format 1.0

Canonical implementation: https://github.com/Kumo-HQ/recipe-visualizer/blob/main/src/schema.ts and src/core.ts. Consult these when the format changes.

Required root fields: title (nonempty string), ingredients (array), actions (array), final (action ID). Set schemaVersion to "1.0". Optional locale is a language tag. Servings: {"mode":"generic"} or {"mode":"adjustable","base":2} with positive finite base.

Ingredient: unique id, label, optional quantity, catalogId, translations, image, nutrition. Quantity is a nonempty string, {"amount":2,"unit":"pc","scaling":"linear"} (nonnegative finite amount, nonempty unit, scaling linear or fixed), or {"text":"to taste","scaling":"none"}. Numeric quantities scale by default for adjustable recipes; strings and qualitative quantities do not. Preserve units and do not invent amounts or nutrition.

Action: unique id, label, after (array of predecessor action IDs), uses (array of ingredient IDs directly introduced), duration (finite nonnegative minutes), optional note, instructions, techniques (array of verified catalog IDs), image. Arrays of IDs must contain no duplicates. Use short stable IDs. All actions must lead to the single final action; no cycles, unknown references or disconnected actions. Use a zero-minute final serving/assembly milestone when appropriate. Ingredients flow through predecessors automatically; do not repeat inherited ingredients unnecessarily. Ensure every intended ingredient is used. Independent steps need not depend on each other. The engine schedules latest starts relative to completion; do not invent timestamps.

**Overnight rest:** Add `"rest":{"kind":"overnight","label":"Refrigerate overnight"}` on the rest action. Set `duration: 0` when the source gives no exact time; this is a passive break, not a zero-minute milestone. If the source says **at least 8 hours**, add `"minMinutes":480` inside `rest`, keeping `duration:0`. If the source gives an exact time, set `duration` to those minutes and omit `minMinutes`. Do not turn “overnight” into a made-up hour count. Put the rest in the same dependency chain as any other action, so using the chilled mixture depends on the rest. Leave unrelated prep parallel. The Graph, Gantt, and Table show the overnight break without making it take up hours of screen space; elapsed times aren’t implied by collapsed positions.


Image configuration: source catalog, emoji, url or none; optional value, style, fallback (emoji or none). For emoji or URL supply value. Use source none to explicitly suppress artwork. Existing optional theme, iconMode, showIcons, ingredientImages and ingredientDetails fields are supported; do not add new presentation fields to recipe JSON. View/layout belong to runtime options.

Example:
```json
{"schemaVersion":"1.0","title":"Scrambled eggs","servings":{"mode":"adjustable","base":1},"ingredients":[{"id":"eggs","label":"Eggs","catalogId":"egg","quantity":{"amount":2,"unit":"pc"}}],"actions":[{"id":"whisk","label":"Whisk eggs","after":[],"uses":["eggs"],"duration":1,"techniques":["whisk"]},{"id":"cook","label":"Cook gently until set","after":["whisk"],"uses":[],"duration":4}],"final":"cook"}
```

## Separate display JSON (schema 1.0)

When the verified published renderer exports `validateDisplay` and `mountRecipeControls`, prefer a separate display document for presentation: `{"schemaVersion":"1.0","view":"graph","graphLayout":"compact","icons":"all","theme":{"preset":"forest"},"artworkStyle":"cute-cel","controls":{"viewSwitcher":true,"servingControl":true,"themeSwitcher":true}}`. Set icon visibility, layout, theme, catalog artwork style and nutrition visibility in this document, rather than changing the recipe's semantic JSON. Preserve per-item custom image references. Pass `createRecipeController(recipe, display)`, optionally use `mountRecipeControls(toolbar, controller)`, and deliver/export both JSON documents if requested. For URLs use `makeEmbedUrl(base, {recipe}, options, display)` or separate public `src` and `displaySrc` URLs. Old recipe-level display fields and old links remain supported. For an older published renderer without the new exports, retain the legacy instructions below and disclose the fallback; never invent a package version.
