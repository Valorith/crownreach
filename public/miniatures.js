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

// The cutter is hand-inked in profile. Its rig stays upright for both bearings.
export const cutter = `<g id="ship" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-23 11q10 4 25 1t24-4q-7 8-24 8-18 0-25-5Z" fill="#163d44" opacity=".38"/>
 <path d="m-17 7-5-4 5-1q16 3 33-2l7-5" stroke="#624e38" stroke-width="1.5" fill="none"/>
 <path d="M-20 3q14 5 38-1l-6 8q-13 4-25 0Z" fill="#744e39" stroke="#263f40" stroke-width="1.1"/>
 <path d="M-17 5q14 5 33-1l-2 2q-17 5-29 1Z" fill="#e1b16a"/>
 <path d="M-14 9q13 3 26-1" fill="none" stroke="#4d4135"/>
 <path d="M-6 4v-30M8 3v-19M-7-24l-12 27m14-25L15 2M8-15l12 13" fill="none" stroke="#544d39" stroke-width=".85"/>
 <path d="m-6-26 10 1-4 2-6-.5" fill="var(--ensign,#bd6a46)"/>
 <path d="M-12-20l14-1q-3 5-1 8l-15 1q4-4 2-8Z" fill="#f6e5b9" stroke="#696752" stroke-width=".65"/>
 <path d="M-14-10l17-2Q0-5 4 0q-9-2-19 1 4-6 1-11Z" fill="#efdeb0" stroke="#66644e" stroke-width=".8"/>
 <path d="m-12-20 3 .1q1 4-1 7l-4 1q4-4 2-8Zm-2 10 4-.4q2 5-1 10l-4 1q4-6 1-11Z" fill="#c4b489"/>
 <path d="M9-15q2 8 10 14L8 0q3-6 1-15Z" fill="#e1c899" stroke="#6b674f" stroke-width=".7"/>
 <path d="m-15-20 18-2m-18 12 19-2" stroke="#574d3c" stroke-width="1"/>
 </g>`
