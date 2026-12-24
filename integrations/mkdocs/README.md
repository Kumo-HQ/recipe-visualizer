# Recipe Visualizer for MkDocs

A Python-Markdown extension that adds a recipe directive to MkDocs pages backed by the shared browser Web Component. There is no iframe, account, API key, or marketplace requirement.

1. Install MkDocs 1.6 or later. In your MkDocs environment, install this integration folder with `python -m pip install /path/to/integrations/mkdocs`.
2. Add `recipe_visualizer_mkdocs` to `markdown_extensions` in your `mkdocs.yml`. Copy the latest CDN renderer module entry from the fixture's `extra_javascript`, or self-host the same npm package module in `docs/`.
3. Put public recipe and optional display JSON under `docs/recipes/` or host them on public CORS-enabled HTTPS URLs. Put the following directive in a paragraph of its own:

   ```markdown
   :::recipe-visualizer /recipes/demo.json https://example.com/visualizer.json
   ```

   The second path is optional. For subdirectory publishing, include your site's base prefix. Root-relative URLs work on HTTPS, not plain HTTP development previews; use an HTTPS URL for both sources when previewing over HTTP. The shared renderer fetches anonymously and caps each JSON file at 1 MiB. Do not publish private recipe content.

## Test and deploy

From this folder, after installing MkDocs and this extension, run:

```sh
python -m unittest -v
mkdocs build --strict -f fixture/mkdocs.yml
```

The static output is under `fixture/site/`. Deploy it to any HTTPS host. A hosting provider may have its own account or fees; MkDocs itself does not.

Official reference: [MkDocs configuration](https://www.mkdocs.org/user-guide/configuration/).
