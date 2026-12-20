# Recipe Visualizer for Wix

## Available now: manual embedding (no marketplace installation)

1. Create or import a recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/).
2. Choose **Embed → Direct link**, generate and copy the HTTPS URL. In Wix Editor choose Add Elements → Embed Code → Embed a site. In Wix Studio choose Add Elements → Embed & Social → Embed Site. Paste the URL and apply.
3. Resize the element and preview both desktop and mobile before publishing.

Alternatively, choose **Export → Copy Web Component** in Playground. Paste the version-pinned HTML fragment into Wix Editor's Embed HTML (or Wix Studio's Embed Code) element, not a full HTML document. Wix renders HTML embeds inside an iframe; if module scripts are restricted, prefer the URL method. The Wix host determines the outer size; adjust it separately. Public recipes must not contain confidential data. The shared engine provides graph, Gantt, table and serving controls; no Wix API permissions are needed.

[Wix embedding reference](https://support.wix.com/en/article/wix-editor-embedding-a-site-or-a-widget)

## Native app (account-linked scaffold required; not published)

The source in widget/ is a Wix custom element and React editor panel. It uses the existing npm package, not an alternate renderer. The panel writes one combined JSON property; the recipe and display remain independent inputs for the inner engine. No store, customer or other business API permissions are needed. Wix Editor, Wix Studio and Wix Harmony support this extension type; Studio Two needs a different extension.

### Register and test

1. Sign up for a [Wix Studio account](https://www.wix.com/studio) with the Kumo HQ account. No paid development site is required. Follow [Wix CLI quickstart](https://dev.wix.com/docs/build-apps/get-started/quick-start/create-an-app-with-the-wix-cli).
2. Clone this repository and use Node >=24.22.1. From the repository root:

```sh
cd integrations/wix
npm create @wix/new@latest app
```

Choose Create a new Wix app → Create a basic app. Name Recipe Visualizer, folder **app**, namespace recipe-visualizer and code identifier recipe_visualizer (these are permanent). If you already registered the app, select Add new extensions for an existing Wix app instead. Log in through the Wix browser prompt; do not share authentication codes or secrets. Skip IDE MCP if not needed.

```sh
cd app
npx wix app generate --type CUSTOM_ELEMENT
```

Choose element name Recipe Visualizer and folder **recipe-visualizer**. Preserve Wix's generated extension ID, registration and thumbnail/presets; set reasonable default dimensions (e.g. 640×600, stretch allowed), keep manual placement, remove unused sample dashboard extensions and verify the resulting configuration. Install the shared engine and copy the widget:

```sh
npm install --save-exact @kumo-hq/recipe-visualizer@0.1.20
node ../install-widget.mjs
npx wix app dev
```

If needed, use Wix's generated project dependencies for React and @wix/editor. Select Create Dev Site, choose Wix Editor or Wix Studio (not Studio Two), and click Test App. Add the Recipe Visualizer site widget from the app's Add Elements entries, open Settings, paste Playground's Combined JSON and click Apply recipe. Check the graph, Gantt, table, serving control, saved settings after reload, mobile preview and multiple widget instances. Test malformed JSON and recovery. Do not activate real customer sites yet.

### Commit and configure GitHub Actions

Commit the generated project under integrations/wix/app, including its package.json, package-lock.json, public thumbnail and Wix registration/config files **after inspecting for secrets**. Do not commit nested .git metadata, local Wix auth/session files, .env files, API keys or node_modules. If the generator created a nested repository, remove its .git directory only after confirming it is the newly generated app folder, not the monorepo. Source in widget/ remains canonical; install-widget.mjs copies it into the generated app before every CI build.

1. Create a GitHub environment **wix-development**, restrict it to main, and optionally require approval.
2. Generate a Wix account API key authorized for CLI app deployment (not a site visitor token or app client secret). Wix CLI documents noninteractive login with --api-key, but the exact app-release permission must be verified in the account dashboard; do not grant broad permissions blindly. Save it as environment secret **WIX_API_KEY**; never paste it into chat.
3. Run [Wix native app](https://github.com/Kumo-HQ/recipe-visualizer/actions/workflows/wix.yml) manually on main with release unchecked to test authentication and build. Then enable release to create an app version. Release supports Wix major/minor version types; the workflow uses minor for ordinary updates.
4. After successful authenticated testing, set repository Actions variable **WIX_AUTO_DEPLOY=true** and optionally **WIX_AUTO_RELEASE=true**. Leave both unset until onboarding succeeds. The workflow is serialized and main-only for deployment, and uses the lockfile. The shared widget package is pinned; update its version and lockfile intentionally.

CI checks the widget class in a browser fixture and the website exports; it cannot certify the account-bound editor panel or actual Wix app deployment until the generated project exists. The workflow does not submit the listing or bypass Wix review.

### App Market

Once the dev-site test passes and a version exists, use the app dashboard Launch / distribution tasks to prepare a free app listing (description, screenshots, support and privacy information), complete required checks, and submit the version for review. Check the current fee/partner terms in the dashboard before accepting any charge. Unlisted install-link distribution is also possible. Do not label this as an official marketplace app until approved.

References: [Wix widget contract](https://dev.wix.com/docs/site-extensions/custom-elements/custom-element-site-widget-extension-files-and-code), [CLI authentication](https://dev.wix.com/docs/wix-cli/command-reference/global-commands/login), [release](https://dev.wix.com/docs/wix-cli/cli-for-apps/command-reference/project-commands/release), [launch](https://dev.wix.com/docs/build-apps/launch-your-app/about-launching-apps).
