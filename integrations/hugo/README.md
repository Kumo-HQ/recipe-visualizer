# Recipe Visualizer for Hugo
 
Add the interactive Recipe Visualizer to a Markdown post or page using a native shortcode. It uses the shared Web Component from the latest CDN release, not an iframe. Recipe and display JSON stay separate from the post.

1. Install Hugo 0.146 or newer and copy [`layouts/_shortcodes/recipe-visualizer.html`](layouts/_shortcodes/recipe-visualizer.html) into the same path in your site.
2. Export recipe JSON from [Playground](https://kumo-hq.github.io/recipe-visualizer/playground/) and save it at `static/recipes/lemon-tea.json`. Optionally save display JSON such as `{"schemaVersion":"1.0","view":"graph"}` at `static/recipes/graph.json`.
3. Use either example on its own line, separated from surrounding Markdown by blank lines. Omit `display` to use the engine defaults.

```
{{< recipe-visualizer src="/recipes/lemon-tea.json" display="/recipes/graph.json" >}}

{{< recipe-visualizer src="https://cdn.example.org/recipes/lemon-tea.json" >}}
```

4. Build using `hugo`, then serve `public/` over HTTPS. The engine requires HTTPS for JSON, so plain HTTP localhost previews can check generated markup but cannot load same-origin recipe JSON.

A leading slash is site-relative and respects the configured deployment prefix. Replace the example remote URL with your public HTTPS URL. Cross-origin JSON must allow CORS. There is a 1 MiB per-file limit; the viewer does not use credentials. Only place public recipe and display JSON on a public site. The default module is served from jsDelivr; allow that CDN and your JSON endpoints if you use a Content Security Policy.

## Accounts and publishing

No Hugo account, API key, paid plan, or marketplace approval is needed for this template. Local builds are free. Use your existing static host or create an account only if the chosen host requires it. Host Hugo's static output on any static web server. This is a copyable template, not a marketplace extension.

## Verify

Run `sh integrations/hugo/smoke-test.sh` with `hugo` on PATH. It builds a disposable prefixed site and checks local recipe/display JSON assets and the remote recipe reference. For interactivity, open an HTTPS preview and verify that the recipe loads and you can switch views.

[Hugo installation](https://gohugo.io/installation/) · [Shortcode templates](https://gohugo.io/templates/shortcode/)
