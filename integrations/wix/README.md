# Recipe Visualizer for Wix

## Available now: manual embedding (no marketplace installation)

1. Create or import a recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/).
2. Choose **Embed → Direct link**, generate and copy the HTTPS URL. In Wix Editor choose Add Elements → Embed Code → Embed a site. In Wix Studio choose Add Elements → Embed & Social → Embed Site. Paste the URL and apply.
3. Resize the element and preview both desktop and mobile before publishing.

Alternatively, choose **Embed → Web Component** in Playground and generate the snippet. Use **Public JSON or GitHub URL** as the recipe source for large recipes. Paste the version-pinned HTML fragment into Wix Editor's Embed HTML (or Wix Studio's Embed Code) element, not a full HTML document. Wix renders HTML embeds inside an iframe; if module scripts are restricted, prefer the URL method. The Wix host determines the outer size; adjust it separately. Public recipes must not contain confidential data. The shared engine provides graph, Gantt, table and serving controls; no Wix API permissions are needed.

[Wix embedding reference](https://support.wix.com/en/article/wix-editor-embedding-a-site-or-a-widget)

## Native app (not listed in the App Market)

The source in widget/ is a Wix custom element and React editor panel. It uses the existing npm package, not an alternate renderer. The panel writes one combined JSON property; the recipe and display remain independent inputs for the inner engine. No store, customer or other business API permissions are needed. Wix Editor, Wix Studio and Wix Harmony support this extension type; Studio Two needs a different extension.

### Build and test

Use the existing Recipe Visualizer registration in the Kumo HQ Wix Studio account. Wix displays the namespace as `@kumo-agent/recipe-visualizer` and the code identifier as `recipe_visualizer`. Use Node 24.22.1 or later. From the repository root:

```sh
cd integrations/wix/app
npm ci
node ../install-widget.mjs
npm run typecheck
npm run build
npx wix login
npm run dev
```

In the CLI's browser flow, choose an existing Wix development site or create a free one, then click **Test App**. Use Wix Editor or Wix Studio. Add the widget manually from the app's Add Elements entries, open Settings, paste Playground's Combined JSON and click Apply recipe. Check the graph, Gantt, table, adjustable servings, ingredient hover, artwork, saved settings after reload, mobile preview and multiple widget instances. Test malformed JSON and recovery. See the [Wix CLI quickstart](https://dev.wix.com/docs/build-apps/get-started/quick-start/create-an-app-with-the-wix-cli).

### Commit and configure GitHub Actions

Edit the canonical widget and panel in `widget/`, then run `install-widget.mjs` and commit both source and installed copies. Keep Wix IDs and the `wix-recipe-visualizer` wrapper tag stable. Keep local Wix sessions and `.env` files out of Git.

With `display.colorScheme` omitted or set to `auto`, the widget follows Wix's site background, text, divider, and action colors. Explicit `light` and `dark` selections keep the renderer's corresponding palettes. The editor can fall back to the light palette when its preview does not expose the site's theme variables.

1. Create a GitHub environment **wix-development**, restrict it to main, and optionally require approval.
2. Generate a Wix account API key authorized for CLI app deployment (not a site visitor token or app client secret). Wix CLI documents noninteractive login with --api-key, but the exact app-release permission must be verified in the account dashboard; do not grant broad permissions blindly. Save it as environment secret **WIX_API_KEY**; never paste it into chat.
3. For a **read-only** permission check, run Wix native app on `main` with `diagnostic_account_id` set to the account GUID shown in Wix API Keys. Do not enable `preview_on_my_machine`. This mode skips every upload or release even if `release` was selected. Wix documents that [List App Permissions](https://dev.wix.com/docs/build-apps/develop-your-app/auth/permissions/configure-permissions-for-your-app) requires account-level **Manage Custom Apps** on the account that owns the app. A successful check does not prove the key can create preview links or release versions.
4. Run [Wix native app](https://github.com/Kumo-HQ/recipe-visualizer/actions/workflows/wix.yml) manually on main with release unchecked to verify API key authentication, build and preview upload. Once development-site testing passes, a separate run with release checked creates a minor app version.
5. Keep deployments manual while verifying the GitHub environment. The workflow serializes deployment runs on main and uses the lockfile. Update the pinned widget package and lockfile together.

CI checks the widget in a browser fixture, checks website exports, and typechecks and builds the Wix project. Verify settings persistence and mobile layout in the Wix editor. The workflow does not submit an App Market listing.

If Wix reports a preview upload succeeded and then returns `403 PERMISSION_DENIED` while creating the share URL, record the Wix request ID. Verify the key's owning account and app access with the read-only diagnostic before trying a fresh preview. If the read-only check passes but share links still fail, ask Wix about the denied operation using that request ID; don't broaden the key blindly. Don't retry any failed release until the Wix version list confirms no new version was created.

### Preview on your machine from GitHub Actions

Use a clean checkout of the latest `main` with the Node version in `app/.nvmrc`. Sign in to Wix locally through the browser if the CLI session needs renewal. In PowerShell, run this from the repository root:

```powershell
pwsh -File integrations/wix/watch-preview.ps1
```

While it waits, open [Wix native app](https://github.com/Kumo-HQ/recipe-visualizer/actions/workflows/wix.yml), choose **Run workflow** on `main`, and check **preview_on_my_machine**. The workflow runs checks and skips the hosted deploy job. The listener accepts one successful request started after it was armed, for the exact commit already checked out. It builds and creates the Wix development preview with the CLI login on that machine. The CLI prints the preview links locally. The listener exits after one preview or 15 minutes. The GitHub API reads are public, so this mode needs no GitHub token or Wix secret in Actions.

### App Market

Once the dev-site test passes and a version exists, use the app dashboard Launch / distribution tasks to prepare a free app listing (description, screenshots, support and privacy information), complete required checks, and submit the version for review. Check the current fee/partner terms in the dashboard before accepting any charge. Unlisted install-link distribution is also possible. Do not label this as an official marketplace app until approved.

References: [Wix widget contract](https://dev.wix.com/docs/site-extensions/custom-elements/custom-element-site-widget-extension-files-and-code), [CLI authentication](https://dev.wix.com/docs/wix-cli/command-reference/global-commands/login), [release](https://dev.wix.com/docs/wix-cli/cli-for-apps/command-reference/project-commands/release), [launch](https://dev.wix.com/docs/build-apps/launch-your-app/about-launching-apps).
