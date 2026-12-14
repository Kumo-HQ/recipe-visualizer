# Private interactive HTML

Recommended for AI chat users, long recipes and private artwork. Check actual file/artifact creation and JavaScript module capabilities. Do not assume all desktop clients support this.

Create an HTML file using a verified published npm package via a pinned CDN URL when available, otherwise the official hosted ES module, not a hand-drawn chart. Keep the original recipe JSON unchanged. For approved local PNG, JPEG or WebP artwork, read bytes and encode as a data URL, then create a Blob URL at runtime and assign it to the corresponding ingredient or action image override on a cloned recipe. The library supports HTTPS/HTTP overrides; blob overrides require a renderer version that supports blob URLs. If unavailable, explain the limitation. Do not put local artwork into the public embed URL.

Use a local HTML file or artifact with script execution and module imports. Internet access is needed for the hosted module and catalog unless assets and library are bundled locally. Verify the rendered result when possible. Never claim offline support or successful rendering without testing. If sandbox restrictions prevent module loading, provide a local file with instructions or offer an embed link using approved public artwork/emoji. Keep private assets private.

Example module:
```js
import {prepareCatalog,createRecipeController,viewSwitcher,displaySettings,iconSwitcher,servingControl,mountRecipeView} from 'https://kumo-hq.github.io/recipe-visualizer/library/recipe-visualizer.js';
const recipe = structuredClone(originalRecipe);
// For each approved local raster asset, use a Blob URL on the runtime clone.
await prepareCatalog(recipe); // pass verified PR IDs as the second argument if needed
const controller = createRecipeController(recipe,{view:'graph'});
toolbar.append(viewSwitcher(controller).element,displaySettings(controller).element,iconSwitcher(controller).element,servingControl(controller).element);
mountRecipeView(visual,controller);
```
Escape embedded JSON safely (replace literal less-than characters with Unicode escapes); never interpolate untrusted HTML. Use textContent for labels. Revoke Blob URLs when the visualization is disposed. Include required artwork attribution.
