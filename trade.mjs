import {
  goods,
  specialties,
  concessions,
  exportsByPort,
  demandGood,
  portName,
  capacity,
  offer,
  ask,
  course,
  squall,
  tradeTypes,
} from './public/trade.js'
export function createTrade(players, rotation) {
  const ports = Array.from({ length: 6 }, (_, p) => {
    const stock = goods.map((_, good) =>
      good === exportsByPort[p] ? 8 : good === demandGood(p) ? 1 : 4,
    )
    return { stock, previous: stock.map(offer) }
  })
  return {
    phase: (6 - (rotation % 6)) % 3,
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
function licensed(connected, port) {
  return connected.has(port * 4) || connected.has(port * 4 + 3)
}
export function tradeView(g, p, visible, connected) {
  const m = g.trade
  if (!m) return null
  return {
    phase: m.phase,
    ports: m.ports,
    ship: m.ships[p],
    canBuild: licensed(connected, m.ships[p].port),
    licensed: !!m.ships[p].quay && licensed(connected, m.ships[p].quay.port),
    sightings: m.ships.flatMap((s, i) =>
      i !== p &&
      (s.port === m.ships[p].port || visible.has(s.port * 4) || visible.has(s.port * 4 + 3))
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
      !licensed(connected, ship.port) ||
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
    o.to > 5 ||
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
          licensed(connected, ship.port),
      ),
  }
}
function makeVoyage(ship, o, units, paid, m) {
  return {
    origin: ship.port,
    to: o.to,
    course: o.course,
    legs: course(ship.port, o.to, o.course),
    good: o.good,
    amount: units,
    paid,
    cleared: false,
    handling: 0,
    floor: ship.specialty === 'factor' ? Math.max(1, m.ports[o.to].previous[o.good] - 1) : 0,
  }
}
export function settleTrade(g, note, linked) {
  const m = g.trade
  if (!m) return
  const orders = g.players.map((h) => h.plan.find((o) => tradeTypes.includes(o.type)))
  const sales = [],
    funded = orders.map(() => 0),
    paid = orders.map(() => 0)
  for (const s of m.ships) s.lastLeg = null
  for (const port of m.ports) port.previous = port.stock.map(offer)
  // Each unit is allocated in circular harbour order. The opening bidder rotates by season
  // and market; indexing by home harbour keeps submission and seat ID order irrelevant.
  for (let port = 0; port < 6; port++)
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
        licensed(linked[p], ship.port)
      )
        paid[p]--
      h.coin -= paid[p]
      ship.voyage = makeVoyage(ship, o, funded[p], paid[p], m)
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
      if (v) note('Held in haven at ' + portName(ship.port) + '.', null, p)
      return
    }
    if (o?.type === 'divert') {
      v.to = o.to
      v.course = o.course
      v.legs = course(ship.port, o.to, o.course)
      v.floor = 0
      // A forecast delay already weathered is valid only if the same leg is retained.
      v.cleared = v.cleared === v.legs[0] ? v.cleared : false
      note('Altered course for ' + portName(o.to) + '.', null, p)
    }
    const next = v.legs[0]
    if (
      squall(ship.port, next, g.round, m.phase) &&
      ship.specialty !== 'pilotage' &&
      v.cleared !== next
    ) {
      v.cleared = next
      if (v.amount) v.handling = 2
      note(
        'Squall on the passage. Cargo sheltered at ' + portName(ship.port) + ' for one tide.',
        null,
        p,
      )
      return
    }
    ship.lastLeg = { from: ship.port, to: next, round: g.round }
    ship.port = next
    v.legs.shift()
    v.cleared = false
    if (!v.legs.length) sales.push({ p, port: next, v })
  })
  // Every shipment at one call clears at the same volume-adjusted bid. A glut lowers all bids.
  for (let port = 0; port < 6; port++)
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
              licensed(linked[p], port),
          ),
          gross = Math.max(0, v.amount * Math.max(bid, v.floor) - handling) + premium
        g.players[p].coin += gross
        ship.receipt = {
          round: g.round,
          port,
          good,
          amount: v.amount,
          paid: v.paid,
          gross,
          handling,
          premium,
        }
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
      const production = Number(good === exportsByPort[port]),
        consumption = Number(
          good === demandGood(port) ||
            (good !== exportsByPort[port] && (port + good + g.round) % 4 === 0),
        )
      stock[good] = Math.min(10, Math.max(0, stock[good] + total + production - consumption))
    }
}
