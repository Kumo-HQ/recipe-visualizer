# Sanity Studio + Recipe Visualizer

This is a native editable Portable Text object and public frontend serializer, not a Studio marketplace plugin. Editors add a caption/URL preview in Studio. The website renders the full interactive recipe (Graph, Gantt, Table, icons, hover and pinned details).

1. Start with an existing Studio or [install Sanity Studio](https://www.sanity.io/docs/studio/installation). For temporary testing only, the official [accountless project workflow](https://www.sanity.io/docs/getting-started/projects-without-an-account) creates a real public test dataset for 72 hours with `npx sanity@latest new`. Keep its credential and one-use claim URL private.
2. Copy both `schema.mjs` and `render.mjs` into the Studio source. Register `recipeVisualizer` in `schema.types` and add `defineArrayMember({type: 'recipeVisualizer'})` to your existing Portable Text body's array.
3. In Studio, insert **Recipe Visualizer**, enter a caption and public HTTPS recipe JSON URL, optionally a separate display JSON URL. Verify the preview and publish. The sample files in `fixtures/` can be served from any public HTTPS host with CORS; they refer to the public Cooking Catalog, not inline/base64 artwork.
4. Include `WEB_COMPONENT_SCRIPT` once in your website layout, copy `render.mjs` to your frontend, and call `renderRecipe(value)` in the Portable Text custom-type serializer for `recipeVisualizer`. The emitted fragment escapes the caption and source attributes. In React, pass only this adapter's returned fragment to the HTML-insertion API, not raw CMS fields. Retain existing serializers.
5. Preview the published article and test view switching, ingredient/step pictures, hover and pinned details, and mobile overflow. Deploy Studio and frontend separately with your usual hosting.

**Accounts and secrets:** A production Sanity project needs an account and Studio write access. An unclaimed temporary project allows local testing without signup, but expires after 72 hours; hosted Studio deployment and asset uploads require claiming the project. [Free plan](https://www.sanity.io/pricing) limits apply. Public published data can be read without an API token. Private datasets and draft previews require server-side credentials; do not expose private tokens in frontend or recipe attributes. With an unclaimed test project, use local Studio at port 3333 and frontend at 3000, and keep the project token server-side. Set CORS origins where required. No Recipe Visualizer account, key, marketplace review, or renderer hosting.

Hosted recipe/display files must be public HTTPS JSON with CORS; the shared loader caps each at 1 MiB. Verify the adapter with `node --test integrations/sanity/adapter.checks.mjs`. Studio-level validation and the frontend independently enforce HTTPS URLs without credentials; Studio validation alone does not protect API-written data.

## Renderer updates

The default Web Component URL uses the npm `@latest` release through jsDelivr. After adding this updated script once to an existing frontend or embed, future stable renderer updates arrive automatically as CDN/browser caches refresh. To freeze a production deployment at a tested version, replace `@latest` with an exact published npm version. Load only one renderer version per page; the recipe and display JSON do not need to change.
