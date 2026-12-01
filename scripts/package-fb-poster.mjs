#!/usr/bin/env node
/**
 * Zip apps/fb-poster for Chrome Load unpacked.
 * Output (versioned name only — do not write a latest.zip):
 *   apps/fb-poster/release/an-hung-land-fb-poster-<version>.zip
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const extDir = join(root, 'apps/fb-poster');
const manifestPath = join(extDir, 'manifest.json');
const releaseDir = join(extDir, 'release');

if (!existsSync(manifestPath)) {
  console.error('Missing apps/fb-poster/manifest.json');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const version = String(manifest.version || '0.0.0').trim();
const baseName = `an-hung-land-fb-poster-${version}`;
const zipPath = join(releaseDir, `${baseName}.zip`);

const readme = readFileSync(join(extDir, 'README.md'), 'utf8');
if (!readme.includes(`${baseName}.zip`)) {
  console.error(
    `apps/fb-poster/README.md download href is a static string and must include ${baseName}.zip after a manifest version bump.`,
  );
  process.exit(1);
}
if (readme.includes('](release/an-hung-land-fb-poster-latest.zip)')) {
  console.error('apps/fb-poster/README.md must not link an-hung-land-fb-poster-latest.zip.');
  process.exit(1);
}

const navPath = join(root, 'apps/web/src/features/public/public-fb-poster-nav.tsx');
const navSource = readFileSync(navPath, 'utf8');
if (
  navSource.includes('an-hung-land-fb-poster-latest.zip') ||
  !navSource.includes('fb-poster/manifest.json')
) {
  console.error(
    'Public header download URL must be built from apps/fb-poster/manifest.json version, not latest.zip.',
  );
  process.exit(1);
}

mkdirSync(releaseDir, { recursive: true });

const include = [
  'manifest.json',
  'popup.html',
  'popup.css',
  'popup.js',
  'filter-listings.mjs',
  'README.md',
];

for (const rel of include) {
  if (!existsSync(join(extDir, rel))) {
    console.error(`Missing required file: apps/fb-poster/${rel}`);
    process.exit(1);
  }
}

if (existsSync(zipPath)) {
  spawnSync('rm', ['-f', zipPath], { stdio: 'inherit' });
}

const zipR = spawnSync('zip', ['-r', zipPath, ...include], {
  cwd: extDir,
  encoding: 'utf8',
});
if (zipR.status !== 0) {
  console.error(zipR.stderr || 'zip failed — install zip(1)');
  process.exit(1);
}

console.log(`OK  ${zipPath}`);
