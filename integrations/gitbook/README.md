# Recipe Visualizer for GitBook

This private-install starter registers a GitBook custom block for HTTPS Recipe Visualizer links. GitBook creates the block automatically when a matching link is pasted; its native ContentKit webframe hosts the existing interactive viewer. No raw HTML or JavaScript is pasted into the editor. No GitBook user data or credentials are sent to the recipe viewer by this integration. The integration server does not fetch the recipe.

## Test without an account

Use Node 20+ and run `npm install`, `npm test`, `npm run typecheck`, and `npm run build`. These exercise the URL guard and compile the GitBook runtime component; they do not install the block in a real organization.

## Private install and actual editor check

1. Create or use a GitBook account and a test organization/space where you can install integrations. GitBook advertises a free individual plan with custom blocks. Test your workspace's custom integration entitlement before upgrading; no paid plan has been verified as necessary for this integration.
2. Replace the sample organization in `gitbook-manifest.yaml` with your org ID. Keep `visibility: private`. The integration name must be unique.
3. Install the GitBook CLI (`npm install -g @gitbook/cli`). Create a personal access token under GitBook Developer settings and run `gitbook auth`. Do not put the token in this repo, the manifest, or recipe data. The token is for the developer publishing the block, not for visitors or authors installing a shared integration.
4. From this folder run `gitbook integration publish` to obtain a private install link. Install on your test space, then optionally run `gitbook integration dev` for iterative previews.
5. In Recipe Visualizer Playground, generate a Direct link using a public HTTPS recipe JSON source. To keep all configuration outside the pasted link, optionally export Display JSON and add its URL as `displaySrc`. Do not use an inline-data fragment for this block. Paste the direct link into the GitBook editor; select the Recipe Visualizer block if prompted.
6. Check the full Graph, Gantt and Table controls in a draft and the test site's published preview. Test a long recipe and verify the icons. Leave a plain direct link as fallback for surfaces that don't show frames.

The standard hosted viewer needs public HTTPS/CORS sources. Keep private recipes, signed secrets and credentials out of these links. Recipe and display JSON are fetched separately (1 MiB each), so the block only stores a short link.

GitBook supports private, unlisted and public releases. Marketplace listing is a separate review process and is not needed for a private smoke test. No installation, publication, or marketplace submission has been performed.

Official references: [GitBook integration quickstart](https://gitbook.com/docs/developers/integrations/quickstart) · [custom unfurl](https://gitbook.com/docs/developers/integrations/guides/create-a-custom-unfurl-action-for-your-integration) · [publishing](https://gitbook.com/docs/developers/integrations/publishing) · [pricing](https://www.gitbook.com/pricing).
