# Recipe Visualizer for Ghost

Add an interactive recipe to a Ghost post or page with a built-in HTML card. No Recipe Visualizer plugin, Ghost Admin API key, or marketplace installation is required. You can test the web version on a [local Ghost install](https://ghost.org/tutorials/local-ghost/) without a Ghost(Pro) subscription.

## Web article

1. Open your recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and choose **Embed**.
2. Select **Web Component**, set the initial layout and controls, click **Generate embed**, then click **Copy output**. Choose **Public JSON or GitHub URL** for large recipes so your card contains a source URL rather than the recipe itself.
3. In the Ghost post editor, add an **HTML** card and paste the snippet. If the site blocks module scripts, switch Playground’s output to **HTML iframe** and use the same recipe source. If you send the same post as a newsletter, use the card's visibility menu to show it in the web article only.
4. Preview the web post on desktop and mobile. Check that the graph renders and the controls respond. If using the iframe fallback, also check its height. Keep a plain link to the interactive recipe underneath as a fallback.

Hosted JSON must be readable by visitors’ browsers (HTTPS and CORS). The Web Component reads it via `recipe-src` and keeps the selected display settings separately. You can also host display JSON and set `display-src` in the HTML instead of supplying inline display JSON. Don't place private recipe or display data in a public page or link.

## Email newsletter

Inboxes don't run iframes or JavaScript. Add a newsletter-only [Call to Action](https://ghost.org/changelog/custom-content-for-every-subscriber/) card with a screenshot and an **Open interactive recipe** button. Point it to the published Ghost article or to the direct URL from **Copy link** in Playground. Set visibility to the newsletter, then preview the email and test the link before sending. The screenshot is a preview, not the interactive recipe.

## Use an AI assistant

> Using the supplied recipe, make a Recipe Visualizer embed with the existing Playground exporter. Keep recipe JSON and display JSON separate and preserve the source recipe. Return the version-pinned Web Component for a web-only Ghost HTML card, with an iframe fallback if modules are blocked, a short caption and plain HTTPS link for the newsletter, and a checklist for desktop, mobile, and email preview. Do not invent a link or publish a post.

## Sharing the integration

Ghost has a [theme marketplace](https://ghost.org/marketplace/) and a curated [integrations directory](https://ghost.org/integrations/) that is not open to submissions. This is an embed guide, not a theme. Ghost recommends sharing it in the [community forum](https://forum.ghost.org/).

Official help: [Editor cards](https://ghost.org/help/cards/) · [Embeds in newsletters](https://ghost.org/help/can-i-use-embeds-in-email-newsletters/).
