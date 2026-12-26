import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {readFileSync, writeFileSync, rmSync} from 'node:fs';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(new URL('../webflow.json', import.meta.url)));
const name = 'webflow.dry-run.' + randomUUID() + '.json';
const temporary = new URL('../' + name, import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('../webflow.json', import.meta.url), 'utf8'));
// The pinned CLI requires an id in --no-input mode, even when it won't upload.
// Leave the live manifest unchanged so the interactive share can assign its own id.
manifest.library.id = 'recipe-visualizer-dry-run';
writeFileSync(temporary, JSON.stringify(manifest), {flag:'wx'});
try {
  const result = spawnSync('webflow', ['devlink','import','--dry-run','--no-input','--skip-update-check','--manifest',name], {
    cwd: root, stdio: 'inherit', shell: process.platform === 'win32',
    env: {...process.env, DO_NOT_TRACK:'1'}
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(temporary, {force:true});
}
