# WordPress (development adapter)

The native WordPress adapter is in development. See [source and testing instructions](../../../integrations/wordpress/README.md). Do not claim that it is listed in the WordPress.org directory until verified.

## Authorized AI editing

Use the user's existing authorized WordPress MCP or content editing tools. Inspect the available operations and exact target post first; never invent connector tools. If the recipe is not identified, ask which recipe first. Read current blocks before changing any content. Do not publish or overwrite a post without the user's authorization.

The installed Recipe Visualizer plugin registers a dynamic Gutenberg block named `kumo-hq/recipe-visualizer`. Its attributes are:

- `recipeJSON`: serialized, validated recipe JSON object.
- `displayJSON`: serialized, validated display JSON object (default `{}`).
- `externalArtwork`: boolean, off by default. Enable only if the user accepts external catalog and artwork requests.

Use ordinary WordPress block editing capabilities or preserve the correct block comment syntax and WordPress block serialization escaping. For edits locate the existing block, update only the requested attributes, and preserve other blocks and content. Reuse existing valid JSON; follow [Quickstart](../../../QUICKSTART.md) only for new recipes or requested recipe-data changes. Never generate a new JavaScript renderer, HTML page or iframe in place of the installed native block.

Read the saved post/block back and verify the actual preview when possible. If the connector cannot edit blocks or the plugin is absent, provide validated combined JSON and manual instructions without claiming installation or successful rendering.

## Manual

Install the plugin ZIP on a test site first. Add the Recipe Visualizer block, import the Combined JSON file from Playground or paste the separate documents, click Apply JSON, and save the post. The visualizer mounts its locally bundled engine. Use the optional external artwork toggle only with explicit consent. Without it, the offline projection hides external artwork and technique metadata requests but keeps the source JSON intact.

Use the shortcode `[recipe_visualizer post_id="123" index="0"]` to reference a block from a published public post (zero-based index); private/password-protected posts are not exposed.
