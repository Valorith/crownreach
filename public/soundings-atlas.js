import {
  greatSites as sites,
  greatGraph,
  greatEdges,
  openEdges,
  ferryEdges,
  oceanCut,
  seaLink,
} from './great-chart.js'
import { houses, kinds, reliefProvinces } from './map.js'
const radius = 25.1
const hex = Array.from({ length: 6 }, (_, i) => {
  const a = ((60 * i - 90) * Math.PI) / 180
  return [+(radius * Math.cos(a)).toFixed(2), +(radius * Math.sin(a)).toFixed(2)]
})
const outline = 'M' + hex.join('L') + 'Z'
const colours = ['#b8c5a6', '#a1ae98', '#d6c88e', '#c6b58b', '#c4ca9d', '#99b28d', '#d9be82']
const glyph = ['port', 'mount', 'tower', 'road', null, 'pine', null]
const p = (id) => sites[id].xy
export function greatRoute(a, b) {
  const [x, y] = p(a),
    [u, v] = p(b)
  if (!seaLink(a, b)) return 'M' + [x, y] + 'L' + [u, v]
  const dx = u - x,
    dy = v - y,
    side = a < b ? 1 : -1
  const lift = oceanCut(a, b) ? 0.16 : 0.09
  return (
    'M' +
    [x, y] +
    'Q' +
    [(x + u) / 2 + dy * lift * side, (y + v) / 2 - dx * lift * side] +
    ' ' +
    [u, v]
  )
}
const ridges =
  '<path d="m-18 7 9-15 4 5 8-12 13 22-12-3-5 4Z" fill="#7e9482" stroke="#657966"/><path d="m3-15 6 10-4-2-2 3-2-2-3 4Z" fill="#eee6c9"/>'
const woodland =
  '<use href="#pine" transform="translate(-8 1) scale(.7)"/><use href="#pine" transform="translate(4 -4) scale(.9)"/><use href="#pine" transform="translate(10 5) scale(.65)"/>'
const fields =
  '<path d="m-13-3 14-7 11 5-14 8Zm2 7 13-6 6 3-14 7Z" fill="#aa945e" stroke="#887c57"/><path d="m-9-3 12-5m-8 6 12-5m-13 11 8-4" stroke="#e0cd90"/>'
const rolling =
  '<path d="M-17 4q7-8 13-5t16-4m-25 12q6-6 12-4t12-5" fill="none" stroke="#95a580" stroke-width="1.1"/>'
function illustration(s) {
  if (s.kind === 1) return ridges
  if (s.kind === 5) return woodland
  if (s.kind === 6) return fields
  if (s.kind === 4) return rolling
  return '<use href="#' + glyph[s.kind] + '" transform="scale(.78)"/>'
}
const occupied = new Set(sites.map((s) => s.q + ',' + s.r))
const directions = [
  [1, -1],
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
]
const shoreline = sites
  .flatMap((s) =>
    directions.flatMap(([dq, dr], i) => {
      if (occupied.has(s.q + dq + ',' + (s.r + dr))) return []
      const a = hex[i],
        b = hex[(i + 1) % 6]
      return 'M' + [s.xy[0] + a[0], s.xy[1] + a[1]] + 'L' + [s.xy[0] + b[0], s.xy[1] + b[1]]
    }),
  )
  .join('')
const shelf =
  '<path d="' +
  shoreline +
  '" fill="none" stroke="#8cb1a1" stroke-width="12" opacity=".13"/>' +
  '<path d="' +
  shoreline +
  '" fill="none" stroke="#b6cbb3" stroke-width="5" opacity=".42"/>'
const timber =
  '<path d="m-17 8 6-4m-4 8 7-5m13-16 4-3" stroke="#718c6a" fill="none" stroke-width=".8"/>'
const terrain =
  shelf +
  sites
    .map((s) => {
      const water =
        s.kind === 0 || s.kind === 3
          ? '<path d="M-21 11q9-4 14-1t12 2 16-4l-1 4-20 12Z" fill="#67a49b"/><path d="M-18 13q6-2 11 0t12 1 12-3" fill="none" stroke="#c5d4af" stroke-width="1"/>'
          : ''
      const meadow =
        s.kind === 4
          ? '<use href="#pine" transform="translate(' +
            ((s.id % 3) * 7 - 11) +
            ' -6) scale(.39)"/><path d="m8 8 4-2m-2 4 4-2" stroke="#8f9a70"/>'
          : ''
      return (
        '<g transform="translate(' +
        s.xy +
        ')"><path d="' +
        outline +
        '" transform="translate(0 3.1)" fill="#766149" stroke="#475a50"/><path d="' +
        outline +
        '" fill="' +
        colours[s.kind] +
        '" stroke="#d8d1a9" stroke-width=".95"/><path d="' +
        outline +
        '" fill="url(#paper)"/>' +
        water +
        meadow +
        (s.kind === 5 ? timber : '') +
        illustration(s) +
        '</g>'
      )
    })
    .join('')
const seas = [...ferryEdges, ...openEdges]
  .map(
    ([a, b]) =>
      '<path class="lane ' +
      (oceanCut(a, b) ? 'passage' : 'sea') +
      '" d="' +
      greatRoute(a, b) +
      '"/>',
  )
  .join('')
export const greatLibrary =
  '<g id="great-relief">' + terrain + '</g><g id="great-lanes">' + seas + '</g>'
export function soundingsAtlas(g, selected, dest, zoom, draft, compact, market) {
  const active = sites[selected],
    near = new Set(active ? greatGraph[active.id] : []),
    relief = new Set(g ? reliefProvinces(g, selected) : [])
  const width = compact ? 210 : 375,
    height = compact ? 147 : 250
  const clamp = (v, top) => Math.max(0, Math.min(top, v))
  const vb =
    zoom && active
      ? [
          clamp(active.xy[0] - width / 2, 1000 - width),
          clamp(active.xy[1] - height / 2, 660 - height),
          width,
          height,
        ]
      : '0 0 1000 660'
  const pieces = [],
    hits = [],
    lanes = []
  if (g && !market) {
    for (const [a,b] of greatEdges) {
      if (g.cells[a]?.supplied && g.cells[b]?.supplied)
        lanes.push('<path class="lane supply" d="' + greatRoute(a,b) + '"/>')
    }
  }
  if (!market && active)
    for (const n of near)
      lanes.push('<path class="lane lit" d="' + greatRoute(active.id, n) + '"/>')
  for (const o of draft)
    if (o.type === 'march') lanes.push('<path class="plotted" d="' + greatRoute(o.at, o.to) + '"/>')
  for (const s of sites) {
    const cell = g?.cells[s.id],
      owner = cell?.owner,
      colour = owner != null ? houses[owner][1] : null
    if (!market) {
      let ink = ''
      if (g && !cell) ink = '<path d="' + outline + '" fill="#294e50" opacity=".29"/>'
      if (colour)
        ink =
          '<path d="' +
          outline +
          '" fill="none" stroke="' +
          colour +
          '" stroke-width="2.8"/><path d="M-13-5v-13m1 0 11 1-2 3 2 3-11-1Z" stroke="#394c41" fill="' +
          colour +
          '"/><use href="#sigil-' +
          owner +
          '" color="#35463e" transform="translate(-11 -17) scale(.22)"/>'
      if (cell)
        ink +=
          '<use href="#company" transform="translate(8 6) scale(.64)"/><rect x="9" y="4" rx="3" width="10" height="9" fill="' +
          (colour || '#d9cfac') +
          '" stroke="#5b6555" stroke-width=".7"/><text class="force" x="14" y="11" text-anchor="middle" style="font-size:8px">' +
          cell.force +
          '</text>'
      if (cell?.market)
        ink += '<g transform="translate(-12 3)" stroke="#60583f" stroke-width=".8"><path d="M-4 0h8v5h-8Z" fill="#dec598"/><path d="m-5 0 2-4h6l2 4Z" fill="#b77c5d"/><path d="M0-4v4" stroke="#ffe6a5"/></g>'
      if (g?.clashes?.includes(s.id))
        ink += '<g transform="translate(13 -12)"><circle r="4.5" fill="#754a42" stroke="#f1dbab"/><path d="m-2.4-2.4 4.8 4.8m0-4.8-4.8 4.8" stroke="#f8e9bd" stroke-width="1.1"/></g>'
      if (zoom) ink += '<text class="tile-address" x="-15" y="14">' + s.address + '</text>'
      if (ink) pieces.push('<g transform="translate(' + s.xy + ')">' + ink + '</g>')
      hits.push(
        '<path transform="translate(' +
          s.xy +
          ')" class="province' +
          (s.id === selected ? ' active' : '') +
          (near.has(s.id) ? ' adjacent' : '') +
          (s.id === dest ? ' target' : '') +
          (relief.has(s.id) ? ' relief' : '') +
          '" data-site="' +
          s.id +
          '" data-hex="' +
          s.address +
          '" d="' +
          outline +
          '" role="button" tabindex="' +
          (s.id === (selected ?? 0) ? 0 : -1) +
          '" aria-pressed="' +
          (s.id === selected) +
          '" aria-label="' +
          s.name +
          ', ' +
          s.address +
          ', ' +
          kinds[s.kind] +
          (g
            ? cell
              ? ', ' +
                (owner === g.you ? 'your' : owner == null ? 'free' : houses[owner][0]) +
                ' province, ' +
                cell.force +
                ' companies' + (cell.supplied === false ? ', isolated' : '') +
                (relief.has(s.id) ? ', supply route' : '')
              : ', uncharted'
            : '') +
          '"><title>' +
          s.name +
          '</title></path>',
      )
    }
  }
  return (
    '<svg id="chart" class="great-board" viewBox="' +
    (Array.isArray(vb) ? vb.join(' ') : vb) +
    '" aria-label="The Great Soundings, 120 playable provinces"><rect x="-100" y="-100" width="1200" height="860" fill="url(#sea)"/><rect width="1000" height="660" fill="url(#surf)"/><rect width="1000" height="660" fill="url(#grid)"/><g class="nohit">' +
    (market ? '' : '<use href="#great-lanes"/>') +
    '<use href="#great-relief"/>' +
    lanes.join('') +
    pieces.join('') +
    (!zoom && !market
      ? '<g class="sound-label"><text x="210" y="38">TERN MARCH</text><text x="705" y="44">THE CROWN DIVIDE</text><text x="516" y="267">M E R I D I A N　 S O U N D</text><text x="498" y="623">THE REED COUNTRIES</text></g>'
      : '') +
    '</g>' +
    hits.join('') +
    '</svg>'
  )
}
