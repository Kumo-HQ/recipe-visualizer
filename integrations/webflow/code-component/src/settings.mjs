export const viewOptions = ['Use recipe settings', 'Graph', 'Gantt', 'Table'];
export const colorOptions = ['Use recipe settings', 'Auto', 'Light', 'Dark'];

/** @param {string} value @param {string} label */
export function publicHttps(value, label) {
  let url;
  try { url = new URL(value.trim()); }
  catch { throw new Error(label + ': enter a public HTTPS URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error(label + ': enter a public HTTPS URL.');
  }
  url.hash = '';
  return url.href;
}

/** @param {string} view @param {string} colorScheme */
export function overrides(view, colorScheme) {
  return {
    ...(view === 'Graph' ? {view:'graph'} : view === 'Gantt' ? {view:'gantt'} : view === 'Table' ? {view:'table'} : {}),
    ...(colorScheme === 'Auto' ? {colorScheme:'auto'} : colorScheme === 'Light' ? {colorScheme:'light'} : colorScheme === 'Dark' ? {colorScheme:'dark'} : {})
  };
}
