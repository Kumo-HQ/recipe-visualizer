# Recipe Visualizer for Drupal

A native Drupal block plugin for Block Layout and Layout Builder. Authors select the block and paste a public JSON URL into its settings; they do not paste HTML. The shared Recipe Visualizer Web Component renders on the page.

## Install and configure

1. Copy this `integrations/drupal` directory to `web/modules/custom/recipe_visualizer` (or `modules/custom/recipe_visualizer` below the Drupal document root). This adapter targets Drupal 10.3+ and 11; use an actively supported Drupal release and its required PHP version. On a development site, enable **Recipe Visualizer** from **Extend** (or `drush en recipe_visualizer -y`). Rebuild caches if plugin discovery is stale.
2. In **Structure → Block Layout → Place block**, search for **Recipe Visualizer** and choose a region. Alternatively, in a Layout Builder-enabled page choose **Add block → Media → Recipe Visualizer**. Turn off the block title if your recipe already has a visible heading.
3. Enter the **Recipe JSON URL** and optionally **Display JSON URL**. Both must be absolute public HTTPS URLs without credentials or fragments. Save placement/visibility or the Layout Builder layout, and preview the visitor page on both desktop and mobile.
4. Check that two blocks can render different recipes, that controls and artwork appear, and that an unreachable recipe shows the renderer’s error state. Do not embed private recipes in public pages.

Export recipe JSON and optional display settings in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/). Put them on your existing site or on a static host that allows CORS for your site. Browsers fetch the JSON without credentials. Recipe and display payloads use the shared loader’s 1 MiB cap each. No Drupal backend proxy or API key is involved. If using a restrictive Content Security Policy, allow the jsDelivr renderer module (using @latest) in `script-src`, the JSON and catalog hosts in `connect-src`, and the artwork hosts in `img-src` as appropriate for your recipe; do not relax CSP site-wide to make one embed work.

## Accounts and distribution

- **Install/test:** Local PHP + Drupal and a Drupal site account with permissions to enable modules and place blocks. No separate Drupal.org account, API key, subscription or paid service is needed for a local install. Hosted sites may charge separately or restrict custom modules.
- **Distribute:** Keep using the GitHub repository/custom install, or choose to create a contributed-project release on Drupal.org. That optional route needs a Drupal.org maintainer account and the project to follow its current publishing and licensing requirements; this module is not listed there.

Official references: [Block module](https://www.drupal.org/docs/core-modules-and-themes/core-modules/block-module) · [Layout Builder](https://www.drupal.org/docs/8/core/modules/layout-builder) · [Create a Drupal.org project](https://www.drupal.org/docs/develop/managing-a-drupalorg-theme-module-or-distribution-project/creating-a-new-project/how-to-create-a-new-project).
