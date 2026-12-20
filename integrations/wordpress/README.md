# Recipe Visualizer WordPress adapter

The block inherits the site's text and background in Auto mode. Use `display.colorScheme` to select `light` or `dark` explicitly.

Development adapter in the core monorepo. A native dynamic Gutenberg block stores `recipeJSON` and `displayJSON` as strings, with an explicit `externalArtwork` flag (off by default). External agents can update these attributes through authorized WordPress editing tools, preserving surrounding post blocks. No private recipe upload or new service is needed.

## Build and try
From the repository root:
```sh
npm ci
npm test
node integrations/wordpress/build.mjs 0.1.0
cd integrations/wordpress/dist
zip -qr recipe-visualizer.zip recipe-visualizer
```
Install the resulting ZIP on a **test** WordPress site via Plugins → Add New → Upload Plugin. Insert the Recipe Visualizer block, import combined JSON from Playground or paste both documents, click Apply JSON, save the post and view it. Use the external artwork toggle only with consent. Use `[recipe_visualizer post_id="123" index="0"]` to reuse a public post's block.

The plugin renders locally; opt-in requests public artwork/metadata and optional custom images from their hosts. Offline rendering uses a runtime clone with local emoji and no technique metadata requests. Saved recipe JSON retains original technique IDs and artwork sources. The plugin does not include a hosted service, LLM or tracker.

## Release workflow
[WordPress plugin workflow](../../.github/workflows/publish-wordpress.yml) automatically builds, tests and publishes a versioned ZIP on main for adapter/engine changes. Versions use the independent `0.1.<workflow run number>` sequence. GitHub releases have `wordpress-v...` tags and are not marked as the repo's latest release. The package includes the core renderer and CSS from the same commit (not a runtime CDN). Existing npm releases and Obsidian dispatch remain independent.

WordPress.org publishing is disabled until approval. Initial submission and real-world testing are still necessary; do not submit an untested ZIP.
1. Create a WordPress.org developer account, complete any required account security setup, test the ZIP, and submit at https://wordpress.org/plugins/developers/add/.
2. Once approved, confirm the assigned SVN slug and directory access. Update the readme contributor to your actual WordPress.org account and provide accurate tested-up-to metadata after testing.
3. Create a GitHub Actions environment named `wordpress-org` and set its `WORDPRESS_SLUG` variable to the approved slug, with `WORDPRESS_USERNAME` and `WORDPRESS_PASSWORD` as environment secrets for SVN deploy access. Do not paste credentials into chat or code.
4. Set the repository Actions variable `WORDPRESS_PUBLISH_ENABLED=true` only when ready, then manually dispatch the workflow. After that eligible main pushes publish automatically.
5. If the directory's optional [release confirmation](https://developer.wordpress.org/plugins/wordpress-org/release-confirmation-emails/) is enabled, complete its required approval; CI cannot bypass it.

The SVN job guards against downgrades and immutable tag reuse. It does not delete old SVN tags. The workflow should be tested against the approved SVN repository before relying on production delivery. Real WordPress editor/frontend tests and plugin review checks are required before marketplace submission.
