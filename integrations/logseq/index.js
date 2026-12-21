'use strict';

const VIEWER = 'https://kumo-hq.github.io/recipe-visualizer/embed/';
const MACRO = ':kumo-recipe';
const PUBLIC_JSON_LIMIT = 8192;

function publicHttps(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function viewerLink(input) {
  if (typeof input !== 'string' || input.length > PUBLIC_JSON_LIMIT) return null;
  try {
    const url = new URL(input.trim());
    // No arbitrary iframe origins, credentials, routes, or inline recipe payloads.
    if (url.origin + url.pathname !== VIEWER || url.username || url.password ||
        !publicHttps(url.searchParams.get('src')) ||
        (url.searchParams.has('displaySrc') && !publicHttps(url.searchParams.get('displaySrc'))) ||
        new URLSearchParams(url.hash.slice(1)).has('recipe')) return null;
    return url.href;
  } catch {
    return null;
  }
}

const escapeAttribute = value => value.replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

function rendererTemplate(link) {
  if (!link) return '<p>Replace PASTE_RECIPE_LINK with a Recipe Visualizer Direct link generated from Public JSON or GitHub URL.</p>';
  const safe = escapeAttribute(link);
  return `<div><iframe title="Interactive Recipe Visualizer" src="${safe}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" width="100%" height="560" style="border:0;display:block"></iframe><a href="${safe}" target="_blank" rel="noopener noreferrer">Open interactive recipe</a></div>`;
}

function registerPlugin(api) {
  api.Editor.registerSlashCommand('Insert Recipe Visualizer', () =>
    api.Editor.insertAtEditingCursor('{{renderer :kumo-recipe, PASTE_RECIPE_LINK}}'));
  api.App.onMacroRendererSlotted(({slot, payload}) => {
    const args = payload?.arguments;
    if (!Array.isArray(args) || args[0]?.trim() !== MACRO) return;
    api.provideUI({
      key: 'recipe-visualizer-' + slot,
      slot,
      reset: true,
      template: rendererTemplate(args.length === 2 ? viewerLink(args[1]) : null),
    });
  });
}

// The Logseq native HTML entry supplies its own SDK global.
if (typeof logseq !== 'undefined') logseq.ready(() => registerPlugin(logseq)).catch(console.error);
if (typeof module !== 'undefined') module.exports = { viewerLink, rendererTemplate, registerPlugin };
