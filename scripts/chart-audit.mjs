import { runChart } from './chart-match.mjs'
import { seededOrder } from './adaptive-policies.mjs'
const seatCheck = process.argv.includes('--seat-check')
const options = {
  mirror: seatCheck,
  armed: process.argv.includes('--armed'),
  oneVoyage: process.argv.includes('--one-voyage'),
}
for (const n of [2, 6]) {
  if (seatCheck) {
    for (const role of ['Pilot', 'Merchant'])
      for (const chart of ['lantern', 'straits']) {
        const shares = Array(6).fill(0)
        for (let sample = 0; sample < 8; sample++)
          for (let rotation = 0; rotation < 6; rotation++) {
            const roles = Array(n).fill(role),
              seed = 87383 + 977 * sample
            const r = runChart(
              seed,
              rotation,
              seededOrder(
                roles.map((_, i) => i),
                seed,
              ),
              roles,
              chart,
              options,
            )
            for (const h of r.winningHarbours) shares[h] += 1 / r.winningHarbours.length
          }
        console.log(
          JSON.stringify({
            n,
            role,
            chart,
            crownsByHarbour: shares.map((x) => Number(x.toFixed(2))),
          }),
        )
      }
    continue
  }
  const totals = () => ({ crowns: {}, paths: {}, net: 0, deliveries: 0 }),
    result = { lantern: totals(), straits: totals() }
  let changed = 0,
    books = 0
  for (let i = 0; i < 48; i++) {
    const seed = (process.argv.includes('--held-out') ? 87383 : 17419) + 977 * i,
      roles =
        n === 2
          ? ['Merchant', ['Pilot', 'Scholar', 'Surveyor'][Math.floor(i / 6) % 3]]
          : ['Merchant', 'Pilot', 'Surveyor', 'Scholar', 'Pilot', 'Merchant']
    const seats = seededOrder(
      roles.map((_, p) => p),
      seed,
    )
    const both = Object.keys(result).map((chart) => {
      const r = runChart(seed, i % 6, seats, roles, chart, options),
        t = result[chart]
      for (const role of r.winners) t.crowns[role] = (t.crowns[role] || 0) + 1 / r.winners.length
      t.paths[r.path] = (t.paths[r.path] || 0) + 1
      t.net += r.net
      t.deliveries += r.deliveries
      return r
    })
    const count = Math.min(...both.map((r) => r.openings.length))
    books += count
    for (let k = 0; k < count; k++) changed += Number(both[0].openings[k] !== both[1].openings[k])
  }
  console.log(JSON.stringify({ seats: n, pairs: 48, changed, books, result }))
}
