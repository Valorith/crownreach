// The Soundings are drawn in odd-row offset coordinates. Water never receives a province ID.
const coast = [
  '....^h....^^.....hh...',
  '..h.h^^..hh^h...h^^h..',
  '..hA.hhh.Bhhhhh.C.hh..',
  '..hh^hG^hhh^h.Hhh^hh..',
  '...r.h.....r.h...h.r..',
  '......................',
  '...Lh....hth.....Ih...',
  '....r.....r.......r...',
  '......................',
  '..r.h...h.Kr.....h.r..',
  '.hh^.hh.hhhh^h..hhJ^..',
  '.h.Fhhh.hEh.hhhh.Dh...',
  '..hh^^hhhh...h^^.hhh..',
  '...hh.h.......h...^...',
]
export const ports = [
  'Hearth Quay',
  'Sunport',
  'Galehaven',
  'Kingsport',
  'Evensong',
  'Briar Quay',
  'Saltglass',
  'Torchmouth',
  'Whitecap Keys',
  'Mirror Steps',
  'Reedhaven',
  'Pearl Roads',
]
export const portRing = [0, 6, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11]
export const regions = [
  'Tern March',
  'Crown Divide',
  'Amber Coast',
  'Mirror Reach',
  'Reed Country',
  'Western Fens',
]
const capitals = 'ABCDEFGHIJKL'
const roots = [
  'Tern',
  'Gannet',
  'Alder',
  'Cairn',
  'Ochre',
  'Sable',
  'Ash',
  'Copper',
  'Heather',
  'Slate',
  'Marsh',
  'Fox',
  'Glass',
  'Otter',
  'Sedge',
  'Brass',
  'Gull',
  'Rowan',
  'Larch',
  'Mist',
  'Pearl',
  'Lime',
]
const landmarks = {
  '7,3': 'Kingshollow Pass',
  '5,10': 'Foxbridge Narrows',
  '10,6': 'Meridian Light',
  '4,7': 'Mother-of-Pearl Light',
  '18,7': 'The Far Lantern',
  '9,6': 'Grey Pilots’ Rest',
  '11,6': 'Keelbreaker Head',
  '10,7': 'South Stair',
  '3,3': 'Tern Spice Gardens',
  '9,3': 'Crown Cedar Groves',
  '16,3': 'Amber Dye Gardens',
  '18,11': 'Mirror Saffron Steps',
  '9,12': 'Reed Timberyards',
  '4,11': 'Briar Indigo Beds',
}
const names = ['Reach', 'Fell', 'Watch', 'Roads', 'Downs', 'Weald', 'Terraces']
export const greatSites = []
export const portTiles = []
const raw = []
for (const [row, line] of coast.entries())
  for (const [col, mark] of [...line].entries()) {
    if (mark === '.') continue
    const q = col - Math.floor(row / 2),
      r = row
    const x = 46 + (col + (row % 2) / 2) * 45,
      y = 52 + row * 39
    raw.push({ q, r, col, row, mark, xy: [x, y] })
  }
const home = Array.from({ length: 6 }, (_, i) => raw.find((s) => s.mark === capitals[i]))
const distance = (a, b) =>
  Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r))
const beaconKeys = new Set(['4,3', '10,1', '17,1', '19,10', '8,10', '5,12', '10,6', '4,7', '18,7'])
const gateKeys = ['3,4', '10,3', '17,4', '17,9', '8,9', '2,9']
const estateKeys = new Set(['3,3', '9,3', '16,3', '18,11', '9,12', '4,11'])
function terrainKind(site, key, port) {
  if (port >= 0) return 0
  if (beaconKeys.has(key)) return 2
  if (site.mark === '^') return 1
  if (site.mark === 'r' || gateKeys.includes(key)) return 3
  if (estateKeys.has(key)) return 6
  return (site.col + 2 * site.row) % 4 === 0 ? 5 : 4
}
for (const s of raw) {
  const key = s.col + ',' + s.row
  const port = capitals.indexOf(s.mark)
  const isle = home.reduce((best, h, i) => (distance(s, h) < distance(s, home[best]) ? i : best), 0)
  const kind = terrainKind(s, key, port)
  const address = String.fromCharCode(65 + s.col) + (s.row + 1)
  const name =
    port >= 0 ? ports[port] : (landmarks[key] ?? roots[s.col] + ' ' + names[kind] + ' · ' + address)
  Object.assign(s, {
    id: -1,
    isle,
    kind,
    port,
    name,
    address,
    axial: [s.q, s.r],
    estate: kind === 6,
  })
}
// Keep the six historic capital IDs so seat rotation and merchant home identity stay stable.
for (let i = 0; i < 6; i++) greatSites[i * 4] = home[i]
let id = 0
for (const s of raw) {
  if (!home.includes(s)) {
    while (greatSites[id]) id++
    greatSites[id] = s
  }
}
greatSites.forEach((s, i) => {
  s.id = i
  if (s.port >= 0) portTiles[s.port] = i
})
export const greatEdges = [],
  openEdges = [],
  ferryEdges = []
export const greatGraph = greatSites.map(() => [])
function link(a, b, group) {
  if (a === b || greatGraph[a].includes(b)) return
  greatGraph[a].push(b)
  greatGraph[b].push(a)
  greatEdges.push([a, b])
  if (group) group.push([a, b])
}
for (const s of greatSites)
  for (const t of greatSites) if (t.id > s.id && distance(s, t) === 1) link(s.id, t.id)
export const freightCuts = [
  [0, 2],
  [1, 5],
  [2, 4],
  [3, 5],
  [0, 4],
  [1, 3],
  [6, 10],
  [7, 9],
  [8, 11],
]
// Civilian freight calls at the harbour. Foreign landings arrive at its coastal gate.
const gates = gateKeys.map((key) => raw.find((s) => s.col + ',' + s.row === key).id)
// Each of the three island relays has a north and south approach. The diagonal
// passages bypass the relay at an exposed roadstead. Merchant vessels use the port network.
const at = (x, y) => raw.find((s) => s.col === x && s.row === y).id
const relays = [portTiles[11], at(9, 6), portTiles[8]]
const landings = [at(4, 7), at(10, 7), at(18, 7)]
for (let i = 0; i < 3; i++) {
  link(gates[i], relays[i], ferryEdges)
  link(gates[5 - i], landings[i], ferryEdges)
  link(gates[i], gates[5 - ((i + 1) % 3)], openEdges)
  link(gates[5 - i], gates[(i + 1) % 3], openEdges)
}
link(portTiles[6], portTiles[7], ferryEdges)
link(portTiles[10], portTiles[9], ferryEdges)
link(landings[0], relays[1], ferryEdges)
link(at(11, 6), relays[2], ferryEdges)
const seaEdges = [...ferryEdges, ...openEdges]
export function seaLink(a, b) {
  return seaEdges.some(([u, v]) => (u === a && v === b) || (u === b && v === a))
}
export function oceanCut(a, b) {
  return openEdges.some(([u, v]) => (u === a && v === b) || (u === b && v === a))
}
const stagingAddresses = ['C4', 'K3', 'P4', 'S13', 'I12', 'D11']
export const stagingTiles = stagingAddresses.map(
  (address) => greatSites.find((s) => s.address === address).id,
)
export const flagshipLimit = 18
export function expeditionReady(board, connected) {
  const holdings = [...connected]
  if (holdings.length < 12) return false
  const roadsteads = holdings.filter((id) => board[id].kind === 3)
  return new Set(roadsteads.map((id) => board[id].isle)).size >= 2
}
