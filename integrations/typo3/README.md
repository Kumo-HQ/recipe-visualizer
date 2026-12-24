# Recipe Visualizer for TYPO3

A native **Content Element** for a Composer-managed TYPO3 14.3 site using the maintained [Content Blocks extension](https://extensions.typo3.org/extension/content_blocks). Site maintainers install the definition once; editors use the content wizard and normal page publishing without pasting HTML.

## Install and try locally

1. In a development TYPO3 project that already has a site package, install Content Blocks with `composer require friendsoftypo3/content-blocks` (DDEV users: `ddev composer require friendsoftypo3/content-blocks`).
2. Copy `ContentBlocks/ContentElements/recipe-visualizer` from this directory into the site package's own `ContentBlocks/ContentElements/` folder. Run `vendor/bin/typo3 cache:flush` and `vendor/bin/typo3 extension:setup` (or the corresponding `ddev typo3` commands) in development, reviewing schema changes before applying in production.
3. In **Page**, open a page and add a **Recipe Visualizer** content element. Enter a descriptive editor header, a **Recipe JSON URL**, and optional **Display JSON URL**. Preview as a visitor and test two elements with different sources. The header identifies the record in the editor and is not repeated in the visualization.
4. In [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/), export recipe JSON and optional display configuration. Host both on a publicly readable HTTPS server with CORS for the TYPO3 site (or on the same origin). A public GitHub file link also works. Do not include credentials or private data.

The shared Web Component loaded from the latest CDN release checks sources for HTTPS and disallows URL credentials; browser fetches omit credentials and cap each JSON payload at 1 MiB. No server-side source fetching occurs. On restrictive installations, configure a scoped CSP for the jsDelivr module, the actual recipe/config/catalog hosts, and the artwork hosts.

If the element is missing from the content wizard because your site restricts Content Blocks using Site Sets, go to **Sites → Setup → Sets for this Site** and include `kumo-hq/recipe-visualizer`. See [Content Blocks Site Sets](https://docs.typo3.org/p/friendsoftypo3/content-blocks/main/en-us/API/SiteSets/Index.html#backend-visibility).

## Accounts and distribution

No TYPO3.org account, paid plan, or API key is needed to run the local or self-hosted integration. A site developer needs access to the Composer-managed install; editors use their existing backend account. Hosting is separate. This is a site-package integration, not a published TER extension. Optional standalone distribution would require packaging it as an extension before publishing to the TYPO3 Extension Repository and reserving a key under a TYPO3.org account.

Official references: [Content Blocks in site packages](https://docs.typo3.org/m/typo3/tutorial-sitepackage/14.3/en-us/ContentBlocks/Index.html) · [Fluid assets](https://docs.typo3.org/other/typo3/view-helper-reference/14.3/en-us/Global/Asset/Script.html) · [Publish to TER](https://docs.typo3.org/m/typo3/reference-coreapi/main/en-us/ExtensionArchitecture/HowTo/PublishExtension/PublishToTER/Index.html).
