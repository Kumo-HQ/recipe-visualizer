import {mountHeader} from './shared/header';
import './integrations.css';
import {integrationCategories,providerCatalog,type IntegrationCategory,type ProviderCatalog} from './integration-catalog';
import {WEB_COMPONENT_SCRIPT,WEB_COMPONENT_HOST_STYLE} from './web-component-html';
import {DEFAULT_INTEGRATION_METHOD,integrationMethods,integrationPrompt,notionGuide,obsidianGuide,obsidianListing,npmGuide,npmIntegrationMethods,DEFAULT_NPM_INTEGRATION_METHOD,npmIntegrationPrompt,npmMountExample,type NpmIntegrationMethod,type IntegrationMethod,type NoteIntegration} from './integration-prompts';
mountHeader('Integrations');
const base=import.meta.env.BASE_URL;
const main=document.querySelector<HTMLElement>('#integrations')!;
const github='https://github.com/Kumo-HQ/recipe-visualizer/blob/main/';
type IntegrationCard={id:string;name:string;icons:readonly string[];desc:string;tag:string;group:IntegrationCategory;status:string;cta?:string;native?:boolean;guide?:ProviderCatalog};
const builtinCards:IntegrationCard[]=[
 {id:'obsidian',name:'Obsidian',icons:['obsidian'],desc:'Add an interactive recipe block to a Markdown note.',tag:'Community plugin · JSON import',group:'notes',native:true,status:'Published',cta:'See install steps'},
 {id:'wix',name:'Wix',icons:['wix'],desc:'Add a recipe widget and edit its settings in Wix. Manual embedding is also available.',tag:'Native widget · Manual fallback',group:'website-builders',native:true,status:'Direct install · Not in App Market',cta:'See setup options'},
 {id:'wordpress',name:'WordPress',icons:['wordpress'],desc:'Insert a Recipe Visualizer block in Gutenberg and import recipe JSON.',tag:'Native block · ZIP upload',group:'cms-commerce',native:true,status:'ZIP available · Directory pending',cta:'See ZIP install steps'},
 {id:'web',name:'Any website',icons:['web'],desc:'Add an interactive recipe using a Web Component, iframe, or portable HTML file.',tag:'Hosted JSON supported',group:'website-builders',status:'Manual embed'},
 {id:'notion',name:'Notion',icons:['notion'],desc:'Use a hosted recipe link or upload a standalone HTML export to a page.',tag:'Embed link · HTML file · Optional MCP',group:'notes',status:'Manual embed'},
 {id:'ghost',name:'Ghost',icons:['ghost'],desc:'Add a recipe to a web article and use a static link in newsletters.',tag:'HTML card · Newsletter fallback',group:'cms-commerce',status:'Manual embed'},
 {id:'webflow',name:'Webflow',icons:['webflow'],desc:'Use a Code Embed today. A native Designer workflow is planned, not available yet.',tag:'Code Embed · Hosted JSON',group:'website-builders',status:'Manual now · Native planned'},
 {id:'shopify',name:'Shopify',icons:['shopify'],desc:'Add a recipe to a theme with Custom Liquid. The native extension is not publicly listed.',tag:'Custom Liquid · Hosted JSON',group:'cms-commerce',status:'Manual now · Native not listed'},
 {id:'npm',name:'npm package',icons:['npm'],desc:'Use the shared renderer in your own JavaScript app.',tag:'JavaScript library · Web Component',group:'developer-sites',status:'Published package'},
 {id:'ai',name:'AI assistants',icons:['openai','claude','gemini'],desc:'Create or edit recipe JSON with a prompt or skill.',tag:'Quickstart · Skills',group:'automation',status:'Available'}
];

const cards:IntegrationCard[]=[...builtinCards];
for(const guide of providerCatalog){
 const existing=cards.findIndex(c=>c.id===guide.id);
 const card:IntegrationCard={id:guide.id,name:guide.name,icons:guide.icon?[guide.icon]:existing<0?[]:cards[existing].icons,
  desc:guide.description,tag:guide.method,group:guide.category,status:guide.availability,guide};
 if(existing<0)cards.push(card);
 else cards[existing]={...cards[existing],...card};
}
const groups=integrationCategories.filter(group=>cards.some(card=>card.group===group.id));
const htmlEntities:Record<string,string>={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const encode=(value:string)=>value.replace(/[&<>"']/g,char=>htmlEntities[char]);
function providerGuide(guide:ProviderCatalog){
 return `<section><h2>Set up ${encode(guide.name)}</h2><p><strong>Method:</strong> ${encode(guide.method)}</p><p><strong>Requirements:</strong> ${encode(guide.requirements)}</p><ol class="integration-steps">${guide.setup.map(step=>`<li>${encode(step)}</li>`).join('')}</ol><a class="rv-button primary" href="${github}${guide.readme}">Full setup guide ↗</a></section>`;
}
const wixNative=`<section class="integration-install" aria-labelledby="wix-native-title"><div><h2 id="wix-native-title">Native Wix app</h2><p>Use the direct install flow if you have an install link. The app is not listed in the Wix App Market.</p><ol class="integration-steps"><li>Install on your Wix test site, then add the Recipe Visualizer widget in the editor.</li><li>Open widget Settings. Paste Combined JSON exported from Playground, then choose <strong>Apply recipe</strong>.</li></ol><p class="integration-help">No HTML or iframe to paste. If you don’t have an install link, use the manual methods below.</p></div><a class="rv-button" href="${github}integrations/wix/README.md#native-app-not-listed-in-the-app-market">Native setup guide ↗</a></section><h2 class="integration-fallback-title">Manual fallback</h2>`;
const details:Record<string,string>={
 wordpress:`<section><h2>Install the ZIP on a test site</h2><p>The native plugin can be uploaded manually. It is not available in the WordPress.org directory yet.</p><ol class="integration-steps"><li>Download a <strong>WordPress ZIP</strong> from GitHub Releases, not the repository source archive.</li><li>In WordPress, open <strong>Plugins → Add New → Upload Plugin</strong>, then install and activate the ZIP.</li><li>Insert the <strong>Recipe Visualizer</strong> block in Gutenberg. Import Combined JSON from Playground, click <strong>Apply JSON</strong>, then preview your draft.</li></ol><a class="rv-button primary" href="https://github.com/Kumo-HQ/recipe-visualizer/releases?q=wordpress">Find the WordPress ZIP ↗</a> <a class="rv-button" href="${github}integrations/wordpress/README.md">Read the plugin guide ↗</a></section>`,
 ghost:`<section><h2>Web article</h2><p>No plugin or Ghost API key is needed. Use a built-in HTML card on your Ghost site.</p><ol class="integration-steps"><li>Open your recipe in Playground. Under <strong>Embed</strong>, select <strong>Web Component</strong> and generate the snippet. For a large recipe, select <strong>Public JSON or GitHub URL</strong> as the source.</li><li>Paste the snippet in a Ghost <strong>HTML</strong> card. If your site blocks the module, generate an <strong>HTML iframe</strong> with the same hosted source instead. If you also send the article as a newsletter, set the card to appear only on the web.</li><li>Preview the web article on desktop and mobile. Check that the graph and its controls work, and leave a plain link below the embed.</li></ol><a class="rv-button primary" href="${base}playground/">Open Playground →</a></section><section><h2>Email newsletter</h2><p>Inboxes don’t run iframes or JavaScript. Use a newsletter-only Call to Action card with a screenshot and an <strong>Open interactive recipe</strong> link to the web article or to the direct link from Playground. Preview the email before sending.</p><a class="integration-detail-link" href="${github}integrations/ghost/README.md">Full guide and AI prompt ↗</a><a class="integration-detail-link" href="https://ghost.org/help/can-i-use-embeds-in-email-newsletters/">Ghost email guidance ↗</a></section>`,

 ai:`<section><h2>Use directly</h2><p>Use the existing Quickstart with an AI assistant. No plugin installation is necessary.</p><a class="rv-button" href="${github}QUICKSTART.md">Read Quickstart ↗</a> <a class="rv-button" href="${base}#ai-install-title">Get the prompt →</a></section><section><h2>Install the optional skill</h2><p>For supported AI desktop and coding environments, follow the skill installation instructions.</p><a href="${github}skills/INSTALL.md">Installation guide ↗</a></section>`,

};
const webMethods=[{id:'component',label:'Web Component'},{id:'iframe',label:'Iframe'},{id:'html',label:'HTML File'}] as const;
type WebMethod=typeof webMethods[number]['id'];
const defaultWebMethod:WebMethod='component';
const webPanels:Record<WebMethod,string>={
 component:`<section><h2>Web Component</h2><p>Recommended for websites that allow JavaScript. Paste the HTML below into your page, or open your recipe in Playground and choose <strong>Export → Copy Web Component</strong> for a ready-to-use snippet with both JSON documents embedded.</p><p>For large recipes, use Playground’s <strong>Embed → Web Component</strong> with a public recipe JSON URL. If you host both JSON files separately, replace the example URLs with your actual public HTTPS URLs (CORS must allow your website). The module includes its own stylesheet and shared recipe engine.</p><textarea id="web-component-code" aria-label="Web Component HTML example" readonly rows="5" spellcheck="false"></textarea><div class="integration-prompt-actions"><button id="copy-web-component" class="rv-button primary" type="button">Copy code</button><span id="web-component-status" role="status"></span><a class="integration-detail-link" href="${base}playground/">Open Playground →</a></div><p class="integration-help">The example uses a pinned published version. Change the version explicitly when upgrading; load the module only once per page. Internet access is needed for the CDN and external catalog artwork.</p></section><section><h2>Build a custom JavaScript integration</h2><p>Use the JavaScript API when you need your own controls or application state.</p><a class="rv-button" href="${base}docs/">Developer documentation →</a> <a class="integration-detail-link" href="${base}integrations/#npm">NPM integration →</a></section>`,
 iframe:`<section><h2>Direct links and iframes</h2><ol class="integration-steps"><li>Open Playground and select <strong>Embed</strong>.</li><li>Choose Direct link or HTML iframe, select the layout and controls, then generate the embed.</li><li>Paste the generated link or iframe into your website. Short links carry recipe data; do not include private information.</li></ol><textarea id="web-iframe-code" aria-label="Iframe HTML example" readonly rows="5" spellcheck="false"></textarea><div class="integration-prompt-actions"><button id="copy-web-iframe" class="rv-button" type="button">Copy code</button><span id="web-iframe-status" role="status"></span><a class="integration-detail-link" href="${base}playground/">Generate an embed →</a></div><p class="integration-help">Controls inside one iframe share state. Separate iframes do not synchronize automatically.</p></section>`,
 html:`<section><h2>HTML file</h2><p>Choose <strong>Export → Web Component HTML (online)</strong> to download a compact HTML file. For hosts that cannot load external modules, or recipes using pending catalog PR artwork, choose <strong>Standalone HTML</strong> instead. For Notion, follow its dedicated integration instructions.</p><a class="rv-button" href="${base}playground/">Export from Playground →</a><a class="integration-detail-link" href="${base}integrations/#notion">Notion guide →</a></section>`,
};
const manualNotion=`<section><h2>Import from Playground</h2><ol class="integration-steps"><li>Open your recipe in <a href="${base}playground/">Playground</a> and choose <strong>Export → Standalone HTML</strong>.</li><li>In Notion, type <code>/html</code> and upload the exported file.</li></ol><a class="rv-button primary" href="${base}playground/">Open Playground →</a><p class="integration-help">Keep the combined JSON export for future edits. Use the interactive HTML block, not the standard Import HTML dialog. If HTML blocks are unavailable, use <code>/embed</code> with an appropriate short embed link.</p></section>`;
const manualObsidian=`<section><h2>Import from Playground</h2><ol class="integration-steps"><li>Export Combined JSON from <a href="${base}playground/">Playground</a>.</li><li>In an editable Obsidian note, open the command palette and choose <strong>Recipe Visualizer: Import recipe JSON into current note</strong>.</li><li>Select or paste the JSON and click Insert recipe. View it in Reading view or Live Preview.</li></ol><a class="rv-button primary" href="${base}playground/">Open Playground →</a></section>`;
const obsidianInstall=`<section class="integration-install"><div><h2>Install Recipe Visualizer</h2><p>In Obsidian, open Settings → Community plugins → Browse, then install and enable Recipe Visualizer.</p></div><a class="rv-button" href="${obsidianListing}">Obsidian Community ↗</a><a class="integration-detail-link" href="https://github.com/Walter0697/recipe-visualizer-plugin-obsidian/releases/latest">Manual install ↗</a></section>`;
function methodTabs<T extends string>(methods:readonly {id:T;label:string}[],recommended:T){return `<div class="integration-method-tabs${methods.length===2?' integration-method-tabs-two':''}" role="tablist" aria-label="Integration method">${methods.map(({id,label})=>`<button type="button" id="method-${id}" role="tab" aria-controls="integration-method-panel" aria-selected="${id===recommended}" tabindex="${id===recommended?0:-1}" data-method="${id}">${label}${id===recommended?'<span class="integration-recommended">Recommended</span>':''}</button>`).join('')}</div><div id="integration-method-panel" role="tabpanel" aria-labelledby="method-${recommended}"></div>`;}
function bindMethodTabs<T extends string>(methods:readonly {id:T;label:string}[],initial:T,renderPanel:(method:T,panel:HTMLElement)=>void){
 const tabs=Array.from(main.querySelectorAll<HTMLButtonElement>('[data-method]'));
 const panel=main.querySelector<HTMLElement>('#integration-method-panel')!;
 function select(method:T,focus=false){
  for(const tab of tabs){const active=tab.dataset.method===method;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus();}
  panel.setAttribute('aria-labelledby','method-'+method);
  renderPanel(method,panel);
 }
 for(const [i,tab] of tabs.entries()){tab.onclick=()=>select(methods[i].id);tab.onkeydown=(e)=>{let target:number;switch(e.key){case 'ArrowRight':target=(i+1)%tabs.length;break;case 'ArrowLeft':target=(i+tabs.length-1)%tabs.length;break;case 'Home':target=0;break;case 'End':target=tabs.length-1;break;default:return;}e.preventDefault();select(methods[target].id,true);};}
 select(initial);
}
function bindTextCopy(area:HTMLTextAreaElement,button:HTMLButtonElement,status:HTMLElement,value:string,label:string){
 area.value=value;
 let timer:number|undefined;button.onclick=async()=>{try{await navigator.clipboard.writeText(area.value);button.textContent='Copied';status.textContent='Copied to clipboard.';window.clearTimeout(timer);timer=window.setTimeout(()=>{button.textContent=label;status.textContent='';},2000);}catch{area.focus();area.select();status.textContent='Select and copy the text manually.';}};
}
function bindPromptCopy(panel:HTMLElement,prompt:string){
 bindTextCopy(panel.querySelector<HTMLTextAreaElement>('#integration-prompt')!,panel.querySelector<HTMLButtonElement>('#copy-integration')!,panel.querySelector<HTMLElement>('#integration-copy-status')!,prompt,'Copy prompt');
}
function renderWebIntegration(){
 const component=WEB_COMPONENT_SCRIPT+'\n'+WEB_COMPONENT_HOST_STYLE+'\n<recipe-visualizer data-rv-follow-host\n  recipe-src="https://example.com/recipe.json"\n  display-src="https://example.com/display.json">\n</recipe-visualizer>';
 const root=new URL(base,location.origin).href;
 const iframe='<iframe\n  src="'+root+'embed/?src=https%3A%2F%2Fexample.com%2Frecipe.json&view=graph"\n  width="100%" height="600" style="border:0;color-scheme:inherit"\n  title="Recipe visualization">\n</iframe>';
 bindMethodTabs<WebMethod>(webMethods,defaultWebMethod,(method,panel)=>{
  panel.innerHTML=webPanels[method];
  if(method==='html')return;
  bindTextCopy(panel.querySelector<HTMLTextAreaElement>('#web-'+method+'-code')!,panel.querySelector<HTMLButtonElement>('#copy-web-'+method)!,panel.querySelector<HTMLElement>('#web-'+method+'-status')!,method==='component'?component:iframe,'Copy code');
 });
}
const siteBuilderMethods=[{id:'component',label:'Web Component'},{id:'iframe',label:'Iframe'},{id:'ai',label:'AI assisted'}] as const;
type SiteBuilderMethod=typeof siteBuilderMethods[number]['id'];
type SiteBuilder='shopify'|'webflow';
const defaultSiteBuilderMethod:SiteBuilderMethod='component';
function renderSiteBuilderIntegration(platform:SiteBuilder){
 const shopify=platform==='shopify',name=shopify?'Shopify':'Webflow';
 const setup=shopify?'In Shopify, open Online Store → Themes → Customize and select the intended page template.':'In Webflow Designer, open the intended page or CMS template.';
 const target=shopify?'Add a Custom Liquid section or block where your theme supports it.':'Open the Add panel and insert a Code Embed element (not a Code Block).';
 const finish=shopify?'Paste the snippet, preview the theme, and save when ready.':'Paste the snippet, save and close the editor, then test on a published staging page before publishing live.';
 const requirement=shopify?'No official Recipe Visualizer Shopify app is published. These manual methods require only a compatible Shopify theme and your normal store subscription.':'No Recipe Visualizer Webflow app is required. Webflow Code Embed requires an eligible Workspace or active Site plan; the embed has a 50,000-character limit.';
 const guide=github+'integrations/'+platform+'/README.md';
 const official=shopify?'https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/customizing-sections':'https://help.webflow.com/hc/en-us/articles/33961332238611-Custom-code-embed';
 bindMethodTabs<SiteBuilderMethod>(siteBuilderMethods,defaultSiteBuilderMethod,(method,panel)=>{
  if(method==='ai'){
   panel.innerHTML=`<section><h2>Use an AI assistant</h2><p>${requirement}</p><p>Use authorized site or repository tools if available, or ask your assistant to prepare the snippet for manual installation.</p><textarea id="integration-prompt" aria-label="${name} integration prompt" readonly rows="7"></textarea><div class="integration-prompt-actions"><button id="copy-integration" class="rv-button primary" type="button">Copy prompt</button><span id="integration-copy-status" role="status"></span><a class="integration-detail-link" href="${guide}">Full instructions ↗</a></div></section>`;
   bindPromptCopy(panel,'Help me add or edit an interactive Recipe Visualizer on my '+name+' website. Read '+guide+' and '+github+'QUICKSTART.md. Ask which recipe I want first if not identified. Confirm the exact website and draft page/template before making changes. Use authorized tools or repository access if available; do not invent tools or request secrets. Reuse validated recipe and display JSON. Use the official version-pinned Web Component or a Playground-generated iframe in '+(shopify?'Custom Liquid':'Code Embed')+'. Do not install or claim a native marketplace app or recreate the renderer. Preview and verify before publishing; ask before modifying a live site. If no write tools are available, return the snippet and manual steps. Do not publish private recipe data.');
   return;
  }
  const iframe=method==='iframe';
  const first=iframe?'Open Playground, select <strong>Embed → HTML iframe</strong>, generate the embed and copy its code.':'Open Playground and choose <strong>Embed → Web Component</strong>. For large recipes, select <strong>Public JSON or GitHub URL</strong> as the source before generating.';
  const extra=iframe?'Use a short inline recipe or a browser-accessible public recipe URL. Adjust the iframe height if needed.':'Use the copied fragment, not the full HTML file. If module scripts are restricted, try the Iframe tab.';
  panel.innerHTML=`<section><h2>${iframe?'Embed an iframe':'Add a Web Component'} to ${name}</h2><p>${requirement}</p><ol class="integration-steps"><li>${first}</li><li>${setup} ${target}</li><li>${finish}</li></ol><a class="rv-button primary" href="${base}playground/">Open Playground →</a><p class="integration-help">${extra} Recipes embedded on a public page are visible to visitors. ${!shopify?'If the snippet exceeds the size limit, use public recipe/display JSON URLs or a shorter valid embed link.':''}</p><a class="integration-detail-link" href="${official}">${name} instructions ↗</a><a class="integration-detail-link" href="${base}integrations/#web">Web embeds →</a></section>`;
 });
}
const wixMethods=[{id:'iframe',label:'Embed URL'},{id:'component',label:'Web Component'},{id:'ai',label:'AI assisted'}] as const;
function renderWixIntegration(){
 const guide=github+'integrations/wix/README.md';
 bindMethodTabs<SiteBuilderMethod>(wixMethods,'iframe',(method,panel)=>{
  if(method==='ai'){
   panel.innerHTML=`<section><h2>Use an AI assistant</h2><p>Use authorized Wix tools where available, or generate a manual embed. If the native app is installed, use the widget settings instead.</p><textarea id="integration-prompt" aria-label="Wix integration prompt" readonly rows="7"></textarea><div class="integration-prompt-actions"><button id="copy-integration" class="rv-button primary" type="button">Copy prompt</button><span id="integration-copy-status" role="status"></span><a class="integration-detail-link" href="${guide}">Full instructions ↗</a></div></section>`;
   bindPromptCopy(panel,'Help me add or edit an interactive Recipe Visualizer on my Wix website. Read '+guide+' and '+github+'QUICKSTART.md. Ask which recipe I want first if not identified. Confirm the site and draft page. Reuse validated recipe and display JSON and the existing engine. Prefer a Playground-generated Direct link in a Wix Embed a site / Embed Site element; alternatively use the exported version-pinned Web Component fragment in Embed HTML / Embed Code. Do not recreate the renderer, invent tools, request secrets or claim a published Wix marketplace app. Use authorized tools only; if unavailable, provide the link or snippet and manual steps. Verify desktop and mobile preview and ask before publishing. Never embed private recipe data.');
   return;
  }
  const iframe=method==='iframe';
  panel.innerHTML=`<section><h2>${iframe?'Embed a recipe URL in Wix':'Add a Web Component to Wix'}</h2><p>This is a manual fallback. You don’t need to install the native Wix app to use it.</p><ol class="integration-steps"><li>${iframe?'Open Playground, select <strong>Embed → Direct link</strong>, generate the link and copy it.':'Open Playground and choose <strong>Embed → Web Component</strong>. For large recipes, select <strong>Public JSON or GitHub URL</strong> as the source before generating.'}</li><li>In Wix Editor, open Add Elements → Embed Code → ${iframe?'Embed a site':'Embed HTML'}. In Wix Studio, use Add Elements → Embed &amp; Social → ${iframe?'Embed Site':'Embed Code'}.</li><li>${iframe?'Paste the HTTPS URL and apply.':'Paste the HTML fragment (not a full HTML file) and apply. If scripts are restricted, use Embed URL instead.'} Resize the embed and check desktop and mobile previews before publishing.</li></ol><a class="rv-button primary" href="${base}playground/">Open Playground →</a><p class="integration-help">Wix controls the outer embed size. Use a public HTTPS recipe source for large recipes. Wix wraps even a Web Component snippet in its own iframe; if scripts are restricted, use Embed URL. Recipes on public pages are visible to visitors.</p><a class="integration-detail-link" href="https://support.wix.com/en/article/wix-editor-embedding-a-site-or-a-widget">Wix instructions ↗</a><a class="integration-detail-link" href="${guide}">Full instructions ↗</a></section>`;
 });
}
function noteIntegration(platform:NoteIntegration){return `${platform==='obsidian'?obsidianInstall:''}${methodTabs(integrationMethods,DEFAULT_INTEGRATION_METHOD)}`;}
function renderNpmIntegration(){
 bindMethodTabs<NpmIntegrationMethod>(npmIntegrationMethods,DEFAULT_NPM_INTEGRATION_METHOD,(method,panel)=>{
  if(method==='manual'){
   panel.innerHTML=`<section><h2>Install</h2><pre><code>npm install @kumo-hq/recipe-visualizer</code></pre><h2>Mount the recipe</h2><p>Use your existing DOM containers and validate the recipe and display JSON before mounting. Call dispose when unmounting.</p><pre><code id="npm-mount-example"></code></pre><div class="integration-prompt-actions"><a class="rv-button" href="https://www.npmjs.com/package/@kumo-hq/recipe-visualizer">NPM package ↗</a><a class="rv-button" href="${base}docs/">Developer documentation →</a><a class="integration-detail-link" href="${npmGuide}">Full integration guide ↗</a></div></section>`;
   panel.querySelector('#npm-mount-example')!.textContent=npmMountExample;return;
  }
  panel.innerHTML=`<section><h2>Integrate with a coding assistant</h2><p>Copy this prompt into your coding assistant with access to your application repository. It will use the existing engine instead of building a new renderer.</p><textarea id="integration-prompt" aria-label="NPM coding assistant prompt" readonly rows="7"></textarea><div class="integration-prompt-actions"><button id="copy-integration" type="button" class="rv-button primary">Copy prompt</button><span id="integration-copy-status" role="status"></span><a class="integration-detail-link" href="${npmGuide}">Full instructions ↗</a><a class="integration-detail-link" href="https://www.npmjs.com/package/@kumo-hq/recipe-visualizer">NPM package ↗</a></div></section>`;
  bindPromptCopy(panel,npmIntegrationPrompt);
 });
}
function renderNoteIntegration(platform:NoteIntegration){
 const isNotion=platform==='notion';
 bindMethodTabs<IntegrationMethod>(integrationMethods,DEFAULT_INTEGRATION_METHOD,(method,panel)=>{
  if(method==='manual'){panel.innerHTML=isNotion?manualNotion:manualObsidian;return;}
  const mcp=method==='mcp';
  const title=mcp?`Connect an AI assistant to ${isNotion?'Notion':'Obsidian'}`:isNotion?'Use Notion AI':'Use an Obsidian AI plugin';
  const description=mcp?(isNotion?'Connect your preferred assistant using Notion MCP, then copy this prompt into the connected assistant.':'Connect your preferred assistant to your vault with an Obsidian MCP or authorized vault connector, then copy this prompt.'):(isNotion?'Paste this prompt into Notion AI. HTML file support depends on the tools available to your agent.':'Paste this prompt into your installed Obsidian AI assistant. The Recipe Visualizer plugin renders the recipe block.');
  const connection=mcp?(isNotion?'<a class="integration-detail-link" href="https://www.notion.com/help/notion-mcp">Connect Notion MCP ↗</a>':'<p class="integration-help">Use a trusted Obsidian MCP with access to the intended vault and note. No separate Recipe Visualizer MCP is needed.</p>'):'';
  panel.innerHTML=`<section><h2>${title}</h2><p>${description}</p>${connection}<textarea id="integration-prompt" aria-label="${isNotion?'Notion':'Obsidian'} ${mcp?'MCP':'in-app AI'} prompt" readonly rows="7"></textarea><div class="integration-prompt-actions"><button id="copy-integration" type="button" class="rv-button primary">Copy prompt</button><span id="integration-copy-status" role="status"></span><a class="integration-detail-link" href="${isNotion?notionGuide:obsidianGuide}">Full instructions ↗</a>${isNotion?`<a class="integration-detail-link" href="${base}library/recipe-visualizer-template.html" download>Official HTML template ↓</a>`:''}</div></section>`;
  bindPromptCopy(panel,integrationPrompt(platform,method));
 });
}
function cardIcons(card:IntegrationCard){
 if(!card.icons.length){
  const monogram=Array.from(card.name.trim()).slice(0,2).join('').toLocaleUpperCase('en');
  return `<span class="integration-icon integration-monogram" aria-hidden="true">${encode(monogram)}</span>`;
 }
 return `<span class="integration-icons" aria-hidden="true">${card.icons.map(icon=>`<span class="integration-icon" data-icon="${icon}"><img src="${base}integration-icons/${icon}.svg" alt="" width="32" height="32"></span>`).join('')}</span>`;
}

function render(){
 const target=location.hash.slice(1);
 const selected=cards.find(c=>c.id===target);
 if(!selected){
  main.innerHTML=`<header class="integration-hero"><h1 tabindex="-1">Integrations</h1><p>Find your platform by how you work, then choose the setup available today.</p></header><nav class="integration-category-nav" aria-label="Integration categories">${groups.map(group=>`<a class="rv-button" href="#category-${group.id}">${group.name}</a>`).join('')}</nav>`+groups.map(group=>`<section class="integration-group" id="category-${group.id}" aria-labelledby="integration-${group.id}"><header><h2 tabindex="-1" id="integration-${group.id}">${group.name}</h2><p>${group.desc}</p></header><div class="integration-grid">${cards.filter(c=>c.group===group.id).map(c=>`<a class="integration-card" href="#${c.id}"><div class="integration-card-top">${cardIcons(c)}<span class="integration-status" data-native="${Boolean(c.native)}">${encode(c.status)}</span></div><h3>${encode(c.name)}</h3><p>${encode(c.desc)}</p><small>${encode(c.tag)}</small><span class="integration-link">${c.cta??'View guide'} →</span></a>`).join('')}</div></section>`).join('');
  return;
 }
 main.innerHTML=`<nav class="integration-crumb" aria-label="Breadcrumb"><a href="#">Integrations</a> / ${encode(selected.name)}</nav><article class="integration-guide"><header class="integration-hero integration-detail-heading">${cardIcons(selected)}<div><h1 tabindex="-1">${encode(selected.name)}</h1><span class="integration-status" data-native="${Boolean(selected.native)}">${encode(selected.status)}</span><p>${encode(selected.desc)}</p></div></header>${selected.guide?providerGuide(selected.guide):''}${selected.id==='notion'||selected.id==='obsidian'?noteIntegration(selected.id):selected.id==='npm'?methodTabs(npmIntegrationMethods,DEFAULT_NPM_INTEGRATION_METHOD):selected.id==='web'?methodTabs(webMethods,defaultWebMethod):(selected.id==='shopify'||selected.id==='webflow')?methodTabs(siteBuilderMethods,defaultSiteBuilderMethod):selected.id==='wix'?wixNative+methodTabs(wixMethods,'iframe'):details[selected.id]??''}</article>`;
 if(selected.id==='notion'||selected.id==='obsidian'){renderNoteIntegration(selected.id);}else if(selected.id==='npm'){renderNpmIntegration();}else if(selected.id==='web'){renderWebIntegration();}else if(selected.id==='shopify'||selected.id==='webflow'){renderSiteBuilderIntegration(selected.id);}else if(selected.id==='wix'){renderWixIntegration();}
}
function moveToHash(focus=false){
 const target=location.hash.slice(1);
 const category=groups.find(group=>target==='category-'+group.id);
 if(category){
  document.getElementById(target)?.scrollIntoView();
  if(focus)document.getElementById('integration-'+category.id)?.focus({preventScroll:true});
 }else{
  window.scrollTo(0,0);
  if(focus)main.querySelector('h1')?.focus({preventScroll:true});
 }
}
window.addEventListener('hashchange',()=>{render();moveToHash(true);});
render();
if(location.hash.startsWith('#category-'))requestAnimationFrame(()=>moveToHash());
