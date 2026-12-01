// Independently verify the deterministic hand-in, screenshots and dossier source coverage.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildDossier } from '../vendor/makefun-game.ts';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const first = mkdtempSync(join(tmpdir(), 'lumen-output-a-'));
const second = mkdtempSync(join(tmpdir(), 'lumen-output-b-'));
const fresh = join(mkdtempSync(join(tmpdir(), 'lumen-dossier-')), 'fresh.json');
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
for (const directory of [first, second]) {
  assert.equal(readdirSync(directory).length, 0);
  const run = spawnSync(process.execPath, [join(root, 'main.ts')], { cwd: tmpdir(), env: { ...process.env, MAKEFUN_OUTPUT_DIR: directory }, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const generated = readFileSync(join(directory, 'dossier.json'));
  const rebuilt = Buffer.from(buildDossier(directory, caps));
  assert.deepEqual(generated, rebuilt);
  writeFileSync(fresh, rebuilt);
  assert.equal(spawnSync('cmp', [join(directory, 'dossier.json'), fresh]).status, 0);
}
function manifest(directory, prefix = '') {
  const files = {};
  for (const name of readdirSync(directory).sort()) {
    const absolute = join(directory, name), relative = prefix + name;
    if (statSync(absolute).isDirectory()) Object.assign(files, manifest(absolute, relative + '/'));
    else files[relative] = createHash('sha256').update(readFileSync(absolute)).digest('hex');
  }
  return files;
}
assert.deepEqual(manifest(first), manifest(second));
const dossierBytes = statSync(join(first, 'dossier.json')).size;
assert.ok(dossierBytes <= 1572864);
const dossier = JSON.parse(readFileSync(join(first, 'dossier.json'), 'utf8'));
assert.ok(Buffer.byteLength(dossier.text) <= 163840);
assert.ok(!dossier.text.includes('whole files left out'));
const sourceFiles = readdirSync(join(root, 'game')).filter(name => /\.(js|html)$/.test(name));
for (const file of sourceFiles) assert.ok(dossier.text.includes(file), 'Missing source: ' + file);
const sourceBytes = sourceFiles.reduce((total, file) => total + statSync(join(root, 'game', file)).size, 0);
assert.deepEqual(Object.keys(dossier).sort(), ['cover', 'images', 'schema', 'text']);
assert.equal(dossier.images.length, 4);
assert.equal(dossier.cover, 0);
for (const file of sourceFiles.filter(name => name.endsWith('.js'))) {
  const syntax = spawnSync(process.execPath, ['--check', join(root, 'game', file)], { encoding: 'utf8' });
  assert.equal(syntax.status, 0, syntax.stderr);
}
const report = { ok: true, outputRuns: 2, differentWorkingDirectory: tmpdir(), byteIdentical: true,
  dossierMatchesFreshBuild: true, dossierBytes, sourceBytes, sourceFiles: sourceFiles.length,
  dossierTextBytes: Buffer.byteLength(dossier.text), outputDirectories: [first, second] };
writeFileSync(join(root, 'out-verification.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
