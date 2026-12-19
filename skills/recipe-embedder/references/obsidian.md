# Obsidian (community plugin)

Install [Recipe Visualizer](https://community.obsidian.md/plugins/recipe-visualizer) from Settings → Community plugins → Browse, then enable it. The plugin already bundles the shared engine; do not generate HTML, JavaScript, CSS or a replacement renderer.

## Recommended: external AI + Obsidian MCP

Use an existing trusted Obsidian MCP or authorized vault connector supported by your AI assistant. No separate Recipe Visualizer MCP is required. Give the assistant access only to the intended vault and note, then use the integration prompt from the website.

1. If the recipe is not identified, first ask only which recipe. Once known, identify the intended note. Read the actual note and existing recipe block first.
2. Use the [Quickstart](https://github.com/Kumo-HQ/recipe-visualizer/blob/main/QUICKSTART.md) for new recipes or requested recipe-data changes. Reuse valid existing recipe and display JSON without unnecessary research or artwork generation. Validate against the current engine schemas.
3. Write the fenced block described below using the authorized vault tools. For edits update the exact existing block, changing only requested fields and preserving surrounding Markdown, other recipe data and display preferences.
4. Read back the saved note. If rendering is visible, verify it in Reading view or Live Preview. If the connection is read-only or cannot safely write the note, return the Markdown fence or combined JSON for manual insertion. Never claim a successful write or render without verification.

## Markdown contract (all AI methods)

The block is ordinary Markdown. Use the exact fence language `recipe-visualizer` and a JSON object with separate `recipe` and `display` keys. The existing plugin does the rendering. Example:

````markdown
```recipe-visualizer
{
  "recipe": {
    "title": "Garlic noodles",
    "ingredients": [{"id":"noodles","label":"Noodles","quantity":{"amount":100,"unit":"g"}}],
    "actions": [
      {"id":"cook","label":"Cook noodles","uses":["noodles"],"after":[],"duration":5},
      {"id":"serve","label":"Serve","uses":[],"after":["cook"],"duration":0}
    ],
    "final":"serve"
  },
  "display": {"schemaVersion":"1.0","view":"graph","icons":"all"}
}
```
````

## Manual

1. Export Combined JSON from [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/).
2. In an editable Obsidian note, open the command palette and select **Recipe Visualizer: Import recipe JSON into current note**.
3. Select the exported JSON file or paste it, click Insert recipe, and view in Reading view or Live Preview.

You can also paste a valid fenced block directly into a note. Use **Copy recipe JSON** to export both objects and **Save display settings** to persist changes. No private recipe needs to be uploaded to a public site.

## In-app AI (optional)

Use an installed AI assistant with authorized vault editing capabilities and the same Markdown contract. The Recipe Visualizer plugin does not contain an LLM or grant an AI access to the vault. If the assistant cannot edit the note, use the manual route.
