import { soundingsAtlas, greatRoute } from './soundings-atlas.js'
import { sealDie } from './icons.js'
import { harbourPieces, companyPiece, cutter } from './miniatures.js'
import {
  isles,
  sites,
  offsets,
  tileRadius,
  reliefProvinces,
  point,
  chartEdges,
  seaPassages,
  charts,
  connections,
  isPassage,
  houses,
} from './map.js'
const f = (n) => Math.round(n * 10) / 10
const path = (poly) => 'M' + poly.map((p) => p.map(f).join(',')).join('L') + 'Z'
function rng(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
function coastline(i) {
  const rand = rng(997 + i * 691)
  const shape = []
  // Each outline has hand-placed headlands and coves before its two scales of coastal detail.
  const profiles = [
    [1, 0.94, 1.15, 0.91, 0.72, 0.92, 1.12, 0.88, 1.07, 1.13, 0.78, 0.84, 0.97, 1.16, 0.79, 0.9],
    [0.89, 1.18, 1.32, 0.86, 0.76, 0.9, 1.05, 0.93, 1.05, 0.9, 0.78, 1.16, 0.95, 0.9, 1.14, 0.83],
    [1.1, 0.81, 0.99, 0.81, 1.14, 0.86, 1.02, 0.79, 1.01, 1.15, 0.78, 0.98, 1.26, 0.85, 1.12, 0.76],
    [0.79, 1.1, 0.92, 0.78, 1.05, 1.23, 0.88, 0.95, 1.08, 0.86, 1.07, 0.82, 0.79, 1.1, 1.2, 0.85],
    [1.16, 0.97, 0.83, 1.19, 1, 0.79, 0.92, 1.01, 0.91, 0.83, 1.2, 0.89, 0.78, 1.18, 0.99, 0.86],
    [0.85, 1.16, 0.93, 1.03, 0.76, 1.15, 0.88, 0.81, 1.14, 0.9, 1.08, 0.81, 1.19, 0.92, 0.82, 1.13],
  ]
  for (let j = 0; j < 32; j++) {
    const a = (j * Math.PI) / 16,
      k = Math.floor(j / 2),
      profile = j % 2 ? (profiles[i][k] + profiles[i][(k + 1) % 16]) / 2 : profiles[i][k]
    const r = profile * (0.94 + rand() * 0.13)
    shape.push([
      122 * r * Math.cos(a) + 12 * Math.sin(2 * a + i),
      81 * r * Math.sin(a) + 8 * Math.cos(3 * a),
    ])
  }
  function rough(points, amp) {
    return points.flatMap(([x, y], j) => {
      const [u, v] = points[(j + 1) % points.length],
        w = (rand() - 0.5) * amp
      return [
        [x, y],
        [(x + u) / 2 + (v - y) * w, (y + v) / 2 - (u - x) * w],
      ]
    })
  }
  return rough(rough(shape, 0.52), 0.64)
}
const coasts = isles.map((_, i) => coastline(i))
const outline = (i) => path(coasts[i].map(([x, y]) => point(i, x, y)))
function tileFace(site, radius) {
  const [ox, oy] = offsets[site.kind]
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180
    return point(site.isle, ox + Math.cos(a) * radius, oy + Math.sin(a) * radius)
  })
}
const topRings = sites.map((s) => tileFace(s, tileRadius - 1.6))
const provinces = topRings.map(path)
const tileBeds = topRings.map((ring, id) => {
  const sides = ring.map(([x, y], i) => {
    const [nx, ny] = ring[(i + 1) % 6]
    if (nx >= x) return ''
    const d = path([[x, y], [nx, ny], [nx, ny + 6], [x, y + 6]])
    const pigment = ny > y ? '#96794f' : '#705d45'
    return '<path d="' + d + '" fill="' + pigment + '" stroke="#594f3c" stroke-width=".65"/>'
  }).join('')
  return '<path d="' + provinces[id] + '" transform="translate(3 8)" fill="#173b3d" opacity=".58"/>' + sides
}).join('')
export function route(a, b, chart) {
  if (chart?.chart === 'soundings') return greatRoute(a,b)
  const [x, y] = sites[a].xy,
    [u, v] = sites[b].xy
  if (isPassage(a, b) && Math.abs(a - b) === 12) {
    const min = Math.min(a, b)
    const controls = {
      3: [
        [288, 425],
        [690, 334],
      ],
      7: [
        [370, 284],
        [311, 574],
      ],
      11: [
        [759, 365],
        [366, 415],
      ],
    }[min]
    const [start, end] = a < b ? controls : [controls[1], controls[0]]
    return (
      'M' +
      f(x) +
      ' ' +
      f(y) +
      'C' +
      start.join(' ') +
      ' ' +
      end.join(' ') +
      ' ' +
      f(u) +
      ' ' +
      f(v)
    )
  }
  if (isPassage(a, b)) return 'M' + f(x) + ' ' + f(y) + 'Q500 345 ' + f(u) + ' ' + f(v)
  const direction = a < b ? 1 : -1
  return (
    'M' +
    f(x) +
    ' ' +
    f(y) +
    ' Q' +
    f((u + x) / 2 + direction * (v - y) * 0.1) +
    ' ' +
    f((v + y) / 2 - direction * (u - x) * 0.1) +
    ' ' +
    f(u) +
    ' ' +
    f(v)
  )
}
const defs = `<defs>
 <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#c0d3b3" stroke-opacity=".12" stroke-width=".7"/><path d="M30 32h4m-2-2v4" stroke="#bfd2b6" opacity=".18" stroke-width=".8"/></pattern>
 <pattern id="surf" width="68" height="46" patternUnits="userSpaceOnUse"><path d="M3 11q4-2 8 0t8 0m31 15q3-2 6-1t6 0M17 40q3-1 5 0m1-23 4 0" fill="none" stroke="#a5ccc1" opacity=".24" stroke-width=".95"/></pattern>
 <pattern id="paper" width="8" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".65" fill="#655c44" opacity=".23"/><path d="m5 6 1-1" stroke="#fff3be" opacity=".42"/></pattern>
 <linearGradient id="land" x2=".8" y2="1"><stop stop-color="#e3d5a2"/><stop offset=".55" stop-color="#bec397"/><stop offset="1" stop-color="#91a887"/></linearGradient>
 <radialGradient id="sea" gradientUnits="userSpaceOnUse" cx="525" cy="280" r="800"><stop stop-color="#407579"/><stop offset=".65" stop-color="#2b575e"/><stop offset="1" stop-color="#183a44"/></radialGradient>
 <g id="mount" stroke-linejoin="round"><path d="m-19 7 12-17 4 4 7-12L21 6 7 9Z" fill="#abb396" stroke="#5f7366" stroke-width=".85"/><path d="m4-18 3 12 3-1 11 13-14 3-5-11-4 4Z" fill="#758b79"/><path d="m-7-10 3 6 2-2-2 8-4 5-2-1 3-10-6 7Z" fill="#93a18a"/><path d="m4-18 4 12-4-4-3 4 1-5-4 6Z" fill="#e9e4c9"/><path d="m4-4 4 8m0-8 6 8m-20-2-2 4" fill="none" stroke="#566f61" stroke-width=".75"/></g>
 <g id="pine"><path d="m0-11-4 7h2l-4 7 5-1v3h2V2l5 1-4-7h2z" fill="#5d7964" stroke="#465f55" stroke-width=".75"/><path d="m0-9-2 5h2z" fill="#a6b28b"/></g>
 ${harbourPieces}
 ${companyPiece}
 ${houses.map((h,i) => '<g id="sigil-'+i+'">'+sealDie(h[2].toLowerCase())+'</g>').join('')}
 <g id="road" stroke-linejoin="round"><path d="m-19 6 24-5 14 5-24 6Z" fill="#3a5c55" opacity=".29"/><path d="m-18 5 17-5 6 3-17 6Z" fill="#c6a078" stroke="#63594c" stroke-width=".8"/><path d="M-16 6v5m10-8v5m8-7v5" stroke="#605747" stroke-width="1.4"/><path d="M-6 3Q4 6 18-1l-5 8Q4 10-3 7Z" fill="#78503a" stroke="#4e5144"/><path d="M-3 4q8 2 18-2" fill="none" stroke="#ddb677"/><path d="M3 3v-22l1 1" fill="none" stroke="#584e3f" stroke-width="1.1"/><path d="m1-16-9 4 1 12Q-4-1 1 1Z" fill="#b87652" stroke="#725b47" stroke-width=".6"/><path d="m4-17 10 14-9 3q2-8-1-17Z" fill="#f5e4bd" stroke="#78765e" stroke-width=".7"/><path d="m5-14 2 12-2 2q1-7 0-14Z" fill="#ceb78a"/></g>
 ${cutter}
 </defs>`
function rose(cx, cy, r) {
  let rays = ''
  for (let i = 0; i < 8; i++) {
    const len = i % 2 ? r * 0.63 : r
    rays +=
      '<g transform="rotate(' +
      i * 45 +
      ')"><path d="M0 ' +
      -len +
      ' 4 0H0Z" fill="#c9b780"/><path d="M0 ' +
      -len +
      ' -4 0H0Z" fill="#65857d" stroke="#c4b586" stroke-width=".5"/></g>'
  }
  return (
    '<g transform="translate(' +
    cx +
    ' ' +
    cy +
    ')" opacity=".84"><circle r="' +
    r * 0.68 +
    '" fill="none" stroke="#b1af88"/><circle r="' +
    r * 0.79 +
    '" fill="none" stroke="#b1af88" stroke-dasharray="1 4"/>' +
    rays +
    '<circle r="3" fill="#d2c299"/><text y="' +
    (-r - 7) +
    '" text-anchor="middle" fill="#ddd1a6" font-size="11">N</text></g>'
  )
}
// Engraved terrain scenes are cut to the same six edges as the selectable tile.
function tileLandscape(s) {
  const [x,y] = s.xy, [, , , scale, angle] = isles[s.isle]
  const random = rng(137+s.id*2351), marks = []
  const pine = (x,y,k) => '<use href="#pine" transform="translate('+f(x)+' '+f(y)+') scale('+f(k)+')"/>'
  if (s.kind === 0 || s.kind === 3) {
    const coastal = s.kind === 0 ? 'M-46-7Q-29-11-25 1T-8 15Q4 14 8 25T43 35' : 'M-43 18Q-32 14-24 19t20 1Q8 12 16 12t28-21'
    marks.push('<path d="'+coastal+'V52H-49Z" fill="#75a69a" stroke="#f2deb0" stroke-width="2.4"/>',
      '<path d="'+coastal+'" transform="translate(0 3)" fill="none" stroke="#467e79" stroke-width="1.6"/>',
      '<path d="'+coastal+'" transform="translate(0 7)" fill="none" stroke="#c5d7b9" stroke-width=".85" stroke-dasharray="9 3 3 4"/>')
    for(let i=0;i<4;i++) {
      const y=-26+i*4
      marks.push(s.kind === 0
        ? '<path d="m5 '+y+' 12-4 8 3-12 4Z" fill="'+(i%2?'#aeaa70':'#cfb67d')+'" stroke="#7d865f" stroke-width=".55"/>'
        : '<path d="M-35 '+y+'q11-6 20-2t13-3" fill="none" stroke="#9a8767" stroke-width=".75"/>')
    }
  } else if (s.kind === 1) {
    marks.push('<path d="M-38 10-25-15-16-9-2-35 8-21 20-29 36-3 14 7-4 3-17 15Z" fill="#9aa985"/>',
      '<use href="#mount" transform="translate(-17 -12) scale(.87)"/>',
      '<use href="#mount" transform="translate(10 -18) scale(.78)"/>',
      '<path d="M-32 19q19-9 30-5t32-8m-58 18q18-9 29-6t23-5" fill="none" stroke="#829272" stroke-width=".9"/>')
  } else {
    for(let i=0;i<6;i++) marks.push('<path d="M-40 '+(-4+i*4)+'q11-14 28-11t25-10 24-8" fill="none" stroke="#a39c71" stroke-width=".9"/>')
  }
  // The clearing leaves the landmark, counter and engraved address uncovered.
  for(let i=0;i<(s.kind===2?13:6);i++) {
    const x=(i%2?-1:1)*(16+random()*17), y=-26+random()*(s.kind===3?37:43)
    marks.push(pine(x,y,.43+random()*.38))
  }
  return '<clipPath id="landcut-'+s.id+'"><path d="'+provinces[s.id]+'"/></clipPath><g clip-path="url(#landcut-'+s.id+')"><g transform="translate('+f(x)+' '+f(y)+') rotate('+angle+') scale('+scale+')">'+marks.join('')+'</g></g>'
}
function shoals() {
  const rand = rng(4921)
  let out = ''
  for (let k = 0; k < 55; k++) {
    const i = k % 6,
      a = rand() * Math.PI * 2,
      dist = 1.17 + rand() * 0.23
    const [x, y] = point(i, Math.cos(a) * 127 * dist, Math.sin(a) * 81 * dist),
      s = 0.3 + rand() * 0.86
    out +=
      '<g transform="translate(' +
      f(x) +
      ' ' +
      f(y) +
      ') scale(' +
      f(s) +
      ')"><path d="m-7 1 3-4 4 1 2-3 5 3 2 4-5 3-8-1Z" fill="#9ba88a" stroke="#8fb5aa" stroke-width="2"/><path d="m-8 5 6 2h7" fill="none" stroke="#8ab0a6"/></g>'
  }
  return out
}
function background() {
  let lines = ''
  for (const [x, y] of [
    [62, 510],
    [882, 70],
    [530, 348],
  ])
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      lines +=
        '<path d="M' +
        x +
        ' ' +
        y +
        'l' +
        f(Math.cos(a) * 1200) +
        ' ' +
        f(Math.sin(a) * 1200) +
        '"/>'
    }
  return (
    '<rect x="-1000" y="-500" width="3000" height="1700" fill="url(#sea)"/><rect x="-1000" y="-500" width="3000" height="1700" fill="url(#grid)"/><rect x="-1000" y="-500" width="3000" height="1700" fill="url(#surf)"/><g fill="none" stroke="#c6cba5" opacity=".075" stroke-width=".8">' +
    lines +
    '</g>' +
    shoals() +
    isles
      .map((_, i) => {
        const d = outline(i)
        return (
          '<g fill="none" stroke-linejoin="round"><path d="' +
          d +
          '" stroke="#a6cabb" stroke-width="12" opacity=".035"/><path d="' +
          d +
          '" stroke="#a2cabe" stroke-width="5.5" opacity=".08"/><path d="' +
          d +
          '" stroke="#a9c9b5" stroke-width="1.3" opacity=".31"/><path d="' +
          d +
          '" transform="translate(0 4)" stroke="#93c4b5" stroke-width=".7" stroke-dasharray="2 5" fill="#5b8c86" fill-opacity=".14"/></g>'
        )
      })
      .join('') +
    '<g class="ocean-label"><text x="502" y="345" text-anchor="middle">{sea-caption}</text><path d="M435 355h48m31 0h48m-66 0 4-3 4 3-4 3Z" fill="none" stroke="currentColor"/></g><g class="chart-illustration" opacity=".74"><use href="#ship" transform="translate(640 346) rotate(9) scale(.9)"/><use href="#ship" transform="translate(293 355) rotate(-12) scale(.65)"/></g>' +
    rose(908, 87, 31)
  )
}
const plate = background(),
  baseArt = plate.replace('{sea-caption}', 'T H E　 L A N T E R N　 S E A'),
  straitsArt = plate.replace('{sea-caption}', 'T H E　 N E E D L E　 S T R A I T S'),
  details = sites.map(tileLandscape).join('')
// Immutable engravings live once in the document; each view paints its own tactical layers.
export const atlasLibrary =
  '<svg class="atlas-library" width="0" height="0" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' +
  defs +
  '<defs><g id="tile-beds">' + tileBeds + '</g><g id="atlas-terrain">' +
  details +
  '</g></defs></svg>'
const glyph = ['port', 'mount', 'tower', 'road']
export function atlas(g, selected, dest, zoom = false, draft = [], chart = g, preview = false, compact = false) {
  if (chart?.chart === 'soundings') return soundingsAtlas(g,selected,dest,zoom,draft,compact,!g && !preview)
  const reachable = Number.isInteger(selected) ? connections(g)[selected] : [],
    anchor = sites[selected]?.xy || [500, 330]
  const relief = reliefProvinces(g, selected)
  let land = '',
    markers = '',
    routes = '',
    labels = ''
  const washes = ['#82bdaf','#98a671','#d8bd7d','#c99c6c']
  for (const s of sites) {
    const c = g?.cells[s.id],
      owner = c?.owner,
      color = owner != null ? houses[owner][1] : null,
      d = provinces[s.id],
      active = s.id === selected,
      target = dest === s.id,
      near = reachable.includes(s.id)
    land +=
      '<g><path d="' +
      d +
      '" fill="url(#land)" stroke="#e6d7b3" stroke-width="1.7"/><path d="' +
      d +
      '" fill="' +
      washes[s.kind] +
      '" opacity=".47"/><path d="' +
      d +
      '" fill="url(#paper)"/>' +
      (color ? '<path d="' + d + '" fill="' + color + '" opacity=".22"/>' : '') +
      (g && !c ? '<path d="' + d + '" fill="#526f6d" opacity=".4"/>' : '') +
      '</g>'
    const [x, y] = s.xy
    markers +=
      '<g transform="translate(' +
      f(x) +
      ' ' +
      f(y) +
      ')"><use href="#' +
      glyph[s.kind] +
      '" transform="translate(-4 -2) scale(1.03)"/>'
    markers += '<text class="tile-address" x="-13" y="24">' + s.address + '</text>'
    if (color) {
      markers +=
        '<path d="M9-4v-24" stroke="#3a4840" stroke-width="2"/><path d="m10-29 19 1-3 5 3 5-19-1Z" fill="' +
        color +
        '" stroke="#465049"/><use href="#sigil-' + owner + '" transform="translate(12 -28) scale(.37)" color="#34443b"/>'
    }
    if (c) {
      markers +=
        (c.force ? '<use class="company-piece" href="#company" transform="translate(14 9) scale(1.04)"/>' : '') +
        '<g transform="translate(24 17)"><rect x="-8" y="-7" width="17" height="14" rx="5" fill="' +
        (color || '#d8cfaa') +
        '" stroke="#374e49"/><text class="force" y="3.5" text-anchor="middle">' +
        c.force +
        '</text></g>'
    }
    if (g?.clashes?.includes(s.id))
      markers +=
        '<g transform="translate(-14 8)"><circle r="6" fill="#794f3f" stroke="#f1dbab"/><path d="m-3-3 6 6m0-6-6 6" stroke="#f8e9bd" stroke-width="1.4"/></g>'
    markers += '</g>'
    if (!g && chart?.trade && !preview) continue
    labels +=
      '<path class="province' +
      (active ? ' active' : '') +
      (target ? ' target' : '') +
      (near ? ' adjacent' : '') +
      (relief.includes(s.id) ? ' relief' : '') +
      '" data-site="' +
      s.id +
      '" data-hex="' + s.address + '" d="' +
      d +
      '" tabindex="' +
      (s.id === (selected ?? 0) ? 0 : -1) +
      '" role="button" aria-pressed="' +
      active +
      '" aria-label="' +
      s.name +
      ', tile ' + s.address + ', ' +
      (g
        ? c
          ? (owner === g.you
              ? 'Your province, '
              : owner === null
                ? 'Free province, '
                : houses[owner][0] + ', ') +
            c.force +
            ' companies' +
            (c.supplied === false ? ', isolated' : '') +
            (relief.includes(s.id) ? ', supply route' : '')
          : 'uncharted'
        : 'province') +
      '"><title>' +
      s.name +
      '</title></path>'
  }
  for (const [a, b] of chartEdges(chart)) {
    const sea = sites[a].isle !== sites[b].isle,
      from = a === selected || b === selected
    const supplied = g?.cells[a]?.supplied && g?.cells[b]?.supplied
    if (!sea && !from && !supplied) continue
    routes +=
      '<path class="lane ' +
      (isPassage(a, b) ? 'passage ' : '') +
      (from ? 'lit' : supplied ? 'supply' : sea ? 'sea' : '') +
      '" d="' +
      route(a, b) +
      '"/>'
  }
  for (const o of draft.filter((o) => o.type === 'march'))
    routes += '<path class="plotted" d="' + route(o.at, o.to) + '"/>'
  if (preview && chart?.chart === 'straits') {
    const [from, to] = seaPassages('straits')[0]
    routes += '<path class="sample-crossing" d="' + route(from, to) + '"/>'
    for (const id of [from, to]) {
      const s = sites[id],
        [x, y] = s.xy
      routes +=
        '<g class="sample-port" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><circle r="12"/><path d="M0 -12v-11"/><rect x="-61" y="-42" width="122" height="21" rx="3"/><text text-anchor="middle" y="-27">' +
        s.name +
        ' · ' +
        (s.kind === 2 ? 'beacon' : 'roadstead') +
        '</text></g>'
    }
  }
  let captions = ''
  for (let i = 0; i < 6; i++) {
    const [, x, y] = isles[i]
    captions +=
      '<text class="isle-name" x="' +
      x +
      '" y="' +
      (y + 116) +
      '" text-anchor="middle">' +
      isles[i][0] +
      '</text>'
  }
  const width = compact ? 296 : 410
  const height = compact ? 196 : 270
  // On a phone frame the selected island so its four local destinations stay within reach.
  const centre = compact && sites[selected] ? isles[sites[selected].isle].slice(1, 3) : anchor
  const vb = zoom
    ? [
        Math.max(0, Math.min(1000 - width, centre[0] - width / 2)),
        Math.max(0, Math.min(660 - height, centre[1] - height / 2)),
        width,
        height,
      ].join(' ')
    : '0 0 1000 660'
  return (
    '<svg id="chart" viewBox="' +
    vb +
    '" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive chart of ' +
    charts[chart?.chart ?? 'lantern'].name +
    '">' +
    (chart?.chart === 'straits' ? straitsArt : baseArt) +
    '<use href="#tile-beds"/>' + land +
    '<g class="nohit">' +
    '<use href="#atlas-terrain"/>' +
    routes +
    markers +
    captions +
    '</g>' +
    labels +
    '</svg>'
  )
}
