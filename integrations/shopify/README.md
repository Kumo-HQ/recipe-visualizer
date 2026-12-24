# Recipe Visualizer for Shopify — manual integration

In Auto mode, newly copied Web Component snippets and the development app block follow the theme's color scheme. Set `--recipe-visualizer-background`, `--recipe-visualizer-text`, and `--recipe-visualizer-accent` in the surrounding CSS for exact colors. Combined JSON can select `light` or `dark` explicitly.

**Supported now:** Web Component and iframe via Custom Liquid. There is no official Shopify App Store plugin. Native app development and deployment are paused; the prototype is retained for future development.

Two independent paths share the existing Recipe Visualizer Web Component. No shopping cart, customer, product or order API permissions are requested.

## Manual integration (available now)

1. Open [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/), create a recipe, and choose **Embed → Web Component**. For large recipes, select **Public JSON or GitHub URL** before generating and copying the snippet.
2. In Shopify Online Store → Themes → Customize, open the desired page template. Add a Custom Liquid section or block where supported by your theme. Paste the complete snippet and preview it before saving. A template can affect multiple pages.
3. For iframe embedding, select Embed → HTML iframe in Playground, generate and copy the iframe code, paste it into Custom Liquid, preview, and save. Use this option if module scripts are restricted; verify the theme allows iframes. Adjust height as needed.

The recipe is visible to storefront visitors. Do not paste confidential data. This path requires no Recipe Visualizer Shopify app installation.

## Archived development prototype (not a supported installation method)

Sign in at [Shopify Dev Dashboard](https://dev.shopify.com/dashboard), create your organization and a free development store (Stores → Create store → Dev). Use Node 24 and the CLI:

```sh
npm install --global @shopify/cli@5.2.8
git clone https://github.com/Kumo-HQ/recipe-visualizer.git
cd recipe-visualizer/integrations/shopify
shopify app config link
```

Choose Kumo HQ and create a new development app named Recipe Visualizer (or link an existing dedicated development app). If asked for distribution, use a development/custom app for the prototype. Do not choose custom distribution for a future public app: distribution is irreversible. Use a separate app record for eventual public distribution.

The app configuration is local and ignored by git. Ensure it has `embedded = false`, `application_url = "https://shopify.dev/apps/default-app-home"`, and empty access scopes; never add store API scopes or a client secret just to display the visualization. If needed generate the config using the public client ID from the app Settings page: `SHOPIFY_CLIENT_ID=<public-id> node prepare-config.mjs`.

```sh
shopify app dev
```

Select the dev store and install/preview the app. In the theme editor, open an Online Store 2.0 template with app block support, add the Recipe Visualizer app block, and paste the contents of Playground's **Combined JSON** file into Recipe and display JSON. Click Show interactive recipe in the storefront preview. The small loader imports the latest CDN engine only on interaction to avoid making unrelated shoppers load the full graph engine. Recipe and appearance remain separate, and graph, Gantt, table and serving interactions use the shared component. Catalog artwork requires internet access. Pending catalog PR previews are not supported by this CDN component.

## GitHub Actions development deployment

1. Find the development app's public client ID in Dev Dashboard → app Settings.
2. From that app's Settings, open service accounts, or Shopify admin → Settings → Users → Security. Create an app-scoped service account with App development permission for this dedicated development app and copy its token.
3. In [GitHub repository environments](https://github.com/Kumo-HQ/recipe-visualizer/settings/environments), create **shopify-development**. Restrict deployment to main and configure any desired approval protections.
4. In that environment, add variable `SHOPIFY_CLIENT_ID` (public ID) and secret `SHOPIFY_SERVICE_ACCOUNT_TOKEN` (token). Never commit or paste the token into chat.
5. Run the [Shopify integration workflow](https://github.com/Kumo-HQ/recipe-visualizer/actions/workflows/shopify.yml) manually from main. The default creates an **unreleased** app version; enable Release only after reviewing the configuration. This workflow deploys config and extension together; it does not install the app on a store.
6. After a successful test, set repository Actions variable `SHOPIFY_AUTO_DEPLOY=true` to deploy on relevant main changes. Optionally set repository variable `SHOPIFY_AUTO_RELEASE=true` to release versions automatically to the development app. Leave both unset during initial setup.

The CI token is not an app client secret. Only the deployment step receives it. The workflow is serialized, runs on GitHub-hosted runners, pins CLI 5.2.8, and does not allow deleting extensions automatically. Always use the dedicated development app, not the future public app.

## Public App Store release (not yet implemented)

A public app requires a separate public-distribution app record, developer-hosted application and applicable authentication, compliance webhooks, listing/privacy information, registration and review. The extension-only development prototype does not provide those services. A public listing cannot be created merely by deploying this extension. Decide on backend hosting before building the production app. The current version does not collect merchant or customer data and does not support adding products to cart.

See [Shopify app distribution](https://shopify.dev/docs/apps/launch/distribution), [theme app extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration) and [deployment](https://shopify.dev/docs/apps/launch/deployment/deploy-in-ci-cd-pipeline).
