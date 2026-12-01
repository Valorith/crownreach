// Paired opening experiment. Run a seed's eight 72-game batches sequentially.
import { createGame, resolve, seal, supply } from '../engine.mjs'
import { greatSites as tiles } from '../public/great-chart.js'
import { plan, random } from './soundings-audit.mjs'

const roster = ['frontier', 'charter', 'merchant']
const addresses = ['D13', 'D11'].map((address) => tiles.find((tile) => tile.address === address).id)
function arrangement(count, mixed, group, seed) {
  const base =
    count === 6
      ? mixed
        ? ['patrol', 'charter', 'merchant', 'frontier', 'charter', 'patrol']
        : [...roster, ...roster]
      : mixed
        ? ['patrol', roster[group % 3]]
        : [roster[group % 3], roster[(group + 1) % 3]]
  const roll = random(seed + group * 331)
  for (let k = base.length - 1; k > 0; k--) {
    const j = Math.floor(roll() * (k + 1))
    ;[base[k], base[j]] = [base[j], base[k]]
  }
  return base
}
function totalRow() {
  return { seats: 0, wins: 0, linked: 0, roads: 0, tech: 0, raid: 0 }
}
function play(count, mixed, seed, variant, compareCharters) {
  const homes = Array.from({ length: 6 }, totalRow)
  const policies = {},
    paths = {}
  const launchTreasuries = []
  let turns = 0,
    declarations = 0,
    stopped = 0,
    responses = 0
  for (let i = 0; i < 72; i++) {
    const group = Math.floor(i / 6)
    const order = arrangement(count, mixed, group, seed)
    const game = createGame(
      order.map((name) => ({ name })),
      i % 6,
      undefined,
      'soundings',
      compareCharters && variant === 1,
    )
    const briar = game.players.findIndex((p) => p.home === 20)
    if (!compareCharters && briar !== -1) {
      for (const id of addresses)
        game.cells[id] = { owner: null, force: tiles[id].kind === 1 ? 2 : 1, market: false }
      game.cells[addresses[variant]] = { owner: briar, force: 3, market: false }
    }
    const raiders = new Set()
    for (const [p, policy] of order.entries()) {
      homes[game.players[p].home / 4].seats++
      ;(policies[policy] ??= totalRow()).seats++
    }
    while (!game.finished) {
      const tide = game.round
      for (let p = 0; p < count; p++) {
        // Fresh streams per seat/season keep changed move counts from perturbing other captains' noise.
        const roll = random(seed + group * 7919 + p * 503 + tide * 1031)
        const orders = plan(game, p, order[p], roll)
        if (
          game.charters?.some(
            (c) =>
              c.house !== p &&
              orders.some((o) => o.type === 'march' && game.cells[o.to].owner === c.house),
          )
        )
          responses++
        if (order[p] === 'charter' && orders.some((order) => order.type === 'expedition')) {
          launchTreasuries.push(game.players[p].coin)
        }
        if (
          tide <= 6 &&
          orders.some(
            (o) =>
              o.type === 'march' && game.cells[o.to].owner !== null && game.cells[o.to].owner !== p,
          )
        )
          raiders.add(p)
        seal(game, p, orders)
      }
      resolve(game)
      declarations += game.charters?.length || 0
      stopped += game.events.filter((e) => e.text.endsWith(' lost its expedition charter.')).length
      if (tide === 4) {
        for (const [p, h] of game.players.entries()) {
          const held = [...supply(game, p)]
          for (const row of [homes[h.home / 4], policies[order[p]]]) {
            row.linked += held.length
            row.roads += held.filter((id) => tiles[id].kind === 3).length
            row.tech += h.tech.length
          }
        }
      }
    }
    for (const p of raiders) policies[order[p]].raid++
    turns += game.round
    for (const { p, reason } of game.finished.winners) {
      const share = 1 / game.finished.winners.length
      homes[game.players[p].home / 4].wins += share
      policies[order[p]].wins += share
      paths[reason] = (paths[reason] || 0) + share
    }
  }
  launchTreasuries.sort((a, b) => a - b)
  const metric = (row, field) => +(row[field] / row.seats).toFixed(2)
  return {
    seed,
    count,
    mixed,
    post: compareCharters ? 'D11' : tiles[addresses[variant]].address,
    ...(compareCharters ? { publicCharter: variant === 1, declarations, stopped, responses } : {}),
    homeWins: homes.map((x) => x.wins),
    fourSeasonRoads: homes.map((x) => metric(x, 'roads')),
    fourSeasonLand: homes.map((x) => metric(x, 'linked')),
    policies: Object.fromEntries(
      Object.entries(policies).map(([key, row]) => [
        key,
        {
          wins: row.wins,
          appearances: row.seats,
          raidedBySix: metric(row, 'raid'),
          discoveriesByFour: metric(row, 'tech'),
        },
      ]),
    ),
    charterLaunches: launchTreasuries.length,
    charterLaunchesWithNineCoin: launchTreasuries.filter((coin) => coin >= 9).length,
    medianLaunchTreasury: launchTreasuries[Math.floor(launchTreasuries.length / 2)] ?? null,
    paths,
    meanSeason: +(turns / 72).toFixed(1),
  }
}
const compareCharters = process.argv.includes('--charters')
const seeds = process.argv
  .slice(2)
  .filter((arg) => arg !== '--charters')
  .map(Number)
for (const seed of seeds.length ? seeds : [71, 31991, 104729])
  for (const count of [2, 6])
    for (const mixed of [false, true])
      for (const variant of [0, 1])
        console.log(JSON.stringify(play(count, mixed, seed, variant, compareCharters)))
