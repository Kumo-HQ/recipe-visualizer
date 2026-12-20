import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const clientId=process.env.SHOPIFY_CLIENT_ID;
if(!clientId||!/^[a-f0-9]{32}$/i.test(clientId)) throw Error('Set SHOPIFY_CLIENT_ID to the public client ID of the development app.');
const path=fileURLToPath(new URL('./shopify.app.development.toml',import.meta.url));
await writeFile(path, 'name = "Recipe Visualizer"\nclient_id = "'+clientId+'"\napplication_url = "https://shopify.dev/apps/default-app-home"\nembedded = false\n\n[access_scopes]\nscopes = ""\n');
console.log('Development app config generated.');
