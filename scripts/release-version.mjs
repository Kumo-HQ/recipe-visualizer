import { readFile, writeFile, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const stablePattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const baselinePattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export const packageName = '@kumo-hq/recipe-visualizer';

export function baselineVersion(baseline) {
  if (!baselinePattern.test(baseline)) throw new Error('Release baseline must be major.minor, e.g. 0.1');
  return baseline + '.0';
}

export function nextVersion(baseline, versions) {
  const [major, minor] = baselineVersion(baseline).split('.').map(Number);
  let patch = -1;
  for (const version of versions) {
    if (!stablePattern.test(version)) continue;
    const [a, b, c] = version.split('.').map(Number);
    if (a > major || (a === major && b > minor)) {
      throw new Error('Release baseline is behind published version ' + version);
    }
    if (a === major && b === minor) patch = Math.max(patch, c);
  }
  return major + '.' + minor + '.' + (patch + 1);
}

export async function fetchRegistry(fetcher = fetch) {
  const url = 'https://registry.npmjs.org/' + encodeURIComponent(packageName);
  const response = await fetcher(url, {
    headers: { accept: 'application/json', 'cache-control': 'no-cache' },
    signal: AbortSignal.timeout(30000),
  });
  if (response.status === 404) return {};
  if (!response.ok) throw new Error('npm registry request failed: HTTP ' + response.status);
  const data = await response.json();
  if (data.name !== packageName || !data.versions || typeof data.versions !== 'object' || Array.isArray(data.versions)) {
    throw new Error('Unexpected npm registry response');
  }
  return data.versions;
}

export function selectRelease(baseline, versions, commit, isAncestor = () => false) {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('Invalid source commit SHA');
  if (Object.values(versions).some(v => v.recipeVisualizerCommit === commit)) {
    return null;
  }
  if (Object.values(versions).some(v => /^[0-9a-f]{40}$/.test(v.recipeVisualizerCommit ?? '') && isAncestor(commit, v.recipeVisualizerCommit))) {
    return null;
  }
  return nextVersion(baseline, Object.keys(versions));
}

async function main() {
  const manifestPath = resolve(process.argv[2] ?? 'dist-package/package.json');
  const commit = process.env.GITHUB_SHA;
  const output = process.env.GITHUB_OUTPUT;
  if (!output) throw new Error('Run release preparation in GitHub Actions');
  const config = JSON.parse(await readFile(new URL('../package-release.json', import.meta.url), 'utf8'));
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.name !== packageName || manifest.private || manifest.version !== baselineVersion(config.baseline)) {
    throw new Error('Unexpected staged package manifest');
  }
  const versions = await fetchRegistry();
  if (!Object.keys(versions).length) throw new Error('Package must first be created on npm; see .github/workflows/README.md');
  const version = selectRelease(config.baseline, versions, commit, (older, newer) => {
    const result = spawnSync('git', ['merge-base', '--is-ancestor', older, newer]);
    if (result.status === 0) return true;
    if (result.status === 1) return false;
    throw new Error('Could not compare published source commit; refusing to publish an uncertain release');
  });
  if (version === null) {
    console.log('Source commit already published or superseded; skipping.');
    await appendFile(output, 'publish=false\n');
    return;
  }
  manifest.version = version;
  manifest.recipeVisualizerCommit = commit;
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  await appendFile(output, 'publish=true\nversion=' + version + '\n');
  console.log('Prepared ' + packageName + '@' + version);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
