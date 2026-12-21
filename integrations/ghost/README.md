# Recipe Visualizer for Ghost

Add an interactive recipe to a Ghost post or page with a built-in HTML card. No Recipe Visualizer plugin, Ghost Admin API key, or marketplace installation is required. You can test the web version on a [local Ghost install](https://ghost.org/tutorials/local-ghost/) without a Ghost(Pro) subscription.

## Web article

1. Open your recipe in [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and choose **Embed**.
2. Select **HTML iframe**, set the initial layout and controls, click **Generate embed**, then click **Copy output**.
3. In the Ghost post editor, add an **HTML** card and paste the generated iframe. If you send the same post as a newsletter, use the card's visibility menu to show it in the web article only.
4. Preview the web post on desktop and mobile. Check that the graph renders, the controls respond, and the frame is tall enough. Keep a plain link to the interactive recipe underneath as a fallback.

If a recipe is too large for an inline embed URL, choose **Public JSON or GitHub URL** as the recipe source. Don't place private recipe or display data in a public page or link.

## Email newsletter

Inboxes don't run iframes or JavaScript. Add a newsletter-only [Call to Action](https://ghost.org/changelog/custom-content-for-every-subscriber/) card with a screenshot and an **Open interactive recipe** button. Point it to the published Ghost article or to the direct URL from **Copy link** in Playground. Set visibility to the newsletter, then preview the email and test the link before sending. The screenshot is a preview, not the interactive recipe.

## Use an AI assistant

> Using the supplied recipe, make a Recipe Visualizer embed with the existing Playground exporter. Keep recipe JSON and display JSON separate and preserve the source recipe. Return the generated iframe for a web-only Ghost HTML card, a short caption and plain HTTPS link for the newsletter, and a checklist for desktop, mobile, and email preview. Do not invent a link or publish a post.

## Sharing the integration

Ghost has a [theme marketplace](https://ghost.org/marketplace/) and a curated [integrations directory](https://ghost.org/integrations/) that is not open to submissions. This is an embed guide, not a theme. Ghost recommends sharing it in the [community forum](https://forum.ghost.org/).

Official help: [Editor cards](https://ghost.org/help/cards/) · [Embeds in newsletters](https://ghost.org/help/can-i-use-embeds-in-email-newsletters/).
