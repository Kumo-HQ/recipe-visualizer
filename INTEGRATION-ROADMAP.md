# Integration roadmap

Goal: make Recipe Visualizer directly usable in popular note-taking, publishing, commerce and developer tools. Keep the recipe and display JSON contracts independent; use one renderer. Prefer a native plugin where discoverability or native editing matters, otherwise provide a tested HTML/URL embed or web-component guide. Every integration must provide an AI workflow (existing MCP/authorized editing tools where possible) and a manual import route. Do not require a public Recipe Visualizer MCP or store private recipes on public infrastructure.

## Delivery roadmap

| Integration | Delivery | Status | Continuous delivery |
| --- | --- | --- | --- |
| npm | Shared engine, coding-agent guide | Published | Existing npm OIDC trusted publishing |
| AI agents | Quickstart, skills, HTML, JSON | Available | GitHub Pages / repository updates |
| Web embeds | Direct link / iframe | Available | GitHub Pages |
| AFFiNE | Existing private adapter | Existing | Private deployment pipeline; no public marketplace dependency |
| Notion | Official bundled HTML, MCP and manual | Guide available; validate live workspace | GitHub Pages template/guide |
| Obsidian | Native plugin, Markdown JSON, MCP and manual | Published | Existing adapter GitHub release workflow; catalog review rules apply |
| WordPress | Native Gutenberg plugin, JSON import, shortcode, AI editing | First adapter under development | Automated ZIP and GitHub release; WordPress.org SVN after initial approval and deployment setup |
| Universal web component | Framework-independent custom element | Planned | npm and Pages; validate framework compatibility |
| Ghost | HTML card, existing engine | Planned | Pages guide and embed/template; no separate plugin initially |
| Wix | HTTPS embed, later App Market if valuable | Planned | Pages guide; marketplace automation only if supported/approved |
| Squarespace | Code blocks (eligible plans) | Planned | Pages guide; no separate plugin initially |
| Webflow | Custom HTML/JS embed | Planned | Pages guide; marketplace later if valuable |
| Shopify | Native theme app extension, later ingredient-to-product mapping/cart | Planned | Shopify CLI deploy after app setup/review; web backend separately if needed |
| Additional note-taking/productivity tools | Evaluate user demand, platform capabilities | Backlog | Platform-specific |

## Release policy

- Shared engine changes trigger tests/builds and independent adapter releases where supported. An adapter-only change does not publish a new npm version. Keep independent patch sequences and pinned/recorded engine revisions; do not force all marketplaces to use the same version.
- Main-only release workflows, scoped permissions, serialized publication, reproducible builds, versioned artifacts, explicit marketplace credentials in GitHub Actions environments. Run pull-request checks without secrets. Use registry reconciliation/dispatch for separate repositories.
- Initial marketplace account creation, reviews and required human release confirmations stay manual. Do not bypass marketplace controls; after approval, automate the routine release steps where officially supported.
- Prefer locally bundled executable code; external artwork must follow the platform's privacy and consent rules. No telemetry, hidden publishing or secret exposure.
- Verify each platform before labeling it available. Maintain manual fallback instructions and report platform limitations. Add platform-specific editor controls rather than forking the engine.

## WordPress next milestones

1. Gutenberg block, separate JSON, manual combined import, editor preview and published interaction. Optional remote artwork explicitly enabled per block; local renderer and emoji fallback otherwise.
2. Test on a real WordPress site (desktop/mobile, persisted edits, multiple blocks, shortcode, invalid data, and network behavior). Verify accessibility and plugin checker results.
3. Submit initial ZIP to WordPress.org; set up approved SVN slug and scoped deployment credentials. Confirm the automated pipeline with a real release.
4. Add integration page/AI prompt when ready for users; structured Recipe metadata/SEO and recipe-library UX after core editor is stable.
