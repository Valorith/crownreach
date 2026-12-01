// Offline counterfactuals. Each change is paired with the same policies, seed and physical homes.
import { runChart } from './chart-match.mjs'
import { seededOrder } from './adaptive-policies.mjs'
import { exportsByPort } from '../public/trade.js'

const original = [...exportsByPort]
const paired = [0, 0, 1, 1, 2, 2]
const fleet = Array(6).fill('Merchant')
const mixed = ['Merchant', 'Pilot', 'Surveyor', 'Scholar', 'Pilot', 'Merchant']
const controls = [
  { name: 'published' },
  { name: 'reversed seats', reverse: true },
  { name: 'forecast +3', phaseShift: 3 },
  { name: 'commodity names +1', goods: original.map((good) => (good + 1) % 3) },
  { name: 'exporters one island east', goods: original.map((_, h) => original[(h + 5) % 6]) },
  { name: 'equal second-buyer distance', goods: paired },
  { name: 'Needle Straits', chart: 'straits' },
]

function measure(control, policy, seeds) {
  const shares = Array(6).fill(0),
    roleShares = {},
    verdicts = []
  let clashes = 0
  // createTrade and all public quote helpers see the same experimental exports.
  exportsByPort.splice(0, 6, ...(control.goods ?? original))
  try {
    for (const seed of seeds) {
      const seats = seededOrder([0, 1, 2, 3, 4, 5], seed)
      if (control.reverse) seats.reverse()
      for (let rotation = 0; rotation < 6; rotation++) {
        const roles =
          policy === 'mixed' ? mixed : policy === 'military' ? Array(6).fill('Pilot') : fleet
        const result = runChart(seed, rotation, seats, roles, control.chart ?? 'lantern', {
          mirror: true,
          armed: policy === 'armed',
          oneVoyage: policy === 'armed',
          phase: (6 - rotation + (control.phaseShift ?? 0)) % 6,
        })
        const share = 1 / result.winners.length
        for (const h of result.winningHarbours) shares[h] += share
        for (const role of result.winners) roleShares[role] = (roleShares[role] ?? 0) + share
        verdicts.push([...result.winningHarbours].sort().join('/'))
        clashes += result.clashes
      }
    }
  } finally {
    exportsByPort.splice(0, 6, ...original)
  }
  return { shares, roleShares, clashes, verdicts }
}

for (const [block, base, step] of [
  ['reference', 87383, 977],
  ['holdout', 291217, 1879],
]) {
  const seeds = Array.from({ length: 8 }, (_, i) => base + step * i)
  for (const policy of ['merchant', 'military', 'armed', 'mixed']) {
    let baseline
    for (const control of controls) {
      if (
        policy !== 'merchant' &&
        !['published', 'equal second-buyer distance', 'Needle Straits'].includes(control.name)
      )
        continue
      const { shares, roleShares, clashes, verdicts } = measure(control, policy, seeds)
      baseline ??= verdicts
      const changed = verdicts.filter((v, i) => v !== baseline[i]).length
      console.log(
        JSON.stringify({
          block,
          policy,
          control: control.name,
          shares: shares.map((x) => +x.toFixed(2)),
          changed,
          clashes,
          roleShares: Object.fromEntries(
            Object.entries(roleShares).map(([role, value]) => [role, +value.toFixed(2)]),
          ),
        }),
      )
    }
  }
}
