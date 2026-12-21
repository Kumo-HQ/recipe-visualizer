# Sanity Studio + Recipe Visualizer

This is an editable Portable Text block and frontend adapter, not a Studio marketplace plugin. Editors add a compact caption/URL preview; the public site renders the actual interactive recipe.

1. Sign in to [Sanity](https://www.sanity.io/docs/studio/installation), create or select a project/dataset and set up Studio locally. Add `schema.mjs` to the Studio source and register `recipeVisualizer` in `schema.types`.
2. In the existing Portable Text body's array, add `defineArrayMember({type: 'recipeVisualizer'})` alongside your existing text/other members. In Studio, insert **Recipe Visualizer**, enter a caption and browser-readable public HTTPS recipe JSON URL, and optionally enter a separate display JSON URL. The preview shows the caption and source before you publish the document.
3. Include `WEB_COMPONENT_SCRIPT` once in your website layout and call `renderRecipe(value)` from `render.mjs` in the app's Portable Text custom-type serializer for `recipeVisualizer`. The emitted fragment escapes the caption and source attributes. In a React app, only pass the adapter's returned fragment to the HTML-insertion API, not raw CMS fields. Keep the existing serializers and load the script once even with multiple recipes.
4. Preview the draft before publishing, then deploy the Studio and separately deploy the frontend using your usual hosting. Check Graph, Table, and mobile overflow.

**Accounts and secrets:** A Sanity account/project and Studio write access. [Free](https://www.sanity.io/pricing) supports public datasets within quota. Public published data doesn't need an API token; private datasets or draft preview need your site's server-side read credentials. Don't put private tokens in recipe attributes. Set allowed CORS origins when your frontend reads Sanity directly. No Recipe Visualizer key, Sanity marketplace review, or additional renderer hosting.

Hosted recipe/display files must be public HTTPS JSON with CORS, not private CMS data; the shared loader caps each at 1 MiB. Verify locally with `node --test integrations/sanity/adapter.checks.mjs`. The tests target the frontend adapter, not a logged-in Studio.
