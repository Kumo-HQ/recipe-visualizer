=== Recipe Visualizer ===
Contributors: kumohq
Tags: recipes, cooking, block, visualization
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 0.1.0
License: MIT
License URI: https://opensource.org/license/mit/

Interactive recipe dependency graphs, Gantt charts and tables using portable recipe and display JSON.

== Description ==
Insert the Recipe Visualizer block, import a combined JSON file from Playground or paste separate recipe/display JSON, and apply the JSON before saving the post. Change serving counts and view layouts interactively. The shared rendering engine is included locally. No account or external service is required for basic rendering.

= External services =
External artwork is off by default. Enabling the block's explicit external artwork setting makes visitor browsers request public cooking-catalog metadata and images via jsDelivr and GitHub Raw. Custom image URLs in the supplied recipe can request other hosts. The plugin does not intentionally send recipe JSON, telemetry or user identifiers to these services; browsers send normal request metadata and catalog IDs. Disable the option for local rendering with emoji fallback. Technique tutorial links may open external sites when clicked.
Cooking Catalog: https://github.com/Kumo-HQ/cooking-catalog
GitHub privacy: https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement
jsDelivr terms: https://www.jsdelivr.com/terms

== Installation ==
1. Install and activate the plugin.
2. Add the Recipe Visualizer block in the block editor.
3. Import JSON or paste separate recipe and display JSON. Click Apply JSON and save the post.

== Frequently Asked Questions ==
= Can an AI edit the recipe? =
Yes. An authorized editor can update the recipeJSON and displayJSON attributes of the kumo-hq/recipe-visualizer block. Preserve unrelated blocks and validate the two JSON documents. No AI account or public recipe hosting is required by this plugin.

= Can I reuse a block? =
Use [recipe_visualizer post_id="123" index="0"] for the first block in an existing published public post. The index is zero-based. Private and password-protected posts cannot be resolved.

= Where is the source? =
https://github.com/Kumo-HQ/recipe-visualizer/tree/main/integrations/wordpress
Build from the source repo using npm ci and node integrations/wordpress/build.mjs.

== Changelog ==
= 0.1.0 =
Initial development adapter.
