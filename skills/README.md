# Recipe Visualizer agent skills

Three provider-independent skills installed through the same plugin:

- [recipe-creator](recipe-creator/SKILL.md): create and validate portable recipe JSON.
- [recipe-embedder](recipe-embedder/SKILL.md): generate interactive links and iframe embeds; use after recipe creation by default.
- [catalog-contributor](catalog-contributor/SKILL.md): optional, explicitly approved catalog contributions.

Keep each skill directory intact when distributing. See [installation](INSTALL.md). Keep bundled runtimes synchronized with the canonical engine. Test installation in each target host.
