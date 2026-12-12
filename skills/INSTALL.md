# Install Recipe Visualizer

The repository is a Git-backed marketplace, not an official public directory listing. It includes two skills and no MCP server.

## Codex / ChatGPT desktop

Add marketplace `Kumo-HQ/recipe-visualizer` using the Plugins Directory marketplace controls or `codex plugin marketplace add Kumo-HQ/recipe-visualizer`. Select Recipe Visualizer in the desktop plugin directory and install. Refresh with `codex plugin marketplace upgrade`. See https://developers.openai.com/plugins/build/plugins.

## Claude Code

Use `/plugin marketplace add Kumo-HQ/recipe-visualizer` then `/plugin install recipe-visualizer@kumo-hq-recipe-visualizer`.

## Other hosts

Copy the complete skill directories into the host's supported skills location. Executable helpers require Node.js 22.18+. Chat-only environments may not support installing plugins or executing scripts. Do not assume installation is available on mobile/web.

## Copyable prompt

Please help me install the Recipe Visualizer plugin from https://github.com/Kumo-HQ/recipe-visualizer using its GitHub marketplace (kumo-hq-recipe-visualizer). Inspect the marketplace and plugin manifests, then use the supported installation method for this AI environment. Ask for any required approval. If plugin installation is unavailable here, explain how I can install it in a supported client or use the two SKILL.md files directly. Do not claim installation succeeded unless verified.

These marketplace manifests are initial compatibility targets; installation must be tested in each client. GitHub main is the source; clients may cache installed copies and require refresh.
