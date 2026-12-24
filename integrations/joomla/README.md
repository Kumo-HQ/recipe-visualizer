# Recipe Visualizer for Joomla

A native Joomla site module. Editors configure a public JSON source in the module form, then place it in a template position or in an article with Joomla's built-in Load Modules plugin. No HTML or scripts to paste into an editor.

## Package and install

1. From this directory, run `zip -r mod_recipe_visualizer.zip mod_recipe_visualizer.xml LICENSE services src tmpl`. The manifest must be at the ZIP root. On a Joomla 5.4 or 6.x test site, sign in as an administrator and open **System → Install → Extensions**. Upload the ZIP.
2. Open **Content → Site Modules**, create/open **Recipe Visualizer**, and set **Recipe JSON URL** and optional **Display JSON URL**. Use absolute public HTTPS URLs without credentials or fragments. Set visibility/menu assignment and choose a real template position, or use an unpublished-in-template position and Joomla's **Content - Load Modules** plugin to insert the published module by ID in an article (the editor's Module button or `{loadmoduleid 123}`). Replace `123` with the actual module ID.
3. Preview the page on desktop and mobile. Confirm the recipe, controls and catalog images load. Place two differently configured instances to verify they stay independent; Joomla loads the shared viewer module as one named asset.

Export the JSON in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/). Use static hosting with CORS or same-origin HTTPS hosting. No recipe is fetched or stored by Joomla's backend; the shared browser renderer fetches sources without credentials and caps each JSON payload at 1 MiB. Do not use private data or secrets in source links. For a restrictive Content Security Policy, scope any permissions to the jsDelivr renderer (using @latest) (`script-src`), the actual JSON and catalog hosts (`connect-src`), and the actual artwork hosts (`img-src`).

## Accounts and distribution

- **Install/test:** A local or self-hosted Joomla site with the PHP/database requirements for its version; use its administrator account. No Joomla.org login, API key, paid plan or marketplace account is required to install the ZIP. Hosting is separate.
- **Distribute:** Share a ZIP directly without a directory listing. An optional Joomla Extensions Directory submission requires a JED profile, listing materials and review. This prototype is MIT-licensed; verify and satisfy the JED's GPL package, licensing and submission requirements before listing. It has not been submitted.

Official references: [Joomla module tutorial](https://manual.joomla.org/docs/5.4/building-extensions/modules/module-development-tutorial/) · [Technical requirements](https://manual.joomla.org/docs/next/get-started/technical-requirements/) · [JED submission](https://extensions.joomla.org/support/knowledgebase/for-jed-developers/submitting-an-extension/) · [JED GPL requirements](https://extensions.joomla.org/support/knowledgebase/submission-requirements/the-gpl-the-jed/).
