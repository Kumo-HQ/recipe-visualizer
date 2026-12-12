# Recipe Visualizer agent skills

Two canonical provider-independent skills: [recipe-creator](recipe-creator/SKILL.md) and [catalog-contributor](catalog-contributor/SKILL.md). Keep each skill directory intact when distributing. The recipe creator works without write access; catalog contributions are optional and explicitly approved.

These are source skills, not yet marketplace plugin packages. Provider-specific manifests, release automation and executable validation/link helpers can be added later. Keep references synchronized with src/schema.ts, src/core.ts, src/embed-source.ts and the Cooking Catalog. Test in each target host before release.
