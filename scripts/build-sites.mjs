import { practiceAssets } from './practice-assets.mjs'
import { build } from 'esbuild'
import { readFile, mkdir, copyFile, cp, stat } from 'node:fs/promises'
import { fileURLToPath,pathToFileURL } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const root = fileURLToPath(new URL('../', import.meta.url))
const unified=process.argv.includes('--unified')
const output=path.join(root,unified?'.crownreach/unified-release/dist':'dist')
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
if(unified){
  const {unifiedAssets}=await import('./unified-assets.mjs')
  await unifiedAssets(root,assets)
}
const manifest = JSON.parse(await readFile(path.join(root, '.openai/hosting.json'), 'utf8'))
assert.equal(manifest.d1, 'DB')
assert.equal(manifest.static, undefined)
await mkdir(path.join(output, '.openai'), { recursive: true })
await copyFile(
  path.join(root, '.openai/hosting.json'),
  path.join(output, '.openai/hosting.json'),
)
await cp(path.join(root, 'drizzle'), path.join(output, '.openai/drizzle'), { recursive: true })
await build({
  absWorkingDir: root,
  entryPoints: [unified?'worker/unified.js':'worker/index.js'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  outfile: path.join(output,'server/index.js'),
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
if(unified)await cp(path.join(root,'world/preview/drizzle'),path.resolve(output,'../world-migrations'),{recursive:true})
const file = pathToFileURL(path.join(output,'server/index.js'))
const mod = await import(file)
assert.equal(typeof mod.default.fetch, 'function')
console.log(
  'Validated '+fileURLToPath(file)+' (' + (await stat(file)).size + ' bytes).',
)
