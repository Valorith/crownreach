import {
  isles,
  sites,
  offsets,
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
function clip(poly, p, q) {
  const side = ([x, y]) =>
    (x - (p[0] + q[0]) / 2) * (q[0] - p[0]) + (y - (p[1] + q[1]) / 2) * (q[1] - p[1])
  const out = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      da = side(a),
      db = side(b)
    if (da <= 0) out.push(a)
    if (da <= 0 !== db <= 0) {
      const t = da / (da - db)
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return out
}
const coasts = isles.map((_, i) => coastline(i))
const outline = (i) => path(coasts[i].map(([x, y]) => point(i, x, y)))
const provinces = sites.map((s) => {
  let poly = coasts[s.isle]
  for (let k = 0; k < 4; k++) if (k !== s.kind) poly = clip(poly, offsets[s.kind], offsets[k])
  return path(poly.map(([x, y]) => point(s.isle, x, y)))
})
export function route(a, b) {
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
 <pattern id="surf" width="35" height="23" patternUnits="userSpaceOnUse"><path d="M3 11q2 1 4 0t4 0m12 7h3" fill="none" stroke="#9fbfa7" opacity=".16" stroke-width="1"/></pattern>
 <pattern id="paper" width="8" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".65" fill="#655c44" opacity=".23"/><path d="m5 6 1-1" stroke="#fff3be" opacity=".42"/></pattern>
 <linearGradient id="land" x2=".8" y2="1"><stop stop-color="#e3d5a2"/><stop offset=".55" stop-color="#bec397"/><stop offset="1" stop-color="#91a887"/></linearGradient>
 <radialGradient id="sea" gradientUnits="userSpaceOnUse" cx="525" cy="280" r="800"><stop stop-color="#407579"/><stop offset=".65" stop-color="#2b575e"/><stop offset="1" stop-color="#183a44"/></radialGradient>
 <g id="mount"><path d="m-17 6 11-17 4 5 5-10L19 6Z" fill="#8f9a7f" stroke="#556b61" stroke-width="1.3"/><path d="M3-16 2-5l4-3 4 5zM-6-11l-1 6 3-2 2 1z" fill="#ede3c0"/><path d="M3-12 0-2m5-4L2 3M-6-4l-4 7m19-4 3 6" stroke="#63766a" fill="none"/></g>
 <g id="pine"><path d="m0-11-4 7h2l-4 7 5-1v3h2V2l5 1-4-7h2z" fill="#5d7964" stroke="#465f55" stroke-width=".75"/><path d="m0-9-2 5h2z" fill="#a6b28b"/></g>
 <g id="port"><path d="M-18 6q15 4 34 0l-3 4q-14 3-29-1z" fill="#8b8c70" stroke="#52635a"/><path d="M-13 4v-9l6-4 5 4V5Zm11 2V-9l7-5 7 5V6Z" fill="#e8dab2" stroke="#4b625c" stroke-width="1.2"/><path d="m-16-5 9-7 8 7zm11-4 10-8L15-9z" fill="#a85e42" stroke="#725d49"/><path d="M2 5v-6h4v6m-16-7h3m14-4h3" stroke="#485951" stroke-width="2"/></g>
 <g id="tower"><path d="M-14 8q13-8 28 0L9 12H-8z" fill="#9ba285"/><path d="m-6 6 3-16h7L7 6z" fill="#f1e3b5" stroke="#53645a" stroke-width="1.5"/><path d="M-5-11h11v-5H-5z" fill="#dcac58" stroke="#53645a"/><path d="m-7-16 7-6 8 6z" fill="#a26349" stroke="#53645a"/><path d="M0 5v-4m0-7h2" stroke="#657163" stroke-width="2"/></g>
 <g id="road"><path d="M-15 6q6-3 12 0t14 0m-21 4q5-2 12 0" fill="none" stroke="#628b82"/><path d="m-13-1 20 1-5 5h-10Z" fill="#8c684c" stroke="#586653"/><path d="M-2 0v-17L6-4h-8Z" fill="#f3e5bd" stroke="#787b62"/><path d="M-4-13-11-3h7Z" fill="#b88460"/></g>
 <g id="ship"><path d="M-18 4q17 6 37-1l-7 8H-9z" fill="#c1bc98" stroke="#304f51" stroke-width="1.5"/><path d="M0 5v-30m1 4 9 3-9 2" fill="#cfa76f" stroke="#c8bd93"/><path d="M-2-18q-2 14-12 19L-1 0Zm6 1L15-1 3 1Z" fill="#dbd4ac" stroke="#9ba68e"/><path d="M-20 13q8-2 15 0t15 0m-26 3h11" fill="none" stroke="#99b8aa"/></g>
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
function landmarks(i, rand) {
  const [, cx, cy, scale, deg] = isles[i]
  let str =
    '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + deg + ') scale(' + scale + ')">'
  const streams = [
    'M-19-28Q-22-9-38-5T-54 13Q-56 27-76 33T-115 57',
    'M14-46Q3-34 12-24T4-3Q-10 11-1 25T-9 60L-2 84',
    'M-26-51Q-42-39-30-26T-39-8Q-53 0-61 12L-91 28',
    'M19-37Q10-20 19-12T13 13Q0 26 9 39T-12 77',
    'M-32-41Q-24-21-39-7T-34 20Q-23 33-41 48T-63 73',
    'M-13-38Q-20-25-14-16T-25 5Q-39 13-31 29T-41 49L-40 78',
  ]
  str +=
    '<path d="' +
    streams[i] +
    '" fill="none" stroke="#e7d7ab" stroke-width="4"/><path d="' +
    streams[i] +
    '" fill="none" stroke="#739b92" stroke-width="1.9"/>'
  // Terraces, dry-stone field walls and etched contours follow the slopes.
  for (let j = 0; j < 9; j++) {
    const x = -58 + (j % 3) * 8,
      y = 33 + Math.floor(j / 3) * 5
    str +=
      '<path d="m' +
      x +
      ' ' +
      y +
      ' 7 1 2 3-7-1Z" fill="' +
      (j % 2 ? '#c5af79' : '#a6ad77') +
      '" stroke="#889471" stroke-width=".55"/>'
  }
  for (let j = 0; j < 7; j++) {
    const x = 41 + j * 3,
      y = -45 + j * 3
    str +=
      '<path d="m' +
      x +
      ' ' +
      y +
      'q12-6 23 0t19-1" fill="none" stroke="#82977b" opacity=".55" stroke-width=".8"/>'
  }
  for (let j = 0; j < 6; j++) {
    const x = -46 + j * 8,
      y = -42 + Math.sin(j + i) * 6
    str +=
      '<use href="#mount" transform="translate(' +
      f(x) +
      ' ' +
      f(y) +
      ') scale(' +
      f(0.45 + rand() * 0.36) +
      ')"/>'
  }
  str +=
    '<path d="M-70 21l-10 7-9-2m8 1-2 5m-1-6-2 4" fill="none" stroke="#817c5e" stroke-width="2"/>'
  return str + '</g>'
}
function art(i) {
  const rand = rng(833 + i * 211),
    coast = outline(i)
  let s = '<g clip-path="url(#isle' + i + ')">'
  s += landmarks(i, rand)
  for (let k = 0; k < (i === 5 ? 94 : 58); k++) {
    const x = rand() * 255 - 127,
      y = rand() * 170 - 85
    const [u, v] = point(i, x, y)
    if (offsets.some(([a, b]) => Math.hypot(a - x, b - y) < 16)) continue
    const scale = 0.36 + rand() * 0.42
    if (k % (i === 2 ? 4 : 11) === 0 || (y < -28 && k % 3 === 0))
      s +=
        '<use href="#mount" transform="translate(' +
        f(u) +
        ' ' +
        f(v) +
        ') scale(' +
        f(scale) +
        ')"/>'
    else if (k % 3 !== 1)
      s +=
        '<use href="#pine" transform="translate(' +
        f(u) +
        ' ' +
        f(v) +
        ') scale(' +
        f(scale) +
        ')"/>'
    else
      s +=
        '<path d="m' +
        f(u) +
        ' ' +
        f(v) +
        'q4-3 9-1m-6 3 4-1" fill="none" stroke="#85967a" opacity=".7"/>'
  }
  return '<clipPath id="isle' + i + '"><path d="' + coast + '"/></clipPath>' + s + '</g>'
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
    defs +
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
          '" stroke="#a6cabb" stroke-width="20" opacity=".12"/><path d="' +
          d +
          '" stroke="#a2cabe" stroke-width="11" opacity=".26"/><path d="' +
          d +
          '" stroke="#bed6bd" stroke-width="5" opacity=".6"/><path d="' +
          d +
          '" transform="translate(0 4)" stroke="#203e40" stroke-width="4" fill="#435e57"/></g>'
        )
      })
      .join('') +
    '<g class="ocean-label"><text x="502" y="345" text-anchor="middle">{sea-caption}</text><path d="M435 355h48m31 0h48m-66 0 4-3 4 3-4 3Z" fill="none" stroke="currentColor"/></g><use href="#ship" transform="translate(640 346) rotate(9) scale(.9)"/><use href="#ship" transform="translate(293 355) rotate(-12) scale(.65)"/>' +
    rose(908, 87, 31)
  )
}
const plate = background(),
  baseArt = plate.replace('{sea-caption}', 'T H E　 L A N T E R N　 S E A'),
  straitsArt = plate.replace('{sea-caption}', 'T H E　 N E E D L E　 S T R A I T S'),
  details = isles.map((_, i) => art(i)).join('')
const glyph = ['port', 'mount', 'tower', 'road']
export function atlas(g, selected, dest, zoom = false, draft = [], chart = g, preview = false) {
  const reachable = Number.isInteger(selected) ? connections(g)[selected] : [],
    anchor = sites[selected]?.xy || [500, 330]
  const relief = reliefProvinces(g, selected)
  let land = '',
    markers = '',
    routes = '',
    labels = ''
  const washes = ['#adc292', '#ddbe7a', '#a6b9b6', '#caa981', '#b5b1b0', '#86aa89']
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
      '" fill="url(#land)" stroke="#818e75" stroke-width="1"/><path d="' +
      d +
      '" fill="' +
      washes[s.isle] +
      '" opacity=".26"/><path d="' +
      d +
      '" fill="url(#paper)"/>' +
      (color ? '<path d="' + d + '" fill="' + color + '" opacity=".48"/>' : '') +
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
      '" transform="translate(-2 -2) scale(.89)"/>'
    if (color) {
      markers +=
        '<path d="M9-4v-24" stroke="#3a4840" stroke-width="2"/><path d="m10-28 16 2-4 4 3 4-15-2Z" fill="' +
        color +
        '" stroke="#465049"/>'
    }
    if (c) {
      markers +=
        '<g transform="translate(10 10)"><rect x="-8" y="-7" width="17" height="14" rx="5" fill="' +
        (color || '#d8cfaa') +
        '" stroke="#374e49"/><text class="force" y="3.5" text-anchor="middle">' +
        c.force +
        '</text></g>'
    }
    if (g?.clashes?.includes(s.id))
      markers +=
        '<g transform="translate(-14 8)"><circle r="6" fill="#794f3f" stroke="#f1dbab"/><path d="m-3-3 6 6m0-6-6 6" stroke="#f8e9bd" stroke-width="1.4"/></g>'
    markers += '</g>'
    labels +=
      '<path class="province' +
      (active ? ' active' : '') +
      (target ? ' target' : '') +
      (near ? ' adjacent' : '') +
      (relief.includes(s.id) ? ' relief' : '') +
      '" data-site="' +
      s.id +
      '" d="' +
      d +
      '" tabindex="' +
      (s.id === (selected ?? 0) ? 0 : -1) +
      '" role="button" aria-pressed="' +
      active +
      '" aria-label="' +
      s.name +
      ', ' +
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
  const vb = zoom
    ? [
        Math.max(0, Math.min(590, anchor[0] - 205)),
        Math.max(0, Math.min(390, anchor[1] - 135)),
        410,
        270,
      ].join(' ')
    : '0 0 1000 660'
  return (
    '<svg id="chart" viewBox="' +
    vb +
    '" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive chart of ' +
    charts[chart?.chart ?? 'lantern'].name +
    '">' +
    (chart?.chart === 'straits' ? straitsArt : baseArt) +
    land +
    '<g class="nohit">' +
    details +
    routes +
    markers +
    captions +
    '</g>' +
    labels +
    '</svg>'
  )
}
