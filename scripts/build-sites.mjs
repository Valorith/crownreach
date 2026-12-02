import { practiceAssets } from './practice-assets.mjs'
import { build } from 'esbuild'
import { readFile, mkdir, copyFile, cp, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../', import.meta.url))
const files = {
  '/': 'index.html',
  '/app.js': 'app.js',
  '/atlas.js': 'atlas.js',
  '/icons.js': 'icons.js',
  '/miniatures.js': 'miniatures.js',
  '/map.js': 'map.js',
    '/great-chart.js': 'great-chart.js',
    '/soundings-pilot.js': 'soundings-pilot.js',
    '/soundings-atlas.js': 'soundings-atlas.js',
  '/trade.js': 'trade.js',
  '/exchange.js': 'exchange.js',
  '/style.css': 'style.css',
  '/mark.svg': 'mark.svg',
}
const assets = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([url, file]) => [
      url,
      await readFile(path.join(root, 'public', file), 'utf8'),
    ]),
  ),
)
Object.assign(assets, await practiceAssets(root))
const manifest = JSON.parse(await readFile(path.join(root, '.openai/hosting.json'), 'utf8'))
assert.equal(manifest.d1, 'DB')
assert.equal(manifest.static, undefined)
await mkdir(path.join(root, 'dist/.openai'), { recursive: true })
await copyFile(
  path.join(root, '.openai/hosting.json'),
  path.join(root, 'dist/.openai/hosting.json'),
)
await cp(path.join(root, 'drizzle'), path.join(root, 'dist/.openai/drizzle'), { recursive: true })
await build({
  absWorkingDir: root,
  entryPoints: ['worker/index.js'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  outfile: 'dist/server/index.js',
  plugins: [
    {
      name: 'original-atlas-assets',
      setup(build) {
        build.onResolve({ filter: /^crownreach:assets$/ }, () => ({
          path: 'assets',
          namespace: 'atlas',
        }))
        build.onLoad({ filter: /.*/, namespace: 'atlas' }, () => ({
          contents: 'export default ' + JSON.stringify(assets),
        }))
      },
    },
  ],
})
const file = new URL('../dist/server/index.js', import.meta.url)
const mod = await import(file)
assert.equal(typeof mod.default.fetch, 'function')
console.log(
  'Validated Sites Worker at dist/server/index.js (' + (await stat(file)).size + ' bytes).',
)
