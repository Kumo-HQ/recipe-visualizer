# How an integration gets listed

Each provider owns its own guide and catalog entry. The Recipe Visualizer website discovers entries automatically during its build; no edit to the shared listing is needed.

1. Put the installation guide in `integrations/<id>/README.md`. Put full commands, testing details, publishing steps, limits, and official resource links here.
2. Add `integrations/<id>/catalog.json`. Use a stable lowercase ID with hyphens (the directory name), not an existing category hash. The detail URL is `/integrations/#<id>`.
3. Choose the category that best matches why a user opens the platform:

| ID | Who it helps |
| --- | --- |
| `notes` | Note-taking, knowledge bases, or team documentation apps |
| `website-builders` | Visual website editors and generic web embedding |
| `cms-commerce` | Publishing, headless CMS, blogs, and stores |
| `developer-sites` | Frameworks, docs-site generators, and static sites |
| `automation` | AI assistants and workflow automation |

```json
{
  "name": "Example platform",
  "category": "developer-sites",
  "description": "Add an interactive recipe to a static documentation site.",
  "method": "Build-time component",
  "availability": "Manual install",
  "requirements": "No platform account or key needed. Hosting is separate.",
  "setup": [
    "Install the pinned Recipe Visualizer package.",
    "Add the integration component and load your recipe JSON.",
    "Build your site and preview the result."
  ]
}
```

All fields above are required and plain text; use 2–6 setup steps. Label preview/manual/direct install separately from a confirmed public release and never imply a marketplace listing when it does not exist. Say which account, API key, eligible plan, or approval the user actually needs. Use the full guide for clickable links.

Optional `icon` is a local SVG filename without the extension in `public/integration-icons/` (only use brand artwork you have permission to use). With no explicit icon, the card uses its existing or registered provider logo, then a generic globe if none is available. Optional `readme` selects a Markdown file within `integrations/<id>/` using a repository-relative path, e.g. `integrations/example/docs/SETUP.md`. Otherwise `README.md` is inferred. Absolute URLs and paths outside that provider folder are not accepted.

Run `npm test` and `npm run build` from the repo root. In a site preview, verify the provider appears under the intended category and its fragment opens your requirements and instructions. Separate provider PRs only need to touch their provider folder (plus a new icon, when needed); the corresponding cards appear after the PRs and the catalog support merge and the website rebuilds.
