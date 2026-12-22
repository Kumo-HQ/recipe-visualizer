# Executable helpers

Node.js 22.18+ (native TypeScript stripping), no dependencies or network required. Run from the skill directory:

```sh
node scripts/validate.mjs --strict recipe.json
node scripts/generate-link.mjs recipe.json view=graph graphLayout=timeline
```
Both accept `-` for stdin. Validator prints JSON and exits nonzero on invalid input. Link generator prints URL or exits nonzero with an error. Validation checks the engine's structural rules, not culinary correctness or live catalog availability. Strict mode also fails on unused ingredients and reports action count, ingredient count, used count and zero-duration milestone IDs. Inspect those counts against the source and verify the actual rendered views; a successful validation does not prove that the UI renders.

Maintainers: run `node skills/recipe-creator/scripts/sync-runtime.mjs` from the repository after changing src/schema.ts or src/core.ts. Use `--check` to detect drift. Bundle the entire skill directory. The sync helper is for repository maintenance only.
