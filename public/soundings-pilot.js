import { greatSites, portTiles } from './great-chart.js'

// Bathymetry for the engraver. These water coordinates never receive province IDs or orders.
// Each named quay has a permanent seaward exit on an adjacent, connected water cell.
const mouths = [
  [3, 2],
  [8, 1],
  [14, 2],
  [11, 11],
  [4, 12],
  [-1, 10],
  [5, 4],
  [13, 4],
  [14, 5],
  [14, 9],
  [6, 8],
  [0, 5],
]
const directions = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
]
const land = new Set(greatSites.map((s) => String(s.axial)))
const courses = new Map()
const xy = ([q, r]) => [46 + (q + r / 2) * 45, 52 + r * 39]
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export const berths = mouths.map((mouth, port) => {
  const [x, y] = greatSites[portTiles[port]].xy,
    [u, v] = xy(mouth)
  return [(x + 3 * u) / 4, (y + 3 * v) / 4]
})

function buoyChain(a, b) {
  const start = String(mouths[a]),
    goal = String(mouths[b])
  const previous = new Map([[start, null]])
  for (const at of previous.keys()) {
    if (at === goal) break
    const [q, r] = at.split(',').map(Number)
    for (const [dq, dr] of directions) {
      const row = r + dr,
        col = q + dq + Math.floor(row / 2),
        key = [q + dq, row].join(',')
      if (col < 0 || col > 20 || row < -1 || row > 15 || land.has(key) || previous.has(key))
        continue
      previous.set(key, at)
    }
  }
  if (!previous.has(goal)) throw Error('Unconnected Great Soundings harbour')
  const water = []
  for (let at = goal; at !== null; at = previous.get(at)) water.push(xy(at.split(',').map(Number)))
  return [berths[a], ...water.reverse(), berths[b]]
}

// Reverse the same channel when sailing home, so a forecast, itinerary and replay share one course.
export function pilotPoints(from, to) {
  if (from === to) return [berths[from]]
  const key = from + ',' + to
  if (!courses.has(key)) {
    const points = from < to ? buoyChain(from, to) : pilotPoints(to, from).slice().reverse()
    courses.set(key, points)
  }
  return courses.get(key)
}
export function pilotPath(stops) {
  const points = [berths[stops[0]]]
  for (let i = 1; i < stops.length; i++) {
    if (stops[i] !== stops[i - 1]) points.push(...pilotPoints(stops[i - 1], stops[i]).slice(1))
  }
  let d = 'M' + points[0]
  for (let i = 1; i < points.length - 1; i++)
    d += 'Q' + points[i] + ' ' + midpoint(points[i], points[i + 1])
  return d + 'L' + points.at(-1)
}
export function buoySegment(from, to) {
  const points = pilotPoints(from, to),
    i = Math.floor((points.length - 1) / 2)
  return [points[i], points[i + 1]]
}

// Frame the entire engraved water channel, including offshore bends and both harbour labels.
export function channelFrame(from,to) {
  const points = [...pilotPoints(from,to), ...[from,to].map(p=>greatSites[portTiles[p]].xy)]
  const xs = points.map(p=>p[0]), ys = points.map(p=>p[1])
  const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys)
  const width=Math.min(1000,Math.max(285,right-left+100,(bottom-top+112)*1.5))
  const height=Math.min(660,width/1.5)
  return [Math.max(0,Math.min(1000-width,(left+right-width)/2)),
    Math.max(0,Math.min(660-height,(top+bottom-height)/2)),width,height]
}
