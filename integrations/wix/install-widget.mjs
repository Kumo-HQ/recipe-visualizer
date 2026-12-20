import {copyFile,access} from 'node:fs/promises';
import {resolve,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const folder=resolve(root,'app/src/extensions/site/widgets/recipe-visualizer');
const name=basename(folder);
// Preserve Wix-generated extension ID, tag, thumbnail, and project registration.
await Promise.all([resolve(folder,name+'.extension.ts'),resolve(folder,name+'.tsx'),resolve(folder,name+'.panel.tsx')].map(p=>access(p)));
await copyFile(resolve(root,'widget/element.tsx'),resolve(folder,name+'.tsx'));
await copyFile(resolve(root,'widget/element.panel.tsx'),resolve(folder,name+'.panel.tsx'));
console.log('Recipe Visualizer source installed. Wix-generated extension configuration preserved.');
