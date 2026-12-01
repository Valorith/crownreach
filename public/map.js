import { greatSites, greatGraph, greatEdges, openEdges, oceanCut } from './great-chart.js'
// Public geography is identical in every match. Ownership and garrisons live on the server.
export const computerStyles = { expansion: 'Expansion', trade: 'Trade', discovery: 'Discovery' }
export const houses = [
  ['House Solmere', '#e5a94f', 'Sun'],
  ['House Marrow', '#d77a76', 'Rose'],
  ['House Thistle', '#a394cb', 'Star'],
  ['House Viridian', '#86b76d', 'Leaf'],
  ['House Azure', '#75b7d9', 'Wave'],
  ['House Argent', '#d3cacf', 'Moon'],
]
export const isles = [
  ['Westmere', 194, 202, 1.07, 0],
  ['Aurelia', 485, 153, 1.02, 12],
  ['Stormholt', 788, 209, 0.99, -13],
  ['Caerwyn', 807, 458, 1.02, 9],
  ['Isle of Vesper', 496, 501, 1.08, -6],
  ['Thornwake', 187, 455, 0.96, 12],
]
const names = [
  ['Hearth Quay', 'Ashen Fell', 'Dawnwatch', 'Brinecourt'],
  ['Sunport', 'Gilder Ridge', 'High Lantern', 'Saffron Sound'],
  ['Galehaven', 'Cinder Tor', 'Stormglass', 'Osprey Reach'],
  ['Kingsport', 'Cairn Heights', 'Sable Light', 'Mirror Bay'],
  ['Evensong', 'Duskwood', 'Starfall', 'Velvet Strand'],
  ['Briar Quay', 'Foxglove', 'Whitewick', 'Mosswater'],
]
export const kinds = ['Harbour', 'Highlands', 'Beacon', 'Roadstead', 'Lowlands', 'Woodland', 'Export estate']
// Four point-up hexes per island. Axial edge contact matches the five land routes.
export const tileRadius = 43
const islandLetters = ['W', 'A', 'S', 'C', 'V', 'T']
const axial = [
  [-1, 0],
  [0, -1],
  [1, -1],
  [0, 0],
]
export const offsets = axial.map(([q, r]) => [
  Math.sqrt(3) * tileRadius * (q + r / 2 + 0.25),
  tileRadius * 1.5 * (r + 0.5),
])
export function point(isle, x, y) {
  const [, cx, cy, s, deg] = isles[isle],
    a = (deg * Math.PI) / 180
  return [
    cx + s * (x * Math.cos(a) - y * Math.sin(a)),
    cy + s * (x * Math.sin(a) + y * Math.cos(a)),
  ]
}
export const sites = isles.flatMap((_, i) =>
  offsets.map(([x, y], j) => ({
    id: i * 4 + j,
    name: names[i][j],
    isle: i,
    kind: j,
    address: islandLetters[i] + (j + 1),
    axial: axial[j],
    xy: point(i, x, y),
  })),
)
export const edges = []
for (let i = 0; i < 6; i++) {
  const a = i * 4,
    b = ((i + 1) % 6) * 4
  for (const [x, y] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [1, 3],
  ])
    edges.push([a + x, a + y])
  edges.push([a + 2, b], [a + 3, b + 1])
}
function adjacency(routes) {
  return sites.map((s) =>
    routes.filter((e) => e.includes(s.id)).map((e) => (e[0] === s.id ? e[1] : e[0])),
  )
}
export const coastalEdges = [...edges]
const coastalNeighbors = adjacency(coastalEdges)
export const passages = [
  [3, 15],
  [7, 19],
  [11, 23],
]
edges.push(...passages)
export const neighbors = adjacency(edges)
export const boardSites = g => g?.chart === 'soundings' ? greatSites : sites
export const charts = {
  soundings: { name: 'The Great Soundings', brief: '120 provinces · 12 trading ports · 18 seasons. Cross the Crown Divide by land or compete for its weather-bound island relay.' },
  lantern: {
    name: 'The Lantern Sea',
    brief:
      'Three passages reach opposite roadsteads. Saffron captains need two coastal legs to reach their second main buyer. For even trade openings with six captains, choose the Needle Straits.',
  },
  straits: {
    name: 'The Needle Straits',
    brief:
      'Recommended for six captains. Every home export has a sheltered buyer one island away and a buyer across an open cut. Six cuts reach distant beacons. Opposite harbours take a relay.',
  },
}
export function chartId(id = 'lantern') {
  if (typeof id !== 'string' || !Object.hasOwn(charts, id))
    throw Error('Choose a chart in the current atlas.')
  return id
}
const cuts = Array.from({ length: 6 }, (_, i) => [4 * i + 3, 4 * ((i + 2) % 6) + 2])
const straitEdges = [...coastalEdges, ...cuts],
  straitNeighbors = adjacency(straitEdges)
export const seaPassages = (id) => (id === 'soundings' ? openEdges : id === 'straits' ? cuts : passages)
export const chartEdges = (chart) =>
  chart?.chart === 'soundings' ? greatEdges :
  chart?.chart === 'straits'
    ? straitEdges
    : chart && (chart.chartVersion ?? 1) < 2
      ? coastalEdges
      : edges
export function connections(chart) {
  if (chart?.chart === 'soundings') return greatGraph
  if (chart?.chart === 'straits') return straitNeighbors
  return chart && (chart.chartVersion ?? 1) < 2 ? coastalNeighbors : neighbors
}
// Replacement links visible to the owner of a cut-off group.
export function reliefProvinces(g, id) {
  if (!g || g.cells[id]?.owner !== g.you || g.cells[id].supplied) return []
  const network = connections(g)
  const isolated = new Set([id])
  for (const at of isolated) {
    for (const n of network[at]) {
      if (g.cells[n]?.owner === g.you) isolated.add(n)
    }
  }
  const links = boardSites(g).filter(
    ({ id: n }) =>
      !isolated.has(n) &&
      network[n].some((i) => isolated.has(i)) &&
      (n === g.home || network[n].some((i) => g.cells[i]?.supplied)),
  )
  return links.map((s) => s.id)
}
export function isPassage(a, b, chart) {
  if (chart?.chart === 'soundings') return oceanCut(a,b)
  return (
    passages.some(([u, v]) => (a === u && b === v) || (a === v && b === u)) ||
    cuts.some(([u, v]) => (a === u && b === v) || (a === v && b === u))
  )
}

// The same seat-filtered view feeds the plotting desk and the practice admiral.
export function charterApproaches(view, draft = [], house = null) {
  if (!view.charters?.length || draft.length >= 2 || view.plan) return []
  const rivals = new Set(view.charters.map(c => c.house).filter(p => p !== view.you && (house === null || p === house)))
  if (!rivals.size) return []
  const used = new Set(draft.map(order => order.at))
  const terrain = boardSites(view)
  const candidates = []
  for (const [at, cell] of view.cells.entries()) {
    if (cell?.owner !== view.you || cell.force < 2 || used.has(at)) continue
    const amount = cell.force - 1
    for (const to of connections(view)[at]) {
      const target = view.cells[to]
      if (!target || !rivals.has(target.owner)) continue
      const power = amount + Number(cell.supplied && view.tech.includes('cartography'))
      const guard = target.force + Number(terrain[to].kind === 1)
      const margin = power - guard
      const roadstead = terrain[to].kind === 3
      const rank = Number(margin > 0) * 2 + Number(roadstead)
      candidates.push({ at, to, amount, power, guard, margin, rank })
    }
  }
  return candidates.sort((a, b) => b.rank - a.rank || b.margin - a.margin)
}

export function charterApproach(view, draft = [], house = null) {
  return charterApproaches(view, draft, house)[0] ?? null
}
