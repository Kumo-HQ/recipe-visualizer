<img src="public/brand-tile.svg" width="96" alt="Recipe Visualizer Organic Graph">

# Recipe Visualizer

Framework-independent recipe visualization from semantic JSON. Initial targets: ingredient timeline table and ELK.js dependency graph. React and Storybook are demo-only; Lit provides a portable Web Component. The portable npm package is built from the library entry point; see [release workflow setup](.github/workflows/README.md) for publishing.

## Design
- Schedule backwards from final serving action.
- Distinguish direct ingredient inputs from inherited ingredients.
- Keep ingredient flow continuous and derive ordering from merge hierarchy.
- All ingredient nodes at top; final dish at bottom; orthogonal obstacle-aware edges.
- Keep layout coordinates out of recipe JSON.

## Status
Initial development; recipe examples are illustrative until verified.

## Public cooking catalog

The default npm renderer automatically loads the public [cooking-catalog](https://github.com/Kumo-HQ/cooking-catalog) index when mounted. Catalog artwork uses jsDelivr first and retries raw GitHub on failure; if both fail, ingredient artwork falls back to an emoji (unless disabled). Built-in ingredient metadata remains available offline. No catalog URL or credentials are required from consumers. For low-level rendering APIs, call `await loadPublicCatalog(recipe)` before rendering to refresh catalog entries. Custom URL artwork is not rewritten.

Cooking-technique artwork can load directly from the public catalog’s canonical WebP paths even when catalog JSON requests are unavailable. Step and ingredient artwork both retry the mirror and fall back to emoji unless disabled. Technique descriptions and video links still require metadata access.
