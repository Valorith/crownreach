import { portTiles, expeditionReady } from './public/great-chart.js'
import { boardSites } from './public/map.js'
import {
  goods,
  specialties,
  concessions,
  exportGood,
  demandGood,
  marketCycle,
  windRun,
  portName,
  capacity,
  offer,
  ask,
  course,
  squall,
  tradeTypes,
  voyageQuote,
  sailingOptions,
  packetRenown,
} from './public/trade.js'
export function createTrade(players, rotation, chart) {
  const ports = Array.from({ length: chart === 'soundings' ? 12 : 6 }, (_, p) => {
    const stock = goods.map((_, good) =>
      good === exportGood(p, chart) ? 8 : good === demandGood(p, chart) ? 1 : 4,
    )
    return { stock, previous: stock.map(offer) }
  })
  return {
    weatherVersion: 2,
    ...(chart === 'soundings' ? { sailingOrders: 1, packetService: 1 } : {}),
    ...(chart !== 'lantern' && chart ? { chart } : {}),
    phase: chart === 'soundings' ? (12 - 2*rotation) % 12 : (6 - (rotation % 6)) % 6,
    ports,
    ships: players.map((h) => ({
      port: h.home / 4,
      specialty: null,
      voyage: null,
      lastLeg: null,
      receipt: null,
    })),
  }
}
function licensed(connected, port, chart) {
  if (chart === 'soundings') return connected.has(portTiles[port])
  return connected.has(port * 4) || connected.has(port * 4 + 3)
}
export function tradeView(g, p, visible, connected) {
  const m = g.trade
  if (!m) return null
  return {
    phase: m.phase,
    ...(m.chart ? { chart: m.chart } : {}),
    ...(m.weatherVersion ? { weatherVersion: m.weatherVersion } : {}),
    ...(m.packetService ? { packetService: 1 } : {}),
    ...(m.sailingOrders ? { sailingOrders: m.sailingOrders } : {}),
    ports: m.ports,
    ship: m.ships[p],
    canBuild: licensed(connected, m.ships[p].port, m.chart),
    licensed: !!m.ships[p].quay && licensed(connected, m.ships[p].quay.port, m.chart),
    sightings: m.ships.flatMap((s, i) =>
      i !== p &&
      (s.port === m.ships[p].port || licensed(visible,s.port,m.chart))
        ? [{ house: i, port: s.port }]
        : [],
    ),
  }
}
export function validateTrade(g, p, o, connected, limit) {
  const m = g.trade,
    ship = m?.ships[p]
  if (!ship) throw Error('This table uses the coastal charter without freight.')
  if (o.type === 'concession') {
    if (
      ship.voyage ||
      ship.quay ||
      !licensed(connected, ship.port, m.chart) ||
      typeof o.kind !== 'string' ||
      !Object.hasOwn(concessions, o.kind)
    )
      throw Error(
        'A quay concession needs a docked ship and a friendly supplied harbour or roadstead here.',
      )
    return { order: { type: 'concession', kind: o.kind }, cost: 3 }
  }
  if (o.type === 'specialize') {
    if (
      ship.specialty ||
      typeof o.specialty !== 'string' ||
      (o.specialty === 'packet' && !m.packetService) ||
      !Object.hasOwn(specialties, o.specialty)
    )
      throw Error('Choose one permanent maritime specialty.')
    return { order: { type: o.type, specialty: o.specialty }, cost: 3 }
  }
  if (o.type === 'layover') {
    if (!ship.voyage) throw Error('No cargo voyage is under way.')
    return { order: { type: o.type }, cost: 0 }
  }
  if (
    !Number.isInteger(o.to) ||
    o.to < 0 ||
    o.to >= m.ports.length ||
    o.to === ship.port ||
    !['coast', 'passage'].includes(o.course)
  )
    throw Error('Choose a different haven and a charted course.')
  if (o.type === 'divert') {
    if (!ship.voyage || (ship.voyage.amount && o.to === ship.voyage.origin))
      throw Error('A laden ship must sell away from its loading port.')
    return { order: { type: o.type, to: o.to, course: o.course }, cost: 0 }
  }
  if (g.round >= limit) throw Error('The final council meets before a new shipment can sail.')
  if (
    ship.voyage ||
    !Number.isInteger(o.good) ||
    o.good < 0 ||
    o.good >= goods.length ||
    !Number.isInteger(o.amount) ||
    o.amount < 0 ||
    o.amount > capacity(ship)
  )
    throw Error('Check the cargo space and docked ship.')
  const stock = m.ports[ship.port].stock[o.good]
  if (o.amount > stock) throw Error('The exchange has fewer lots available.')
  return {
    order: { type: 'freight', to: o.to, course: o.course, good: o.good, amount: o.amount },
    cost:
      o.amount * ask(stock) -
      Number(
        o.amount > 0 &&
          ship.quay?.kind === 'cooperage' &&
          ship.quay.port === ship.port &&
          licensed(connected, ship.port, m.chart),
      ),
  }
}
function makeVoyage(ship, o, units, paid, m) {
  return {
    origin: ship.port,
    to: o.to,
    course: o.course,
    legs: course(ship.port, o.to, o.course, m.chart),
    good: o.good,
    amount: units,
    paid,
    cleared: false,
    handling: 0,
    floor: ship.specialty === 'factor' ? Math.max(1, m.ports[o.to].previous[o.good] - 1) : 0,
  }
}
// The practice captain has exactly the public bulletin, its own fleet and its seat's fog.
export function merchantOrder(v) {
  const m = v.trade
  if (!m) return null
  const s = m.ship
  if (m.sailingOrders && s.voyage) {
    const { sail, wait, alternate } = sailingOptions(m, v.round, v.limit)
    const cargo = s.voyage
    // A working packet earns a first seal on a real voyage. Buy in only with a reserve
    // and enough seasons to visit another customs house. A charter response has priority.
    if (m.packetService && !s.specialty && v.coin >= 6 && v.round + 3 <= v.limit &&
        !v.charters?.length && packetRenown(m, { ...s, specialty:'packet' }, cargo.to, cargo.good, cargo.amount, sail.bid)) {
      return { type:'specialize', specialty:'packet' }
    }
    const betterWait = wait.eta <= Math.min(v.limit, sail.eta) && wait.net + wait.renown > sail.net + sail.renown
    const staying = betterWait ? wait : sail
    if (alternate && (staying.eta > v.limit || alternate.net + alternate.renown >= staying.net + staying.renown + 2 ||
        (alternate.net + alternate.renown >= staying.net + staying.renown && alternate.eta + 1 < staying.eta))) {
      return { type: 'divert', to: alternate.to, course: alternate.style }
    }
    return betterWait ? { type: 'layover' } : null
  }
  if (v.round >= v.limit) return null
  if (s.voyage) {
    const cargo = s.voyage,
      q = voyageQuote(m, { to: cargo.to, style: cargo.course }, v.round)
    // Use a ship order to avoid a handling charge when waiting still meets the same arrival date.
    if (q.legs[0]?.delay && !cargo.handling && cargo.amount && q.eta <= v.limit)
      return { type: 'layover' }
    return null
  }
  if (v.tech.length === 3 && !v.charters?.some(c => c.house === v.you) && (v.chart === 'soundings' ? expeditionReady(boardSites(v),v.cells.flatMap((c,id)=>c?.supplied?[id]:[])) : v.cells.some((c, id) => c?.supplied && id % 4 === 3))) return null
  let best = null,
    bestRate = 0
  for (let distance = 1; distance < m.ports.length; distance++) {
    const to = (s.port + distance) % m.ports.length
    for (let good = 0; good < goods.length; good++)
      for (const style of ['coast', 'passage']) {
        for (
          let amount = 1;
          amount <= Math.min(capacity(s), m.ports[s.port].stock[good]);
          amount++
        ) {
          const q = voyageQuote(m, { to, good, style, amount }, v.round)
          if (q.paid > v.coin || q.eta > v.limit) continue
          const rate = (q.net + q.renown) / (q.eta - v.round + 1)
          if (rate > bestRate) {
            bestRate = rate
            best = { type: 'freight', good, to, course: style, amount }
          }
        }
      }
  }
  return best
}
export function settleTrade(g, note, linked) {
  const m = g.trade
  if (!m) return
  const orders = g.players.map((h) => h.plan.find((o) => tradeTypes.includes(o.type)))
  const sales = [],
    funded = orders.map(() => 0),
    paid = orders.map(() => 0)
  const opening = m.ports.map((port) => ({ stock: [...port.stock] }))
  for (const s of m.ships) {
    s.lastLeg = null
    s.pulse = null
  }
  for (const port of m.ports) port.previous = port.stock.map(offer)
  // Each unit is allocated in circular harbour order. The opening bidder rotates by season
  // and market; indexing by home harbour keeps submission and seat ID order irrelevant.
  for (let port = 0; port < m.ports.length; port++)
    for (let good = 0; good < goods.length; good++) {
      const bidders = orders.flatMap((o, p) =>
        o?.type === 'freight' && o.amount && o.good === good && m.ships[p].port === port ? [p] : [],
      )
      if (!bidders.length) continue
      bidders.sort(
        (a, b) =>
          ((g.players[a].home / 4 - port + 6) % 6) - ((g.players[b].home / 4 - port + 6) % 6),
      )
      const first = (g.round + good) % bidders.length
      const queue = [...bidders.slice(first), ...bidders.slice(0, first)]
      const stock = m.ports[port].stock,
        price = ask(stock[good])
      for (let lot = 0; lot < 3; lot++)
        for (const p of queue)
          if (stock[good] && funded[p] < orders[p].amount) {
            funded[p]++
            paid[p] += price
            stock[good]--
          }
    }
  m.ships.forEach((ship, p) => {
    const o = orders[p],
      h = g.players[p]
    if (o?.type === 'concession') {
      h.coin -= 3
      ship.quay = { kind: o.kind, port: ship.port }
      note('Opened ' + concessions[o.kind] + ' at ' + portName(ship.port) + '.', null, p)
    }
    if (o?.type === 'specialize') {
      h.coin -= 3
      ship.specialty = o.specialty
      note('Chartered ' + specialties[o.specialty] + '.', null, p)
    }
    if (o?.type === 'freight') {
      if (o.amount && !funded[p]) {
        note('Auction empty at ' + portName(ship.port) + '. No coin spent.', null, p)
        return
      }
      if (
        funded[p] &&
        ship.quay?.kind === 'cooperage' &&
        ship.quay.port === ship.port &&
        licensed(linked[p], ship.port, m.chart)
      )
        paid[p]--
      h.coin -= paid[p]
      const market = {
        ship,
        ports: opening,
        weatherVersion: m.weatherVersion,
        packetService: m.packetService,
        phase: m.phase,
        ...(m.chart ? { chart: m.chart } : {}),
        licensed: !!ship.quay && licensed(linked[p], ship.quay.port, m.chart),
      }
      const q = voyageQuote(
        market,
        { to: o.to, good: o.good, amount: o.amount, style: o.course },
        g.round,
      )
      ship.voyage = makeVoyage(ship, o, funded[p], paid[p], m)
      ship.voyage.booked = {
        round: g.round,
        to: o.to,
        requested: o.amount,
        net: q.net,
        bid: q.bid,
        eta: q.eta,
        handling: q.handling,
        premium: q.premium,
      }
      ship.pulse = { round: g.round, type: 'departure', port: ship.port, to: o.to }
      note(
        funded[p]
          ? 'Loaded ' +
              funded[p] +
              ' of ' +
              o.amount +
              ' ' +
              goods[o.good] +
              ' at ' +
              portName(ship.port) +
              ' for ' +
              paid[p] +
              ' coin.'
          : 'Sailing in ballast to ' + portName(o.to) + '.',
        null,
        p,
      )
      return
    }
    const v = ship.voyage
    if (!v || o?.type === 'layover') {
      if (v) ship.pulse = { round: g.round, type: 'hold', port: ship.port }
      if (v) note('Held in haven at ' + portName(ship.port) + '.', null, p)
      return
    }
    if (o?.type === 'divert') {
      v.to = o.to
      v.course = o.course
      v.legs = course(ship.port, o.to, o.course, m.chart)
      v.floor = 0
      // A forecast delay already weathered is valid only if the same leg is retained.
      v.cleared = v.cleared === v.legs[0] ? v.cleared : false
      note('Altered course for ' + portName(o.to) + '.', null, p)
    }
    const next = v.legs[0]
    if (
      squall(ship.port, next, g.round, m.phase, m.chart) &&
      ship.specialty !== 'pilotage' &&
      v.cleared !== next
    ) {
      ship.pulse = { round: g.round, type: 'shelter', port: ship.port, to: next }
      v.cleared = next
      if (v.amount) v.handling = 2
      note(
        'Squall on the passage. Cargo sheltered at ' + portName(ship.port) + ' for one tide.',
        null,
        p,
      )
      return
    }
    const wind = windRun(m.weatherVersion, m.phase, g.round, ship.port, next, v.legs[1],m.chart)
    const destination = wind ? v.legs[1] : next
    ship.lastLeg = {
      from: ship.port,
      to: destination,
      ...(wind ? { via: next } : {}),
      round: g.round,
    }
    if (wind) {
      v.windCalls ??= []
      v.windCalls.push(next)
      note(
        'Following wind carried the ship through ' +
          portName(next) +
          ' to ' +
          portName(destination) +
          '.',
        null,
        p,
      )
    }
    ship.pulse = {
      round: g.round,
      type: o?.type === 'divert' ? 'diversion' : 'progress',
      port: destination,
    }
    ship.port = destination
    v.legs.splice(0, wind ? 2 : 1)
    v.cleared = false
    if (!v.legs.length) sales.push({ p, port: destination, v })
  })
  // Every shipment at one call clears at the same volume-adjusted bid. A glut lowers all bids.
  for (let port = 0; port < m.ports.length; port++)
    for (let good = 0; good < goods.length; good++) {
      const deliveries = sales.filter((s) => s.port === port && s.v.good === good)
      const total = deliveries.reduce((sum, s) => sum + s.v.amount, 0),
        stock = m.ports[port].stock
      const bid = offer(stock[good] + Math.floor(total / 2))
      for (const { p, v } of deliveries) {
        const ship = m.ships[p],
          handling = v.handling || 0,
          premium = Number(
            v.amount >= 2 &&
              ship.quay?.kind === 'auction' &&
              ship.quay.port === port &&
              licensed(linked[p], port, m.chart),
          ),
          gross = Math.max(0, v.amount * Math.max(bid, v.floor) - handling) + premium
        const renown = packetRenown(m, ship, port, good, v.amount, bid)
        if (renown) {
          ship.packetCalls ??= []
          ship.packetCalls.push(port)
          g.players[p].renown += renown
          note(portName(port) + ' sealed the packet book. +' + renown + ' council renown.', null, p)
        }
        g.players[p].coin += gross
        ship.pulse = { round: g.round, type: 'arrival', port }
        ship.ledger ??= ship.receipt ? [ship.receipt] : []
        ship.receipt = {
          booked: v.booked,
          ...(v.windCalls ? { windCalls: v.windCalls } : {}),
          bid: Math.max(bid, v.floor),
          round: g.round,
          port,
          good,
          amount: v.amount,
          paid: v.paid,
          gross,
          handling,
          premium,
          ...(renown ? { renown } : {}),
        }
        ship.ledger.push(ship.receipt)
        ship.voyage = null
        note(
          v.amount
            ? 'Delivered ' +
                v.amount +
                ' ' +
                goods[good] +
                ' at ' +
                portName(port) +
                ' for ' +
                gross +
                ' coin (' +
                (gross - v.paid) +
                ' net).'
            : 'Ballast voyage reached ' + portName(port) + '.',
          null,
          p,
        )
      }
      const { production, consumption } = marketCycle(m, port, good, g.round)
      const before = opening[port].stock[good],
        loaded = before - stock[good]
      const consumed = Math.min(consumption, stock[good] + total + production)
      const closing = Math.min(10, stock[good] + total + production - consumed)
      m.ports[port].flows ??= []
      m.ports[port].flows[good] = {
        before,
        loaded,
        landed: total,
        produced: production,
        consumed,
        overflow: Math.max(0, stock[good] + total + production - consumed - closing),
      }
      stock[good] = closing
    }
}
