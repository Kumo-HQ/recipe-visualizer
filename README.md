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
