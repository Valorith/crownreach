import { expeditionReady, flagshipLimit, stagingTiles } from './public/great-chart.js'
import { boardSites, connections, charterApproach, houses } from './public/map.js'
import { createTrade, tradeView, validateTrade, settleTrade, merchantOrder } from './trade.mjs'
import { tradeTypes } from './public/trade.js'
export const LIMIT = 12
export const techs = { shipwrights: 4, cartography: 4, banking: 4 }
export const prices = { muster: 2, market: 3, research: 4, expedition: 7, march: 0 }
const starts = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 3, 5],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
}
export function createGame(
  roster,
  rotation = 0,
  seating = roster.map((_, i) => i),
  chart = 'lantern',
  publicCharter = true,
) {
  if (!starts[roster.length]) throw Error('Seat two to six houses.')
  const sites = boardSites({chart})
  const cells = sites.map((s) => ({ owner: null, force: s.kind === 1 ? 2 : 1, market: false }))
  const players = roster.map((r, i) => {
    const slots = starts[roster.length],
      slot = slots[seating[i]]
    const home = 4 * ((slot + rotation) % 6)
    cells[home] = { owner: i, force: 6, market: false }
    if (chart === 'soundings') {
      const neighbour = stagingTiles[home/4]
      if (neighbour !== undefined) cells[neighbour] = {owner:i,force: 3,market:false}
      cells[home].force = 7
    }
    const flanked =
      roster.length === 5 && slots.includes((slot + 5) % 6) && slots.includes((slot + 1) % 6)
    return {
      name: r.name,
      bot: !!r.bot,
      ...(r.bot && r.style ? {style:r.style} : {}),
      home,
      coin: flanked ? 6 : 5,
      renown: 0,
      tech: [],
      plan: null,
    }
  })
  return {
    round: 1,
    chartVersion: chart === 'soundings' ? (publicCharter ? 5 : 4) : chart === 'straits' ? 3 : 2,
    ...(chart === 'soundings' && publicCharter ? { charters: [] } : {}),
    ...(chart !== 'lantern' ? { chart } : {}),
    trade: createTrade(players, rotation, chart),
    players,
    cells,
    events: [],
    chronicle: players.map(() => []),
    finished: null,
  }
}
export function supply(g, p) {
  const neighbors = connections(g)
  const home = g.players[p].home
  const seen = new Set(),
    todo = g.cells[home].owner === p ? [home] : []
  while (todo.length) {
    const id = todo.pop()
    if (seen.has(id)) continue
    seen.add(id)
    for (const n of neighbors[id]) if (g.cells[n].owner === p) todo.push(n)
  }
  return seen
}
function vision(g, p) {
  const neighbors = connections(g)
  const v = new Set()
  g.cells.forEach((c, i) => {
    if (c.owner === p) {
      v.add(i)
      neighbors[i].forEach((n) => v.add(n))
    }
  })
  return v
}
function income(g, p, connected) {
  return (
    2 +
    Number(g.players[p].tech.includes('banking')) * 2 +
    [...connected].reduce((sum,i) => sum + (g.cells[i].market ? 1 + Number(Boolean(boardSites(g)[i].estate)) : 0),0)
  )
}
export function view(g, p) {
  const visible = vision(g, p),
    connected = supply(g, p),
    me = g.players[p]
  return {
    round: g.round,
    limit: g.chart === 'soundings' ? flagshipLimit : LIMIT,
    chartVersion: g.chartVersion ?? 1,
    ...(g.charters ? { charters: g.charters.map(({ house, due }) => ({ house, due })) } : {}),
    ...(g.chart ? { chart: g.chart } : {}),
    you: p,
    trade: tradeView(g, p, visible, connected),
    home: me.home,
    coin: me.coin,
    income: income(g, p, connected),
    tech: me.tech,
    renown: me.renown,
    plan: me.plan,
    players: g.players.map((h) => ({ name: h.name, bot: h.bot, ...(h.bot && h.style ? {style:h.style} : {}), ready: h.plan !== null })),
    cells: g.cells.map((c, i) =>
      visible.has(i) ? { ...c, supplied: c.owner === p ? connected.has(i) : undefined } : null,
    ),
    voyages: (g.voyages || [])
      .filter((m) => m.audience.includes(p))
      .map(({ at, to }) => ({ at, to })),
    clashes: (g.clashes || []).filter((m) => m.audience.includes(p)).map((m) => m.id),
    battles: (g.clashes || [])
      .filter((c) => c.outcome && c.audience.includes(p))
      .map((c) => c.outcome),
    chronicle: g.chronicle?.[p] || [],
    events: g.events.filter((e) => e.audience.includes(p)).map((e) => e.text),
    finished: g.finished,
  }
}
export function validate(g, p, orders) {
  const sites = boardSites(g)
  const neighbors = connections(g)
  const h = g.players[p]
  if (g.finished || !h || h.plan !== null) throw Error('This house cannot seal orders now.')
  if (!Array.isArray(orders) || orders.length > 2) throw Error('Choose up to two orders.')
  const used = new Set(),
    studies = new Set(h.tech),
    connected = supply(g, p)
  let cost = 0
  return orders.map((o) => {
    if (tradeTypes.includes(o?.type)) {
      if (used.has('ship')) throw Error('Your vessel can receive one order per season.')
      used.add('ship')
      const result = validateTrade(g, p, o, connected, g.chart === 'soundings' ? flagshipLimit : LIMIT)
      cost += result.cost
      if (cost > h.coin) throw Error('Your treasury cannot fund these orders.')
      return result.order
    }
    if (!o || typeof o.type !== 'string' || !Object.hasOwn(prices, o.type))
      throw Error('Unknown order.')
    cost += prices[o.type]
    if (cost > h.coin) throw Error('Your treasury cannot fund these orders.')
    if (o.type === 'research') {
      if (typeof o.tech !== 'string' || !Object.hasOwn(techs, o.tech) || studies.has(o.tech))
        throw Error('Choose an undiscovered discipline.')
      studies.add(o.tech)
      return { type: o.type, tech: o.tech }
    }
    if (o.type === 'expedition') {
      if (g.charters?.some(c => c.house === p)) throw Error('Your expedition charter is already public.')
      if (g.charters && g.round >= flagshipLimit) throw Error('A charter needs one more season before the council.')
      if (h.tech.length < 3 || ![...connected].some((i) => sites[i].kind === 3) || used.has('sail') || (g.chart === 'soundings' && !expeditionReady(sites, connected)))
        throw Error(g.chart === 'soundings' ? 'Link twelve provinces, including roadsteads in two regions, and make three discoveries.' : 'An expedition needs three discoveries and a supplied roadstead.')
      used.add('sail')
      return { type: o.type }
    }
    if (!Number.isInteger(o.at) || g.cells[o.at]?.owner !== p || used.has(o.at))
      throw Error('Each province can issue one local order.')
    used.add(o.at)
    if (o.type === 'march') {
      if (
        !neighbors[o.at].includes(o.to) ||
        !Number.isInteger(o.amount) ||
        o.amount < 1 ||
        o.amount >= g.cells[o.at].force
      )
        throw Error('Sail one route and leave a guard behind.')
      return { type: o.type, at: o.at, to: o.to, amount: o.amount }
    }
    if (!connected.has(o.at)) throw Error('Connect this province to your home harbour.')
    if (o.type === 'market' && g.cells[o.at].market)
      throw Error('This province already has a market.')
    return { type: o.type, at: o.at }
  })
}
export function seal(g, p, orders) {
  g.players[p].plan = validate(g, p, orders)
}
export function botPlan(g, p) {
  const v = view(g, p)
  const sites = boardSites(v)
  const neighbors = connections(v)
  const plan = []
  function add(o) {
    try {
      validate(g, p, [...plan, o])
      plan.push(o)
      return true
    } catch {
      return false
    }
  }
  const response = charterApproach(v)
  if (response?.margin > 0) add({ type: 'march', at: response.at, to: response.to, amount: response.amount })
  if (v.tech.length === 3 && add({ type: 'expedition' })) return plan
  const style = v.players[p].style
  if (style === 'discovery') {
    const next = ['banking','cartography','shipwrights'].find(tech => !v.tech.includes(tech))
    if (next) add({type:'research',tech:next})
  }
  if (style === 'trade' || (!style && v.players[p].bot && p % 2 === 1)) {
    const booking = merchantOrder(v)
    if (booking) add(booking)
  }
  const owned = sites
    .filter((s) => v.cells[s.id]?.owner === p)
    .sort((a, b) => ((a.id - v.home + sites.length) % sites.length) - ((b.id - v.home + sites.length) % sites.length))
  const moves = owned
    .flatMap((s) =>
      neighbors[s.id]
        .filter((n) => v.cells[n]?.owner !== p)
        .map((to) => {
          const a = v.cells[s.id].force - 1,
            d = v.cells[to].force + Number(sites[to].kind === 1)
          return {
            at: s.id,
            to,
            a,
            value:
              (a > d ? 20 : 0) +
              (sites[to].kind === 2 ? 6 : 0) +
              (v.cells[to].owner !== null ? 3 : 0) -
              d,
          }
        }),
    )
    .filter((m) => m.a > 0)
    .sort((a, b) => b.value - a.value || ((a.to - v.home + sites.length) % sites.length) - ((b.to - v.home + sites.length) % sites.length))
  if (moves[0]?.value >= 16) {
    const m = moves[0]
    add({ type: 'march', at: m.at, to: m.to, amount: m.a })
  }
  if (style === 'expansion' && moves[0]?.value >= 16) {
    const flank = moves.find(m => m.value >= 16 && m.at !== moves[0].at && m.to !== moves[0].to)
    if (flank) add({type:'march',at:flank.at,to:flank.to,amount:flank.a})
  }
  if (style === 'trade' && plan.length < 2) {
    const estate = owned.find(s => s.estate && v.cells[s.id].supplied && !v.cells[s.id].market)
    if (estate) add({type:'market',at:estate.id})
  }
  const unseen = Object.keys(techs).filter((t) => !v.tech.includes(t))
  if (style !== 'discovery' && unseen.length && (p % 3 === 1 || g.round % 2 === 0 || !moves.length))
    add({ type: 'research', tech: unseen[(p + g.round) % unseen.length] })
  for (const s of [...owned].sort(
    (a, b) =>
      neighbors[b.id].filter((n) => v.cells[n]?.owner !== p).length -
      neighbors[a.id].filter((n) => v.cells[n]?.owner !== p).length,
  )) {
    if (plan.length === 2) break
    if (
      (style || v.tech.length < 3 || !owned.some((s) => s.kind === 3 && v.cells[s.id].supplied)) &&
      v.cells[s.id].force < 7
    )
      add({ type: 'muster', at: s.id })
  }
  return plan
}
export function resolve(g, missedDeadline = []) {
  const sites = boardSites(g)
  if (g.finished || g.players.some((h) => h.plan === null)) throw Error('Wait for all houses.')
  const previousOwners = g.cells.map((c) => c.owner)
  const before = g.players.map((_, p) => vision(g, p)),
    linked = g.players.map((_, p) => supply(g, p))
  const log = [],
    arrivals = new Map(),
    sailed = new Set(),
    voyages = [],
    clashes = []
  const priorTech = g.players.map((h) => new Set(h.tech))
  function note(text, id, p) {
    log.push({ text, id, p })
  }
  for (const p of missedDeadline)
    note(
      'Your house passed because no sealed orders reached the table before the deadline.',
      null,
      p,
    )
  g.players.forEach((h, p) => {
    for (const o of h.plan) {
      if (tradeTypes.includes(o.type)) continue
      h.coin -= prices[o.type]
      if (o.type === 'research') {
        h.tech.push(o.tech)
        note('Completed ' + o.tech + '.', null, p)
      }
      if (o.type === 'expedition') sailed.add(p)
      if (o.type === 'muster') {
        const n = 3 + Number(priorTech[p].has('shipwrights'))
        g.cells[o.at].force += n
        note(sites[o.at].name + ' mustered ' + n + ' companies.', o.at, p)
      }
      if (o.type === 'market') {
        g.cells[o.at].market = true
        note('A market opened at ' + sites[o.at].name + '.', o.at, p)
      }
    }
  })
  g.players.forEach((h, p) => {
    for (const o of h.plan.filter((o) => o.type === 'march')) {
      g.cells[o.at].force -= o.amount
      voyages.push({ at: o.at, to: o.to, p })
      if (!arrivals.has(o.to)) arrivals.set(o.to, new Map())
      const a = arrivals.get(o.to)
      const old = a.get(p) || { units: 0, bonus: 0 }
      old.units += o.amount
      old.bonus = Math.max(
        old.bonus,
        Number(linked[p].has(o.at) && priorTech[p].has('cartography')),
      )
      a.set(p, old)
    }
  })
  for (const [id, groups] of arrivals) {
    const c = g.cells[id],
      def = c.owner ?? -1,
      prior = groups.get(def) || { units: 0, bonus: 0 }
    groups.set(def, { units: prior.units + c.force, bonus: Number(sites[id].kind === 1) })
    const powers = [...groups]
      .map(([p, f]) => ({ p, ...f, power: f.units + f.bonus }))
      .sort((a, b) => b.power - a.power || Number(b.p === def) - Number(a.p === def) || a.p - b.p)
    const top = powers[0],
      second = powers[1]
    if (!second) {
      c.force = top.units
      note(sites[id].name + ' received reinforcements.', id, top.p)
      continue
    }
    const tied = top.power === second.power,
      win = tied ? def : top.p
    c.owner = win === -1 ? null : win
    c.force = tied ? 1 : Math.max(1, top.units - Math.ceil(second.power / 2))
    clashes.push({
      id,
      outcome: {
        site: id,
        winner: c.owner,
        held: win === def,
        tied,
        strengths: powers.map(({ p, power }) => ({ house: p === -1 ? null : p, power })),
      },
    })
    const title = win === -1 ? 'The free cities' : g.players[win].name
    note(
      title +
        (win === def ? ' held ' : ' took ') +
        sites[id].name +
        ' (' +
        powers
          .map((x) => (x.p === -1 ? 'Free guard' : g.players[x.p].name) + ' ' + x.power)
          .join(' / ') +
        (tied ? ', tied forces withdraw' : '') +
        ').',
      id,
      null,
    )
  }
  settleTrade(g, note, linked)
  const wins = []
  const newlyDeclared = []
  const publicDispatch = text => log.push({ text, public: true })
  g.players.forEach((h, p) => {
    const con = supply(g, p),
      beacons = [...con].filter((i) => sites[i].kind === 2).length,
      markets = [...con].filter((i) => g.cells[i].market).length
    h.coin += income(g, p, con)
    h.renown += beacons * 2 + markets
    const cut = [],
      restored = [],
      stranded = []
    g.cells.forEach((c, i) => {
      if (c.owner !== p) return
      if (!con.has(i)) c.force = Math.max(1, c.force - 1)
      if (previousOwners[i] !== p) {
        if (!con.has(i)) stranded.push(sites[i].name)
      } else if (linked[p].has(i) && !con.has(i)) cut.push(sites[i].name)
      else if (!linked[p].has(i) && con.has(i)) restored.push(sites[i].name)
    })
    if (stranded.length) note('Arrived without supply at ' + stranded.join(', ') + '.', null, p)
    if (cut.length) note('Supply cut at ' + cut.join(', ') + '.', null, p)
    if (restored.length) note('Supply restored at ' + restored.join(', ') + '.', null, p)
    if (beacons >= 3 && (g.chart !== 'soundings' || new Set([...con].filter(i=>sites[i].kind===2).map(i=>sites[i].isle)).size>=2)) wins.push({ p, reason: g.chart === 'soundings' ? 'Beacon League' : 'Three Lanterns' })
    if (g.charters) {
      const due = g.charters.some(c => c.house === p && c.due === g.round)
      if (due || sailed.has(p)) {
        const eligible = expeditionReady(sites, con)
        if (due) {
          publicDispatch(houses[p][0] + (eligible ? ' sailed under its charter.' : ' lost its expedition charter.'))
          if (eligible && !wins.some(w => w.p === p)) wins.push({ p, reason: 'Grand Expedition' })
        } else if (eligible) {
          newlyDeclared.push({ house: p, due: g.round + 1 })
        } else {
          note('Your charter petition failed after combat. The seven coin were spent.', null, p)
        }
      }
    } else if (!wins.some(w => w.p === p) && sailed.has(p) &&
        (g.chart !== 'soundings' || expeditionReady(sites,con)) && [...con].some((i) => sites[i].kind === 3)) {
      wins.push({ p, reason: 'Grand Expedition' })
    }
    h.plan = null
  })
  if (g.charters) {
    g.charters = wins.length ? [] : newlyDeclared
    for (const {house,due} of g.charters)
      publicDispatch(houses[house][0] + ' declared an expedition. Departure after season ' + due + ' combat.')
  }
  const after = g.players.map((_, p) => vision(g, p))
  const observers = (check) => g.players.map((_, p) => p).filter(check)
  g.voyages = voyages.map((m) => ({
    at: m.at,
    to: m.to,
    audience: observers((p) => p === m.p || (before[p].has(m.at) && before[p].has(m.to))),
  }))
  g.clashes = clashes.map(({ id, outcome }) => ({
    id,
    outcome,
    audience: observers((p) => before[p].has(id) || after[p].has(id)),
  }))
  g.events = log.map((e) => ({
    text: e.text,
    audience: g.players
      .map((_, p) => p)
      .filter((p) => e.public || e.p === p || (e.id !== null && (before[p].has(e.id) || after[p].has(e.id)))),
  }))
  g.chronicle ??= g.players.map(() => [])
  g.players.forEach((_, p) =>
    g.chronicle[p].push({
      round: g.round,
      events: g.events.filter((e) => e.audience.includes(p)).map((e) => e.text),
    }),
  )
  if (!wins.length && g.round === (g.chart === 'soundings' ? flagshipLimit : LIMIT))
    g.players.forEach((_, p) => wins.push({ p, reason: 'Council of Renown' }))
  if (wins.length) {
    const scores = g.players.map((h, p) => ({
      p,
      renown: h.renown,
      land: supply(g, p).size,
      coin: h.coin,
    }))
    const cmp = (a, b) => b.renown - a.renown || b.land - a.land || b.coin - a.coin
    wins.sort((a, b) => cmp(scores[a.p], scores[b.p]))
    const best = scores[wins[0].p]
    g.finished = { winners: wins.filter((w) => cmp(scores[w.p], best) === 0), scores }
  } else g.round++
}
