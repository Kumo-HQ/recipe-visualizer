import test from 'node:test';
import assert from 'node:assert/strict';
import { baselineVersion, nextVersion, selectRelease, fetchRegistry, packageName } from './release-version.mjs';

test('starts at patch zero, increments maximum patch, and ignores prereleases', () => {
  assert.equal(nextVersion('0.1', []), '0.1.0');
  assert.equal(nextVersion('0.1', ['0.1.2', '0.1.10', '0.1.99-beta.1', '0.0.12']), '0.1.11');
});
test('manual minor or major bump resets patch', () => {
  assert.equal(nextVersion('0.2', ['0.1.99']), '0.2.0');
  assert.equal(nextVersion('1.0', ['0.9.12']), '1.0.0');
});
test('rejects a stale or invalid baseline', () => {
  assert.throws(() => nextVersion('0.1', ['0.2.0']), /behind/);
  assert.throws(() => baselineVersion('0.01'), /major.minor/);
  assert.throws(() => baselineVersion('0.1.0'), /major.minor/);
});
test('retry of already published commit does not publish another patch', () => {
  const commit = 'a'.repeat(40);
  assert.equal(selectRelease('0.1', {'0.1.0': { recipeVisualizerCommit: commit }}, commit), null);
  assert.equal(selectRelease('0.1', {'0.1.0': { gitHead: commit }}, commit), '0.1.1'); // Manual bootstrap must not suppress first OIDC publish.
  assert.equal(selectRelease('0.1', {'0.1.0': {}}, commit), '0.1.1');
  assert.throws(() => selectRelease('0.1', {}, 'wrong'), /SHA/);
  assert.equal(selectRelease('0.1', {'0.1.2': { recipeVisualizerCommit: 'b'.repeat(40) }}, commit, () => true), null);
});
test('registry treats only 404 as absent, rejects other errors and malformed data', async () => {
  assert.deepEqual(await fetchRegistry(async () => new Response(null, { status: 404 })), {});
  await assert.rejects(fetchRegistry(async () => new Response(null, { status: 503 })), /503/);
  await assert.rejects(fetchRegistry(async () => Response.json({ name: packageName })), /Unexpected/);
  assert.deepEqual(await fetchRegistry(async () => Response.json({ name: packageName, versions: {'0.1.0': {}} })), {'0.1.0': {}});
});
