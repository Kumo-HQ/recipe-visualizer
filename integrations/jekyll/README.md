# Recipe Visualizer for Jekyll
 
Add the interactive Recipe Visualizer to a Markdown post or page using a native Liquid include. It uses the shared Web Component from the latest CDN release, not an iframe. Recipe and display JSON stay separate from the post.

1. Install Jekyll 3.3 or newer and copy [`_includes/recipe-visualizer.html`](_includes/recipe-visualizer.html) into the same path in your site.
2. Export recipe JSON from [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and save it at `assets/recipes/lemon-tea.json`. Optionally save display JSON such as `{"schemaVersion":"1.0","view":"graph"}` at `assets/recipes/graph.json`.
3. Use either example on its own line, separated from surrounding Markdown by blank lines. Omit `display` to use the engine defaults.

```
{% include recipe-visualizer.html src="/assets/recipes/lemon-tea.json" display="/assets/recipes/graph.json" %}

{% include recipe-visualizer.html src="https://cdn.example.org/recipes/lemon-tea.json" %}
```

4. Build using `bundle exec jekyll build`, then serve `_site/` over HTTPS. The engine requires HTTPS for JSON, so plain HTTP localhost previews can check generated markup but cannot load same-origin recipe JSON.

A leading slash is site-relative and respects the configured deployment prefix. Replace the example remote URL with your public HTTPS URL. Cross-origin JSON must allow CORS. There is a 1 MiB per-file limit; the viewer does not use credentials. Only place public recipe and display JSON on a public site. The default module is served from jsDelivr; allow that CDN and your JSON endpoints if you use a Content Security Policy.

## Accounts and publishing

No Jekyll account, API key, paid plan, or marketplace approval is needed for this template. Local builds are free. Use your existing static host or create an account only if the chosen host requires it. GitHub Pages can use the Liquid include without a custom Ruby plugin. This is a copyable template, not a marketplace extension.

## Verify

Run `sh integrations/jekyll/smoke-test.sh` with `jekyll` on PATH. It builds a disposable prefixed site and checks local recipe/display JSON assets and the remote recipe reference. For interactivity, open an HTTPS preview and verify that the recipe loads and you can switch views.

[Jekyll installation](https://jekyllrb.com/docs/installation/) · [Liquid includes](https://jekyllrb.com/docs/includes/) · [GitHub Pages](https://jekyllrb.com/docs/github-pages/)
