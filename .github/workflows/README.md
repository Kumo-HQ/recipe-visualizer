# Workflows

- ci.yml: reusable validation gate, also runs on pull requests, non-main branch pushes and manual dispatch.
- test-library.yml: reusable library test/build job, produces library artifact and Pages artifact on main.
- skill-tests.yml: reusable standalone skill tests and runtime drift check.
- deploy-pages.yml: main pushes or manual main dispatch; calls CI, then deploys the exact artifact from that run only after both test jobs succeed.
- publish-npm.yml: main package-related pushes and manual main dispatch; tests and builds on Node 24, then publishes the staged package through npm trusted publishing when explicitly enabled.

Main pushes run CI through Deploy Pages, avoiding a duplicate standalone CI run. Deployment permissions are scoped to the deploy job. The npm workflow is independent of Pages and does not put npm credentials in the build job. The Git-backed plugin marketplace reads repository source; no separate deployment is necessary.

## npm releases

Package: `@kumo-hq/recipe-visualizer`. The root project stays private; only `dist-package/` is published.

1. In GitHub repository Settings → Environments, create `npm` and restrict deployment branches to `main`.
2. If the package does not yet exist, a maintainer must create it before npm can configure trusted publishing. With Node 24, npm login and account 2FA, run `npm ci`, `npm test`, `npm run build:package`, `npm pack ./dist-package --dry-run`, then `npm publish ./dist-package --access public` once from a clean main checkout. This publishes the real initial version, not a placeholder. Alternatively use `npm stage publish ./dist-package --access public` and approve the staged version in npm.
3. At npmjs.com/package/@kumo-hq/recipe-visualizer/access (Settings), add a GitHub Actions trusted publisher: organization `Kumo-HQ`, repository `recipe-visualizer`, workflow filename `publish-npm.yml`, environment `npm`. Enable direct `npm publish` permission; dist-tag management is unnecessary.
4. In GitHub Settings → Secrets and variables → Actions → Variables (repository variables), create `NPM_PUBLISH_ENABLED` with value `true`. No npm token or GitHub secret is needed.
5. Run Publish npm manually on main in Actions. Verify the new version and provenance on npm. Complete the first trusted publish within two days of configuration. Once verified, restrict npm publishing access to 2FA and disallow traditional tokens.

The version baseline is `package-release.json`. With baseline `0.1`, the registry determines the next unused patch (e.g. 0.1.1, 0.1.2); set the baseline to `0.2` for the next minor series. Older releases remain available. The release skips duplicate or superseded source commits; a registry error or outdated baseline fails closed. GitHub concurrency serializes runs; if many pushes arrive quickly, GitHub can replace pending runs, so not every commit necessarily gets a separate npm version. Website-only and plugin-only changes do not trigger npm publishing; package README changes do.

Unset `NPM_PUBLISH_ENABLED` to pause publishing without stopping validation. Do not manually republish a version already present in npm.

## Obsidian release dispatch (optional)

The Obsidian adapter is distributed from `Walter0697/recipe-visualizer-plugin-obsidian`. Its main-only release workflow pins the exact engine version, validates and bundles it, and creates a GitHub release. It also reconciles with npm on a schedule so a lost dispatch does not prevent updates.

1. Create/install a dedicated GitHub App installed under Walter0697 on **only** the adapter repository, with repository Contents: write (Metadata read is implicit); no webhook or additional access is needed.
2. In this core repository, create the `obsidian-dispatch` Actions environment, restricted to main. Add environment variable `OBSIDIAN_APP_CLIENT_ID` with the App client ID and environment secret `OBSIDIAN_APP_PRIVATE_KEY` with its generated private key. Never commit or log the private key.
3. Set repository Actions variable `OBSIDIAN_DISPATCH_ENABLED=true` only after the adapter and its release workflow are ready.
4. On the next successful new npm publish, the separate job sends `recipe-visualizer-published` with the exact version to the adapter. Check both repositories' Actions runs. An app/dispatch failure does not roll back the npm release; run the adapter workflow manually or wait for its periodic check.

Leave the enable variable unset to keep the original npm OIDC publishing independent of the adapter. No changes to npm authentication are required.
