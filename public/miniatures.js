// Fixed orthographic view of the chart pieces. All XYZ dimensions are in atlas units.
// Project once when the module loads; the board reuses the resulting SVG symbols.
const camera = [0.38, -0.82, 0.43]
const light = [-0.48, -0.56, 0.67]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const project = ([x, y, z]) =>
  [(0.91 * x + 0.42 * y).toFixed(2), (0.18 * x - 0.39 * y - 0.9 * z + 6).toFixed(2)].join(',')
const path = (points) => 'M' + points.map(project).join('L') + 'Z'
const stone = [192, 183, 148],
  chalk = [235, 219, 177],
  slate = [95, 111, 101],
  tile = [182, 99, 67],
  brass = [215, 159, 75]

function face(points, pigment) {
  const [a, b, c] = points
  const u = b.map((v, i) => v - a[i]),
    v = c.map((v, i) => v - a[i])
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  if (dot(n, camera) <= 0) return ''
  const shade = 0.73 + 0.34 * Math.max(0, dot(n, light) / Math.hypot(...n))
  const rgb = pigment.map((c) => Math.min(255, Math.round(c * shade))).join(',')
  return (
    '<path d="' +
    path(points) +
    '" fill="rgb(' +
    rgb +
    ')" stroke="#494f45" stroke-width=".46" stroke-linejoin="round"/>'
  )
}
// Counterclockwise footprints, joined bottom to top. The same bevel cuts the
// quay, lantern gallery, foundations and copper roof, so their shading agrees.
function tiers(footprint, levels) {
  let result = ''
  const ring = ([z, s]) => footprint.map(([x, y]) => [x * s, y * s, z])
  for (let k = 1; k < levels.length; k++) {
    const lower = ring(levels[k - 1]),
      upper = ring(levels[k])
    for (let i = 0; i < upper.length; i++) {
      const j = (i + 1) % upper.length
      result += face([lower[i], lower[j], upper[j], upper[i]], levels[k][2])
    }
    if (k === levels.length - 1) result += face(upper, levels[k][2])
  }
  return result
}
function warehouse(x, y, w, d, h) {
  const at = (a, b, c) => [x + a, y + b, c]
  const l = -w / 2,
    r = w / 2,
    f = -d / 2,
    b = d / 2,
    peak = h + w * 0.4
  const markings = (a, z, width, height) =>
    '<path d="' +
    path([at(a, f, z), at(a + width, f, z), at(a + width, f, z + height), at(a, f, z + height)]) +
    '" fill="#414c45"/>'
  return (
    face([at(r, f, 2), at(r, b, 2), at(r, b, h), at(r, f, h)], chalk) +
    face([at(l, f, 2), at(r, f, 2), at(r, f, h), at(0, f, peak), at(l, f, h)], chalk) +
    face(
      [
        at(l - 0.9, f - 0.7, h),
        at(0, f - 0.7, peak + 0.45),
        at(0, b + 0.7, peak + 0.45),
        at(l - 0.9, b + 0.7, h),
      ],
      tile,
    ) +
    face(
      [
        at(0, f - 0.7, peak + 0.45),
        at(r + 0.9, f - 0.7, h),
        at(r + 0.9, b + 0.7, h),
        at(0, b + 0.7, peak + 0.45),
      ],
      tile,
    ) +
    '<path d="' +
    path([at(r, -2, 5), at(r, -0.4, 5), at(r, -0.4, 7.6), at(r, -2, 7.6)]) +
    '" fill="#485448"/>' +
    '<path d="M' +
    project(at(0, f - 0.7, peak + 0.45)) +
    'L' +
    project(at(0, b + 0.7, peak + 0.45)) +
    '" stroke="#e2b786" stroke-width=".55"/>' +
    markings(-1.4, 2, 2.8, 4.8) +
    markings(l + 1.5, h - 2.7, 1.6, 2) +
    markings(r - 3, h - 2.7, 1.6, 2)
  )
}
const quay = [
  [-16, -5],
  [-12, -9],
  [12, -9],
  [17, -4],
  [17, 5],
  [12, 9],
  [-12, 9],
  [-16, 5],
]
const octagon = Array.from({ length: 8 }, (_, i) => [
  Math.cos(((i + 0.5) * Math.PI) / 4) * 6.1,
  Math.sin(((i + 0.5) * Math.PI) / 4) * 6.1,
])
const shadow = '<path d="M-14 8q12-5 30-1l7 5q-13 3-28 0Z" fill="#344e48" opacity=".25"/>'
const port =
  shadow +
  tiers(quay, [
    [0, 0.94],
    [2, 1, slate],
    [3, 0.96, stone],
  ]) +
  warehouse(6, 2, 12, 10, 13) +
  warehouse(-6, -3, 10, 8, 8.5)
const beacon =
  shadow +
  tiers(octagon, [
    [0, 1.75],
    [2, 1.8, slate],
    [3, 1.48, stone],
  ]) +
  tiers(octagon, [
    [3, 1.03],
    [13, 0.76, chalk],
    [15, 0.72, tile],
    [21, 0.63, chalk],
    [22, 0.98, slate],
    [23, 0.97, brass],
  ]) +
  tiers(octagon, [
    [23, 0.73],
    [28, 0.73, [255, 199, 96]],
    [29, 1.04, slate],
    [33, 0.15, tile],
  ]) +
  '<path d="m-3.6-16.7 2-1v2.6l-2 1Z" fill="#ffdf87"/>' +
  '<path d="M0-23.8v-3.3m-1.5 1.6h3" stroke="#504f40" stroke-width=".8"/>' +
  '<path d="M-1.7 1v-4q1-2 2 0v4Z" fill="#49534c"/>'
export const harbourPieces = '<g id="port">' + port + '</g><g id="tower">' + beacon + '</g>'

// The painted company has a turned base, jacket and hat. The numeral gives its strength.
const uniform = [84, 115, 110]
const ochre = [217, 170, 98]
const wood = [115, 78, 55]
const company = tiers(octagon, [[0, 1.12], [1.8, 1.3, wood], [3, 1.12, ochre], [4, 1.04, slate]]) +
  tiers(octagon, [[4, .65], [8, .47, slate], [12, .82, uniform], [14, .65, uniform], [15, .43, chalk]]) +
  tiers(octagon, [[15, .35], [17, .52, ochre], [19, .48, ochre], [19.5, .92, slate], [21, .55, slate]]) +
  '<path d="M-4-6l5 4m4-2 2-12" fill="none" stroke="#dbc189" stroke-width="1.2"/>'
export const companyPiece =
  '<g id="company"><ellipse cx="2" cy="7" rx="10" ry="3" fill="#233d37" opacity=".35"/>' + company + '</g>'

// Spars, hull rings and sail cloth share the camera of the quayside miniatures.
const hull = [[-18, -4], [-12, -7], [6, -7], [18, -3], [24, 0], [11, 6], [-11, 6], [-18, 3]]
const canvas = ['#f5e4b4', '#c5a878', '#e1cc9e', '#f7ebc9']
function spar(from, to, colour, width) {
  return '<path d="M' + project(from) + 'L' + project(to) + '" stroke="' + colour +
    '" stroke-width="' + width + '" fill="none"/>'
}
function sail(x, z, width, height) {
  const upperLeft = [x - width / 2, 0, z]
  const upperRight = [x + width / 2, 0, z + 1]
  const ring = [
    upperLeft, upperRight,
    [x + width * .45, -2, z - height],
    [x - width * .55, -2, z - height - 1],
  ]
  const belly = [x, -4, z - height * .55]
  const cloth = ring.map((corner, i) => {
    const facet = path([corner, ring[(i + 1) % ring.length], belly])
    return '<path d="' + facet + '" fill="' + canvas[i] + '"/>'
  }).join('')
  return cloth + '<path d="' + path(ring) + '" fill="none" stroke="#75664c" stroke-width=".6"/>' +
    spar(upperLeft, upperRight, '#504a37', 1.1)
}
export const cutter = '<g id="ship" stroke-linejoin="round" stroke-linecap="round">'+
  '<path d="M-20 7q22 9 46-2-11 12-33 9Z" fill="#173c3d" opacity=".36"/>'+
  tiers(hull, [[0,.62],[3,.83,wood],[6,1,wood],[7,1.04,ochre],[8,.98,[203,176,119]]])+
  spar([-5,0,7],[-5,0,36],'#544a39',1.6)+spar([11,0,7],[11,0,26],'#554b38',1.15)+
  spar([-18,-4,7],[-5,0,34],'#6e6550',.65)+spar([23,0,8],[11,0,24],'#726751',.65)+
  sail(11,23,10,11)+sail(-5,31,15,8)+sail(-5,21,19,11)+
  '<path d="'+path([[-5,0,36],[6,1,34],[-4,0,32]])+'" fill="var(--ensign,#ac6445)" stroke="#715b40" stroke-width=".5"/>'+
  '</g>'
