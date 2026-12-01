import { greatSites, portTiles, portRing, freightCuts } from './great-chart.js'
import { stamp } from './icons.js'
import { berths, buoySegment, pilotPath } from './soundings-pilot.js'
import { isles, sites, houses, seaPassages } from './map.js'
import {
  goods,
  specialties,
  concessions,
  voyageQuote,
  sailingOptions,
  visibleCourse,
  coastalSeparation,
  portName,
  exportGood,
  demandGood,
  capacity,
  ask,
  offer,
  course,
  squall,
  isOpen,
  regionalFront,
  warehouseGood,
  tradeTypes,
} from './trade.js'
const inks = ['#bc7330', '#6574a8', '#537a64']
const icons = [
  '<path d="M4 16q5-7 8-4 2-8 6-8-1 7-5 10 4 0 6 3-7 4-15-1Z"/><path d="M5 19 17 7"/>',
  '<path d="M9 3h6v4l4 5v6q-6 4-14 0v-6l4-5Z"/><path d="M6 13h12M9 5h6"/>',
  '<path d="m4 12 9-8 7 4-9 8Z"/><path d="m4 12 1 5 7 4 8-9V8M11 16l1 5"/>',
]
function icon(i) {
  return (
    '<svg class="goods-mark" aria-hidden="true" viewBox="0 0 24 24" style="color:' +
    inks[i] +
    '"><g fill="currentColor" fill-opacity=".27" stroke="currentColor" stroke-width="1.7">' +
    icons[i] +
    '</g></svg>'
  )
}
const specDice = { pilotage:'helm', hold:'crate', factor:'seal', packet:'packet' }
const specText = {
  packet: 'Earn 3 renown on your first qualifying delivery at each port. Carry 2 sought lots from at least 3 coastal links away. The clearing bid must be 4 or more.',
  pilotage: 'Sail storm passages on time. Avoid the 2-coin storm charge on a laden voyage.',
  hold: 'Add a third lot. Earn more on wide price gaps, while a large delivery can lower its own bid.',
  factor: 'Guarantee a bid one below today’s destination bid. Diverting cancels the guarantee.',
}
export function freightLabel(o) {
  if (o.type === 'concession') return 'Open ' + concessions[o.kind]
  if (o.type === 'specialize') return 'Charter ' + specialties[o.specialty]
  if (o.type === 'layover') return 'Shelter in port for one tide'
  if (o.type === 'divert') return 'Divert to ' + portName(o.to) + ' by ' + o.course
  return (
    (o.amount ? o.amount + ' ' + goods[o.good] : 'Ballast') +
    ' to ' +
    portName(o.to) +
    ' by ' +
    o.course
  )
}
export function defaultChoice(g) {
  const s = g.trade.ship,
    v = s.voyage
  const to = v?.to ?? (g.trade.chart === 'soundings' ? portRing[(portRing.indexOf(s.port)+2)%12] : (s.port + (g.trade.chart === 'straits' ? 2 : 3)) % 6)
  return {
    to,
    good: v?.good ?? exportGood(s.port, g.trade.chart),
    amount: v?.amount ?? 1,
    style: v?.course ?? visibleCourse(g.trade, to, 'passage'),
    weather: true,
    look: s.voyage ? 0 : 1,
  }
}
export function forecastSheet(g, c) {
  const tide = g.round + c.look,
    { rain, wind } = regionalFront(tide, g.trade.phase, g.trade.chart)
  const needles =
    '<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><path d="M20 1v5m0 28v5M1 20h5m28 0h5M10 29l6-13 14-6-7 14Z"/><path d="m16 16 7 8"/></svg>'
  const tabs = [0, 1, 2]
    .map(
      (i) =>
        '<button data-action="look-tide" data-look="' +
        i +
        '" aria-label="Show weather for season ' +
        (g.round + i) +
        '" aria-pressed="' +
        (i === c.look) +
        '">S' +
        String(g.round + i).padStart(2, '0') +
        '</button>',
    )
    .join('')
  return (
    '<div class="weather-date">' +
    needles +
    '<div><strong>Tide almanac</strong><div class="tide-tabs">' +
    tabs +
    '</div></div></div><div class="front-reading"><strong>Following wind</strong><span>' +
    wind.map(portName).join(' → ') +
    '</span><small>Two coastal legs in one tide.</small></div><div class="front-reading rain-reading"><strong>Rain at ' +
    portName(rain) +
    '</strong><span>' +
    goods[exportGood(rain, g.trade.chart)] +
    ' road closed</span><small>Warehouses release 2 ' +
    goods[warehouseGood(rain, g.trade.chart)] +
    '.</small></div>'
  )
}
const signed = (n) => (n >= 0 ? '+' : '') + n
const uses = [
  'Harbour kitchens buy saffron for provisions.',
  'Dye houses buy indigo for cloth.',
  'Shipyards buy cedar for hulls and spars.',
]
function marketBulletin(m, to, good, round) {
  const port = m.ports[to],
    f = port.flows?.[good],
    here = portName(to)
  let rainNote = ''
  if (m.weatherVersion === 2) {
    let tide = round
    while (regionalFront(tide, m.phase, m.chart).rain !== to) tide++
    rainNote =
      ' Rain in S' +
      String(tide).padStart(2, '0') +
      ' closes the ' +
      goods[exportGood(to, m.chart)] +
      ' road. Two ' +
      goods[warehouseGood(to, m.chart)] +
      ' lots reach the quay instead.'
  }
  const demand =
    good === demandGood(to, m.chart)
      ? 'Local buyers use one lot each season.'
      : good === exportGood(to, m.chart)
        ? 'Local producers add one lot each season.'
        : 'Local buyers use one lot every fourth season.'
  let line = 'Opening stock ' + port.stock[good] + ' lots.'
  if (f) {
    const flows = [
      [f.loaded, 'loaded'],
      [f.landed, 'delivered'],
      [f.produced, 'produced'],
      [f.consumed, 'consumed'],
      [f.overflow, 'over capacity'],
    ]
      .filter(([n]) => n)
      .map(([n, word]) => n + ' ' + word)
    line =
      'Last tide · ' +
      (flows.join(', ') || 'no stock movement') +
      '. Stock ' +
      f.before +
      ' → ' +
      port.stock[good] +
      '. Bid ' +
      port.previous[good] +
      ' → ' +
      offer(port.stock[good]) +
      ' coin.'
  }
  return (
    '<details class="market-bulletin"><summary>' +
    ['Saffron for kitchens', 'Indigo for dye houses', 'Cedar for shipyards'][good] +
    ' · Why ' +
    offer(port.stock[good]) +
    ' coin?</summary><p>' +
    uses[good] +
    ' ' +
    here +
    ' · ' +
    (m.weatherVersion === 2
      ? 'Usually, ' + demand.charAt(0).toLowerCase() + demand.slice(1)
      : demand) +
    rainNote +
    '</p><p>' +
    line +
    ' Scarcer lots fetch a higher bid.</p></details>'
  )
}
// Compare only the chosen cargo and load. The captain still chooses whether to queue the route.
function otherBuyer(g, c, button) {
  const m = g.trade,
    s = m.ship
  if (m.weatherVersion !== 2 || !(s.voyage?.amount ?? c.amount)) return ''
  let best
  for (let to = 0; to < m.ports.length; to++) {
    if (to === c.to || to === s.port || to === s.voyage?.origin) continue
    for (const style of ['coast', 'passage']) {
      const q = voyageQuote(m, { ...c, to, style }, g.round)
      if (
        q.eta <= g.limit &&
        q.net > 0 &&
        (!best || q.net > best.net || (q.net === best.net && q.eta < best.eta))
      )
        best = { ...q, to, style }
    }
  }
  return best
    ? button(
        'compare-buyer',
        'Compare ' +
          portName(best.to) +
          ' · ' +
          signed(best.net) +
          ' net in S' +
          String(best.eta).padStart(2, '0'),
        'buyer-link',
        false,
        'data-id="' + best.to + '" data-course="' + best.style + '"',
      )
    : ''
}
function sailingCard(g, button) {
  const m = g.trade, cargo = m.ship.voyage
  if (!cargo?.amount) return ''
  const { sail, wait, alternate } = sailingOptions(m, g.round, g.limit)
  const figures = (q) => q.eta > g.limit
    ? '<em>After council</em>'
    : '<b>' + signed(q.net) + '</b> coin <i>·</i> S' + String(q.eta).padStart(2, '0') +
      (q.renown ? '<small>+' + q.renown + ' renown</small>' : '')
  const line = (die, title, note, q) =>
    '<div class="sailing-line">' + stamp(die) + '<span><strong>' + title + '</strong><small>' + note +
    '</small></span><span class="pilot-figures">' + figures(q) + '</span></div>'
  const waitNote = sail.handling > wait.handling ? 'Avoids storm handling' :
    wait.eta === sail.eta ? 'Same arrival tide' : 'Hold this cargo in port'
  const slip = line('helm', 'Stay on course', portName(cargo.to) + ' · no order needed', sail) +
    line('mooring', 'Wait one tide', waitNote + ' · 1 order', wait)
  const signal = alternate ? button('compare-buyer',
    stamp('pennants') + '<span><strong>' + portName(alternate.to) + '</strong><small>Inspect diversion' +
    (cargo.floor ? ' · releases bid guarantee' : ' · 1 order') +
    '</small></span><span class="pilot-figures">' + figures(alternate) + ' ›</span>',
    'sailing-line signal-route', false, 'data-id="' + alternate.to + '" data-course="' + alternate.style + '"') : ''
  return '<section class="sailing-card" aria-label="Pilot’s sailing orders"><h4>' + stamp('helm') +
    'Pilot’s sailing orders</h4>' + slip + signal + '<p>Estimated net at delivery. Other fleets can move the bid.</p></section>'
}
function packetCall(g, c, button, remaining) {
  const m = g.trade, ship = m.ship
  if (ship.specialty !== 'packet' || ship.voyage || c.amount < 2 ||
      c.amount > m.ports[ship.port].stock[c.good]) return ''
  let best
  for (let to = 0; to < m.ports.length; to++) {
    if (to === ship.port) continue
    for (const style of ['coast','passage']) {
      const q = voyageQuote(m,{...c,to,style},g.round)
      if (!q.renown || q.eta > g.limit || q.paid > remaining) continue
      if (!best || q.eta < best.eta || (q.eta === best.eta && q.net > best.net)) best={...q,to,style}
    }
  }
  if (!best || (best.to === c.to && visibleCourse(m,best.to,best.style) === c.style)) return ''
  return button('compare-buyer',stamp('packet') + ' Inspect ' + portName(best.to) +
    ' · +3 renown · ' + signed(best.net) + ' net', 'buyer-link packet-call',false,
    'data-id="' + best.to + '" data-course="' + best.style + '"')
}

export function legs(g, c, style) {
  return voyageQuote(g.trade, { ...c, style }, g.round).legs
}

export function freightLedger(s) {
  if (!s) return ''
  const log = s.ledger ?? (s.receipt ? [s.receipt] : [])
  if (!log.length && !s.voyage) return ''
  const net = log.reduce((n, r) => n + r.gross - r.paid, 0)
  return (
    '<details class="freight-ledger"><summary>Freight ledger · ' +
    signed(net) +
    ' settled coin</summary>' +
    log
      .map(
        (r) =>
          '<p>S' +
          r.round +
          ' · ' +
          portName(r.port) +
          ' · ' +
          (r.amount ? r.amount + ' ' + goods[r.good] : 'Ballast') +
          ' <b>' +
          signed(r.gross - r.paid) +
          '</b></p>',
      )
      .join('') +
    (s.voyage
      ? '<p>Still aboard · ' + s.voyage.amount + ' lots · ' + s.voyage.paid + ' coin invested.</p>'
      : '') +
    '</details>'
  )
}
export function exchangePanel(g, c, remaining, draft, button) {
  const m = g.trade,
    s = m.ship,
    v = s.voyage,
    port = m.ports[s.port],
    dest = m.ports[c.to]
  const blocked =
    g.plan !== null || draft.length >= 2 || draft.some((o) => tradeTypes.includes(o.type))
  const change = !!v && (v.to !== c.to || v.course !== c.style)
  const receipt = s.receipt,
    receiptNet = receipt ? receipt.gross - receipt.paid : 0
  const selected = (a, b) => (a === b ? ' selected' : '')
  const rows = goods
    .map((name, i) => {
      const dir = offer(dest.stock[i]) - dest.previous[i]
      return (
        '<tr class="' +
        (i === c.good ? 'chosen' : '') +
        '"><th>' +
        icon(i) +
        name +
        '</th><td>' +
        port.stock[i] +
        '</td><td>' +
        ask(port.stock[i]) +
        '</td><td>' +
        offer(dest.stock[i]) +
        ' <small aria-label="' +
        (dir > 0 ? 'rising' : dir < 0 ? 'falling' : 'steady') +
        '">' +
        (dir > 0 ? '↗' : dir < 0 ? '↘' : '–') +
        '</small></td></tr>'
      )
    })
    .join('')
  const local = exportGood(s.port, m.chart), wanted = demandGood(c.to, m.chart)
  const readout = '<div class="exchange-mast cargo-heading">'+stamp('trade')+'<div><h3>'+portName(s.port)+'</h3><small>Exports '+icon(local)+goods[local]+' · '+portName(c.to)+' seeks '+icon(wanted)+goods[wanted]+'</small></div></div>'
  const toOptions = m.ports
    .map((_, i) =>
      i === s.port || (v?.amount && v.origin === i)
        ? ''
        : '<option value="' + i + '"' + selected(i, c.to) + '>' + portName(i) + '</option>',
    )
    .join('')
  const company = m.sightings.filter((other) => other.port === s.port).length
  const alongside = company
    ? '<p class="quote fleet-company">' +
      company +
      ' other merchant ' +
      (company === 1 ? 'ship' : 'ships') +
      ' alongside at ' +
      portName(s.port) +
      '.</p>'
    : ''
  const choosePort =
    '<label class="trade-field">Destination<select id="trade-to">' + toOptions + '</select></label>'
  const prices =
    '<table class="price-board"><caption>Coin per lot</caption><thead><tr><th>Goods</th><th>Stock</th><th>Buy here</th><th>Bid there</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>'
  const controls =
    '<div class="cargo-controls"><label class="trade-field">Cargo<select id="trade-good">' +
    goods
      .map(
        (name, i) => '<option value="' + i + '"' + selected(i, c.good) + '>' + name + '</option>',
      )
      .join('') +
    '</select></label><label class="trade-field">Load<select id="trade-amount">' +
    Array.from(
      { length: capacity(s) + 1 },
      (_, n) =>
        '<option value="' +
        n +
        '"' +
        selected(n, c.amount) +
        '>' +
        (n ? n + ' / ' + capacity(s) + ' lots' : 'Ballast') +
        '</option>',
    ).join('') +
    '</select></label></div>'
  const routes = ['passage', 'coast']
    .map((style) => {
      const routeQuote = voyageQuote(m, { ...c, style }, g.round),
        steps = routeQuote.legs,
        eta = routeQuote.eta
      const open = steps.some((l) => isOpen(l.from, l.to, m.chart))
      if (style === 'passage' && !open && !(v && v.course === 'passage' && c.to === v.to)) return ''
      const rough = steps.find((l) => l.rough)
      const meta = steps.some((l) => l.wind)
        ? 'Following wind · two coastal legs in one tide'
        : rough
          ? rough.delay
            ? 'Squall · 1 tide' + (c.amount ? ' / 2 coin' : '')
            : 'Pilot clears squall'
          : open
            ? 'Clear passage'
            : 'Sheltered waters'
      return button(
        'trade-route',
        stamp(style === 'passage' ? 'course' : 'trade') + '<b>' +
          (style === 'passage' ? 'Open passage' : 'Coastal relay') +
          '</b><span>' +
          meta +
          '</span><strong>' +
          signed(routeQuote.net) +
          ' net · S' +
          String(eta).padStart(2, '0') +
          (eta > g.limit ? ' · after council' : '') +
          '</strong>',
        'trade-route ' + (c.style === style ? 'picked' : ''),
        false,
        'data-style="' + style + '" aria-pressed="' + (c.style === style) + '"',
      )
    })
    .join('')
  const action = change ? 'divert' : v ? 'layover' : 'freight'
  const q = voyageQuote(m, c, g.round),
    price = q.paid

  const queued = draft.find((o) => tradeTypes.includes(o.type))
  const dispatch = queued
    ? '<p class="cargo-notice">' +
      (g.plan ? 'Sealed' : 'In order book') +
      ' · ' +
      freightLabel(queued) +
      (g.plan
        ? ''
        : button('remove', 'Undo', 'soft', false, 'data-id="' + draft.indexOf(queued) + '"')) +
      '</p>'
    : button(
        'trade-order',
        change
          ? 'Queue new course'
          : v
            ? 'Wait one tide'
            : c.amount
              ? 'Book cargo · ' + price + ' coin'
              : 'Depart in ballast',
        v && !change ? 'soft' : 'primary',
        blocked ||
          (!v && (price > remaining || c.amount > port.stock[c.good] || g.round >= g.limit)),
        'data-type="' + action + '"',
      )
  const margin =
    '<details class="margin-slip quote-fold"><summary>' + stamp('coin') + '<span>Estimated net</span><b>' +
    signed(q.net) +
    ' coin</b></summary><p>' +
    q.gross +
    ' estimated proceeds − ' +
    price +
    ' cargo cost' +
    (q.handling ? ' · includes 2 coin storm handling' : '') +
    (m.weatherVersion === 2
      ? '. Expected arrival bid ' +
        q.bid +
        ' per lot after local supply and use. Other fleets can change it.'
      : '. Bids clear when fleets arrive.') +
    '</p></details>'
  const quote =
    (v
      ? '<p class="cargo-notice">Aboard · ' +
        v.amount +
        ' ' +
        goods[v.good] +
        ' · paid ' +
        v.paid +
        ' coin' +
        (v.floor ? ' · guaranteed bid ' + v.floor : '') +
        '</p>'
      : '') + margin

  const fresh = receipt && receipt.round === g.round - 1
  const log = receipt
    ? '<article class="waybill"><div class="bill-stamp" aria-hidden="true">' +
      icon(receipt.good) +
      '</div><div><small>Settled · Season ' +
      receipt.round +
      ' · ' +
      portName(receipt.port) +
      '</small><strong>' +
      (receipt.amount
        ? 'Delivered ' + receipt.amount + ' ' + goods[receipt.good]
        : 'Arrived in ballast') +
      '</strong><span>Paid ' +
      receipt.paid +
      ' · received ' +
      receipt.gross +
      (receipt.handling ? ' · handling ' + receipt.handling : '') +
      (receipt.premium ? ' · quay premium ' + receipt.premium : '') +
      '</span>' +
      (receipt.renown ? '<span class="packet-earned">' + stamp('packet') + ' Customs seal · +' + receipt.renown + ' council renown</span>' : '') +
        (receipt.windCalls?.length
        ? '<span>Following wind via ' + receipt.windCalls.map(portName).join(', ') + '</span>'
        : '') +
      (receipt.booked
        ? '<span class="receipt-compare">Booked ' +
          signed(receipt.booked.net) +
          ' net · ' +
          (receipt.booked.bid === receipt.bid
            ? 'bid held at ' + receipt.bid
            : 'bid ' + receipt.booked.bid + ' → ' + receipt.bid) +
          ' per lot' +
          (receipt.booked.to !== receipt.port ? ' · diverted' : '') +
          (receipt.booked.handling !== receipt.handling
            ? ' · handling ' + receipt.booked.handling + ' → ' + receipt.handling
            : '') +
          (receipt.booked.premium !== receipt.premium ? ' · quay premium changed' : '') +
          (receipt.booked.requested !== receipt.amount
            ? ' · filled ' + receipt.amount + '/' + receipt.booked.requested
            : '') +
          '</span>'
        : '') +
      '</div><b>' +
      (receiptNet >= 0 ? '+' : '') +
      receiptNet +
      '<small>net coin</small></b></article>'
    : ''
  const portBook = s.specialty === 'packet'
    ? '<details class="packet-book"><summary>' + stamp('packet') + ' Customs book · ' +
      (s.packetCalls?.length ?? 0) + ' / ' + m.ports.length + ' seals</summary><p>Carry two sought lots between ports at least three coastal links apart. A clearing bid of 4 or more earns 3 renown at each new port. Competing cargo can lower the bid.</p><ul>' +
      m.ports.map((_,id) => '<li>' + (s.packetCalls?.includes(id) ? stamp('seal') : stamp('packet')) +
        '<span>' + portName(id) + '</span><small>' + (s.packetCalls?.includes(id) ? 'Sealed' : goods[demandGood(id,m.chart)]) + '</small></li>').join('') + '</ul></details>'
    : ''
  const sealQuote = s.specialty === 'packet'
    ? '<p class="packet-quote">' + stamp('packet') + (s.packetCalls?.includes(c.to) ? 'Customs seal already collected here.' :
       q.renown ? 'Eligible for a customs seal · +3 renown at the forecast bid.' :
       coastalSeparation(v?.origin ?? s.port, c.to) < 3 ? 'Local call · customs seals require ports at least 3 coastal links apart.' :
       'Import 2 ' + goods[demandGood(c.to,m.chart)] + ' at a clearing bid of 4 or more for this seal.') + '</p>'
    : ''
  const training = s.specialty
    ? '<p class="small">Vessel charter · ' + specialties[s.specialty] + '</p>'
    : '<details class="shipyard"><summary>Shipyard · specialties</summary><p>Spend 3 coin and this tide’s ship order. You can commission only one. The ship keeps its course. New bookings and diversions must wait until next season.</p>' +
      Object.entries(specialties)
        .filter(([k]) => k !== 'packet' || m.packetService)
        .map(([k, name]) =>
          button(
            'trade-specialty',
            stamp(specDice[k]) + '<b>' + name + '</b><span>' + specText[k] + '</span>',
            'specialty vessel-specialty',
            blocked || remaining < 3,
            'data-spec="' + k + '"',
          ),
        )
        .join('') +
      '</details>'
  const quay = s.quay
    ? '<p class="small">' +
      concessions[s.quay.kind] +
      ' · ' +
      portName(s.quay.port) +
      ' · ' +
      (m.licensed ? 'supplied' : 'idle without supply') +
      '</p>'
    : '<details class="shipyard"><summary>Quayside concessions</summary><p>One home for your business. Dock at a supplied harbour or roadstead. Spend 3 coin and one order.</p>' +
      Object.entries(concessions)
        .map(([kind, name]) =>
          button(
            'trade-quay',
            '<b>' +
              name +
              '</b><span>' +
              (kind === 'cooperage'
                ? 'Save 1 coin on each shipment loaded here.'
                : 'Earn 1 more coin for deliveries of two or more lots here.') +
              '</span>',
            'specialty',
            blocked || !!v || remaining < 3 || !m.canBuild,
            'data-kind="' + kind + '"',
          ),
        )
        .join('') +
      '</details>'
  return (
    readout +
    (fresh ? log : '') +
    choosePort +
    prices +
    marketBulletin(m, c.to, c.good, g.round) +
    alongside +
    (v ? '' : controls) +
    '<div class="route-pair">' +
    routes +
    '</div>' +
    quote + sealQuote + packetCall(g,c,button,remaining) +
    (v?.amount ? sailingCard(g, button) : otherBuyer(g, c, button)) +
    button('show-course', 'Locate destination on atlas', 'market-jump soft') +
    dispatch +
    (queued && draft.length === 1 && g.plan === null
      ? button('house-order', 'Plan land order', 'soft topgap')
      : '') +
    (g.plan
      ? '<p class="small">Orders sealed.</p>'
      : button(
          'seal',
          draft.length
            ? 'Seal orders (' + draft.length + '/2)'
            : v
              ? 'Seal &amp; sail'
              : 'Pass season',
          v && !change ? 'primary topgap' : 'soft topgap',
        )) +
    (fresh ? '' : log) +
    (s.pulse ? button('trade-replay', 'Replay last ship report', 'soft topgap') : '') +
    freightLedger(s) +
    training + portBook +
    quay
  )
}
const quickAnchors = isles.map((isle, i) => [isle[1], isle[2] + (i < 3 ? 52 : 35)])
export const soundAnchors = portTiles.map(id=>[greatSites[id].xy[0],greatSites[id].xy[1]+14])
function bend(a, b, anchors) {
  const [x, y] = anchors[a],
    [u, v] = anchors[b],
    k = a < b ? 1 : -1
  return anchors === quickAnchors && isOpen(a, b, 'straits')
    ? [500, 345]
    : [(x + u) / 2 + (v - y) * 0.13 * k, (y + v) / 2 - (u - x) * 0.13 * k]
}
function segment(a, b, anchors) {
  if (anchors === soundAnchors) return pilotPath([a,b])
  return 'M' + anchors[a] + 'Q' + bend(a, b, anchors) + ' ' + anchors[b]
}
function berth(port, anchors) {
  const [x,y] = anchors[port]
  return anchors === soundAnchors ? berths[port] : [x - 48, y - 26]
}
function sailingTrack({ from, via, to }, anchors) {
  const stops = via === undefined ? [from, to] : [from, via, to]
  if (anchors === soundAnchors) return pilotPath(stops)
  const midpoint = (a, b) => a.map((v, i) => (v + b[i]) / 2)
  let d = 'M' + berth(from, anchors)
  for (let i = 1; i < stops.length; i++) {
    const a = anchors[stops[i - 1]],
      b = anchors[stops[i]],
      control = bend(stops[i - 1], stops[i], anchors)
    const enter = midpoint(a, control),
      leave = midpoint(control, b)
    d +=
      'Q' +
      enter +
      ' ' +
      midpoint(enter, leave) +
      'Q' +
      leave +
      ' ' +
      (i === stops.length - 1 ? berth(stops[i], anchors) : b)
  }
  return d
}
function regionalInk(round, phase, anchors, chart, ownPort) {
  const { rain, wind } = regionalFront(round, phase, chart)
  const [x, y] = anchors[rain]
  const [shipX,shipY] = berth(ownPort,anchors)
  const coversShip = anchors === soundAnchors && Math.abs(shipX-x)<72 && Math.abs(shipY-(y-41))<42
  const cloudX = coversShip ? x + (shipX <= x ? 70 : -70) : x
  const leader = coversShip ? '<path class="rain-leader" d="M'+x+' '+(y-16)+' L'+cloudX+' '+(y-41)+'"/>' : ''
  let ink =
    '<g class="regional-ink" aria-hidden="true">' + leader + '<g class="rainbank" transform="translate(' +
    cloudX +
    ' ' +
    (y - 41) +
    ')"><path class="rain-cloud" d="M-46 2q-2-12 12-12 4-15 19-10 12-10 23 1 15-3 20 8 15-2 17 10Z"/><path class="rain-hatch" d="m-32 4-5 9m17-10-6 11m18-9-6 10m18-11-6 10m17-10-5 9m17-9-4 7"/><text y="-3">RAIN</text></g>'
  for (let i = 0; i < 2; i++) {
    const [[sx,sy],[tx,ty]] = anchors === soundAnchors
      ? buoySegment(wind[i], wind[i+1])
      : [anchors[wind[i]], anchors[wind[i+1]]]
    const dx = tx - sx,
      dy = ty - sy,
      length = Math.hypot(dx, dy),
      angle = (Math.atan2(dy, dx) * 180) / Math.PI
    const midX = (sx + tx) / 2,
      midY = (sy + ty) / 2
    // Keep the wind engraving near the island rim and away from open-sea route labels.
    const vx = midX - 495,
      vy = midY - 350,
      k = anchors === soundAnchors ? 0 : 26 / Math.hypot(vx, vy)
    ink +=
      '<g class="wind-stroke" transform="translate(' +
      (midX + vx * k) +
      ' ' +
      (midY + vy * k) +
      ') rotate(' +
      angle +
      ')"><path d="M-' +
      Math.min(length * 0.22, 58) +
      ' 4Q-26 -6 16 0l12 1m-10-7 10 7-11 5M-36 12q22-7 42-5"/><path class="wind-drift" d="M-48 4q27-8 64-4"/></g>'
  }
  return ink + '</g>'
}
export function legWeather(leg, chart) {
  if (leg.delay) return 'Squall · shelter one tide'
  if (leg.rough) return 'Cleared squall'
  if (leg.wind) return 'Following wind · two calls this tide'
  return isOpen(leg.from,leg.to,chart) ? 'Clear passage' : 'Sheltered coast'
}
function crossingMark(leg, index) {
  const [a,b] = buoySegment(leg.from,leg.to)
  const angle = Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI
  return '<g class="bearing-mark" aria-hidden="true" transform="translate('+
    ((a[0]+b[0])/2)+' '+((a[1]+b[1])/2)+')"><g transform="rotate('+angle+
    ')"><path d="M-17-6 8-6 17 0 8 6-17 6-12 0Z"/></g><circle r="7"/><text y="3">'+(index+1)+'</text></g>'
}
function cargoOnDeck(cargo) {
  if (!cargo?.amount) return ''
  const bundles = Array.from({length:cargo.amount},(_,i)=>'<g transform="translate(' + (i*6-7) +
    ' 0)"><path d="m0-3 3-2 4 2v5l-4 1-3-2z" fill="' + inks[cargo.good] +
    '"/><path d="m1-3 3 2 2-1m-2 1v4" fill="none"/></g>').join('')
  return '<g class="deck-cargo">'+bundles+'</g>'
}
export function exchangeOverlay(g, c, { reducedMotion, showEvent, freshForecast }) {
  const still = reducedMotion || !showEvent
  const m = g.trade,
    s = m.ship,
    steps = legs(g, c, c.style),
    inspected = steps[c.leg ?? -1],
    round = inspected?.round ?? (g.round + (m.weatherVersion === 2 ? c.look : s.voyage ? 0 : 1))
  const large = m.chart === 'soundings', anchors = large ? soundAnchors : quickAnchors
  const bearing = s.lastLeg && anchors[s.lastLeg.to][0] < anchors[s.lastLeg.from][0] ? -1 : 1
  let art =
      '<g id="merchant-layer" style="--ensign:' +
      houses[g.you][1] +
      '" class="' +
      (freshForecast ? 'fresh-front ' : '') + (inspected ? 'reading-crossing' : '') +
      '">',
    fronts = ''
  const ring = large ? portRing : [0,1,2,3,4,5]
  for (const [k,i] of ring.entries()) art += '<path class="pilot-lane" d="' + segment(i,ring[(k+1)%ring.length],anchors) + '"/>'
  const cuts = large ? freightCuts : seaPassages(m.chart).map(([a,b])=>[sites[a].isle,sites[b].isle])
  for (const [i,j] of cuts) {
    const storm = squall(i, j, round, m.phase, m.chart)
    art +=
      '<path class="pilot-lane offshore ' +
      (storm && c.weather ? 'front' : '') +
      '" d="' +
      segment(i, j, anchors) +
      '"/>'
    if (storm && c.weather) {
      const [[x,y],[u,v]] = large ? buoySegment(i,j) : [anchors[i],anchors[j]]
      fronts +=
        '<g class="front-seal" transform="translate(' +
        (0.66 * x + 0.34 * u + 0.058 * (v - y)) +
        ' ' +
        (0.66 * y + 0.34 * v - 0.058 * (u - x)) +
        ')' + (large ? ' scale(.72)' : '') + '"><g class="squall-lines"><path d="M-65 9q18-37 53-30t55-5m-118 43q26-47 68-35t61-4m-35 42q27 3 46-17"/></g><rect x="-37" y="-10" width="74" height="20" rx="9"/><text y="4">≈ SQUALL</text></g>'
    }
  }
  for (const leg of steps) art += '<path class="course-ink" d="' + segment(leg.from, leg.to, anchors) + '"/>'
  if (showEvent && reducedMotion && s.lastLeg) {
    art +=
      '<path class="sailed-track" d="' +
      sailingTrack(s.lastLeg, anchors) +
      '"><title>Sailed from ' +
      portName(s.lastLeg.from) +
      ' to ' +
      portName(s.lastLeg.to) +
      '</title></path>'
  }
  if (m.weatherVersion === 2 && c.weather) fronts += regionalInk(round, m.phase, anchors,m.chart,s.port)
  art += fronts
  if (inspected) {
    const d = segment(inspected.from,inspected.to,anchors)
    art += '<g class="traced-crossing" data-from="'+inspected.from+'" data-to="'+inspected.to+
      '"><path class="channel-shadow" d="'+d+'"/><path class="channel-thread" d="'+d+'"/>' +
      crossingMark(inspected,c.leg)+'</g>'
  }
  anchors.forEach(([x, y], i) => {
    const chosen = i === c.to,
      origin = i === s.port,
      product = exportGood(i, m.chart)
    const stamped = s.specialty === 'packet' && !!s.packetCalls?.includes(i)
    const earning = stamped && s.receipt?.round === g.round - 1 && s.receipt.port === i && s.receipt.renown
    const seal = stamped ? '<g class="customs-wax' + (earning && showEvent && !reducedMotion ? ' newly-sealed' : '') +
      '" transform="translate(48,-14)" aria-hidden="true"><g><path d="m-8 6-3 14 6-3 3 5 2-15m2 1 2 13 4-5 5 1-6-13"/>' +
      '<path d="m0-12 4 2 5 1 1 5 2 4-2 5-2 4-5 1-4 2-4-3-4-2-1-5-1-4 3-4 3-4z"/>' +
      '<circle r="8"/><path class="wax-cut" d="m-5 1 3 3 7-8"/></g></g>' : ''
    art +=
      '<g class="quay ' +
      (chosen ? 'arrival' : '') +
      '" data-action="trade-port" data-id="' +
      i +
      '" role="button" tabindex="0" aria-label="Inspect ' +
      portName(i) + (stamped ? ', customs seal collected' : '') +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ')' + (large ? ' scale(.64)' : '') + '"><path class="quay-hit" d="M-64-57h128V71H-64Z"/><rect x="-57" y="-15" width="114" height="44" rx="5"/><circle cx="-45" cy="1" r="4" fill="' +
      inks[product] +
      '"/><text x="5" y="5">' +
      portName(i) +
      '</text><text class="quay-bid" x="0" y="21">' +
      goods[c.good] +
      ' · ' +
      offer(m.ports[i].stock[c.good]) +
      ' coin ' +
      (offer(m.ports[i].stock[c.good]) > m.ports[i].previous[c.good]
        ? '↑'
        : offer(m.ports[i].stock[c.good]) < m.ports[i].previous[c.good]
          ? '↓'
          : '') +
      '</text>' + seal + '</g>'
    if (origin)
      art +=
        '<g role="img" aria-label="Your ship at ' + portName(s.port) +
        (s.voyage?.amount ? ', carrying ' + s.voyage.amount + ' ' + goods[s.voyage.good] : '') + '" class="merchant-vessel ' +
        (!still && s.lastLeg
          ? 'sailing-in'
          : !still && s.pulse?.type === 'departure'
            ? 'casting-off'
            : '') +
        '" transform="translate(' +
        berth(i, anchors).join(' ') +
        ')"><path class="berth-wash" d="M-23 10q19 8 46-1m-41 5q15 4 30 0"/><use href="#ship" transform="scale(' +
        bearing +
        ' 1)"/>' + cargoOnDeck(s.voyage) + '</g>'
  })
  if (s.pulse) {
    const [x, y] = anchors[s.port],
      word = {
        arrival: 'DELIVERED',
        departure: 'OUTFITTED',
        shelter: 'SHELTERED',
        hold: 'HOLDING',
        diversion: 'DIVERTED',
        progress: 'UNDER WAY',
      }[s.pulse.type]
    art +=
      '<g class="ship-status ' +
      (!still ? (s.lastLeg ? 'ink-fresh after-sailing' : 'ink-fresh') : '') +
      '" transform="translate(' +
      x +
      ' ' +
      (y + 39) +
      ')"><rect x="-40" y="-8" width="80" height="16" rx="5"/><text y="3">' +
      word +
      '</text></g>'
  }
  if (s.lastLeg && !still) {
    art +=
      '<g class="freighter-underway" aria-hidden="true"><g transform="scale(' +
      bearing +
      ' 1)"><path class="stern-wake" d="M-12 10q-9 1-18 5t-14 3m30-7q-7 4-16 5"/><use href="#ship"/>' + cargoOnDeck(s.voyage ?? (s.receipt?.round === s.lastLeg.round ? s.receipt : null)) + '</g><animateMotion dur="1.1s" path="' +
      sailingTrack(s.lastLeg, anchors) +
      '" fill="freeze"/></g>'
  }
  for (const peer of m.sightings) {
    const [x, y] = anchors[peer.port]
    art +=
      '<circle class="fleet-sighting" cx="' +
      (x + 42 - peer.house * 5) +
      '" cy="' +
      (y - 18) +
      '" r="4" fill="' +
      houses[peer.house][1] +
      '" stroke="#ede1b5"/>'
  }
  return art + '</g>'
}
