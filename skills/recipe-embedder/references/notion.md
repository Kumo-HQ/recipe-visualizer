# Notion (no plugin)

Use the normal recipe-creator workflow; ask which recipe or existing recipe page the user wants first. For Notion, prefer a self-contained interactive HTML file using the official Recipe Visualizer engine with embedded validated recipe and display JSON. The Playground's universal Standalone HTML export is suitable. If generating locally, use the verified published npm package and bundle its browser JavaScript and stylesheet; see [local HTML](local-html.md). Avoid long encoded URLs, private data in public locations, and custom Workers (not required).

## Manual
1. Export Standalone HTML from Playground, plus Recipe JSON and Visualizer JSON (or Combined JSON).
2. In Notion, try the /html command and upload the HTML file. Test the controls and artwork; the sandbox or workspace may restrict rendering and external requests.
3. Keep the two JSON objects in separate editable code blocks or JSON attachments on the page. A generated HTML block is a snapshot, not live two-way data binding.
4. If HTML is unavailable, use /embed with a short Direct link, or attach the HTML and JSON for manual opening. Free-workspace file uploads have a 5 MB limit; avoid publishing private files just to obtain a URL.

## Agent
Use a connected Notion tool only if it exposes the needed page and file operations. Read the target page, validate both existing JSON documents, preserve unrelated blocks, and edit only the requested recipe or display data. Regenerate HTML from the resulting source and replace the existing HTML block (do not duplicate it). Notion's API supports uploading .html and attaching it via embed.file_upload; consult https://developers.notion.com/reference/block#html-blocks. If the tool cannot upload, replace, or verify the block, provide the actual HTML and source JSON and clear manual instructions instead. Do not claim a successful upload or rendering without evidence. Request permission before sharing private data publicly.

Notion HTML rendering and catalog imagery remain to be verified in a real workspace. No native plugin or paid Worker is required for the standard URL embed route.
