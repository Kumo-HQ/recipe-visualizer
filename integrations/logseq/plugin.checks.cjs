const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {viewerLink, rendererTemplate, registerPlugin} = require('./index.js');
const base = 'https://kumo-hq.github.io/recipe-visualizer/embed/?src=';
const valid = base + encodeURIComponent('https://example.com/recipe.json') + '&view=graph';
test('accepts a published hosted-JSON Direct link and escapes HTML attributes', () => {
  assert.equal(viewerLink(valid), valid);
  assert.match(rendererTemplate(viewerLink(valid)), /&amp;view=graph/);
  assert.match(rendererTemplate(viewerLink(valid)), /referrerpolicy="no-referrer"/);
});
test('rejects foreign frames, unapproved routes, insecure sources, and inline recipes', () => {
  for (const bad of [valid.replace('kumo-hq', 'unknown'), valid.replace('/embed/', '/playground/'), base + 'http://example.com/recipe.json', base + 'https://user:pass@example.com/recipe.json', valid + '#recipe=hello', valid + '&displaySrc=javascript:alert(1)', valid + '&long=' + 'a'.repeat(8192)]) {
    assert.equal(viewerLink(bad), null, bad);
  }
});
test('registers a native command and handles only its own render slots', async () => {
  let command, slotRenderer, inserted, current;
  registerPlugin({
    App: {onMacroRendererSlotted: callback => {slotRenderer = callback;}},
    Editor: {registerSlashCommand: (label, callback) => {assert.equal(label, 'Insert Recipe Visualizer'); command = callback;}, insertAtEditingCursor: async value => {inserted=value;}},
    provideUI: value => {current=value;},
  });
  await command();
  assert.equal(inserted, '{{renderer :kumo-recipe, PASTE_RECIPE_LINK}}');
  slotRenderer({slot:'foreign', payload:{arguments:[':another', valid]}});
  assert.equal(current, undefined);
  slotRenderer({slot:'rv', payload:{arguments:[':kumo-recipe', valid]}});
  assert.equal(current.slot, 'rv');
  assert.match(current.template, /<iframe/);
  slotRenderer({slot:'rv', payload:{arguments:[':kumo-recipe', 'PASTE_RECIPE_LINK']}});
  assert.doesNotMatch(current.template, /<iframe/);
});


test('loads the pinned SDK locally before the plugin registers', () => {
  const manifest = require('./package.json');
  const lock = require('./package-lock.json');
  const entry = readFileSync(join(__dirname, manifest.main), 'utf8');
  const sdk = './node_modules/@logseq/libs/dist/lsplugin.user.js';
  assert.equal(manifest.dependencies['@logseq/libs'], lock.packages['node_modules/@logseq/libs'].version);
  assert.ok(entry.includes(sdk));
  assert.ok(entry.indexOf(sdk) < entry.indexOf('./index.js'));
});
