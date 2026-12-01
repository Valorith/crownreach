import { isles, sites, houses } from './map.js'
import {
  goods,
  specialties,
  concessions,
  freightCost,
  portName,
  exportsByPort,
  demandGood,
  capacity,
  ask,
  offer,
  course,
  schedule,
  squall,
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
const specText = {
  pilotage: 'Avoid the squall delay and its two-coin handling charge.',
  hold: 'Carry three lots on each voyage instead of two.',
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
  return {
    to: v?.to ?? (s.port + 3) % 6,
    good: v?.good ?? exportsByPort[s.port],
    amount: v?.amount ?? 1,
    style: v?.course ?? 'passage',
    weather: true,
  }
}
function legs(g, c, style) {
  const s = g.trade.ship,
    v = s.voyage
  const unchanged = v && c.to === v.to && style === v.course
  const path = unchanged ? v.legs : course(s.port, c.to, style)
  return schedule(
    s.port,
    path,
    g.round + (v ? 0 : 1),
    g.trade.phase,
    s.specialty,
    v?.cleared === path[0],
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
  const readout =
    '<div class="exchange-mast"><span>Mercator’s Exchange</span><h3>Market &amp; Routes</h3><p>' +
    portName(s.port) +
    ' <b>→</b> ' +
    portName(c.to) +
    '</p><small>Local export · ' +
    goods[exportsByPort[s.port]] +
    '　 Destination seeks · ' +
    goods[demandGood(c.to)] +
    '</small></div>'
  const toOptions = isles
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
    '<table class="price-board"><caption>Quayside prices · coin per lot</caption><thead><tr><th>Goods</th><th>Stock</th><th>Buy here</th><th>Bid there</th></tr></thead><tbody>' +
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
      const steps = legs(g, c, style),
        eta = steps.at(-1)?.arrive
      const open = steps.some((l) => Math.abs(l.from - l.to) === 3)
      if (style === 'passage' && !open && !(v && v.course === 'passage' && c.to === v.to)) return ''
      const rough = steps.find((l) => l.rough)
      const meta = rough
        ? rough.delay
          ? 'Squall · 1 tide' + (c.amount ? ' / 2 coin' : '')
          : 'Pilot clears squall'
        : open
          ? 'Clear passage'
          : 'Sheltered waters'
      return button(
        'trade-route',
        '<b>' +
          (style === 'passage' ? 'Open passage' : 'Coastal relay') +
          '</b><span>' +
          meta +
          '</span><strong>S' +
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
  const price = freightCost(m, { type: 'freight', amount: c.amount, good: c.good }),
    handling = c.amount && (v?.handling || legs(g, c, c.style).some((l) => l.delay)) ? 2 : 0,
    premium = Number(
      c.amount >= 2 && m.licensed && s.quay?.kind === 'auction' && s.quay.port === c.to,
    ),
    estimated =
      Math.max(0, c.amount * offer(dest.stock[c.good] + Math.floor(c.amount / 2)) - handling) +
      premium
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
        'primary',
        blocked ||
          (!v && (price > remaining || c.amount > port.stock[c.good] || g.round >= g.limit)),
        'data-type="' + action + '"',
      )
  const quote = v
    ? '<p class="cargo-notice">Aboard · ' +
      v.amount +
      ' ' +
      goods[v.good] +
      ' · paid ' +
      v.paid +
      ' coin' +
      (v.floor ? ' · guaranteed bid ' + v.floor : '') +
      '</p>'
    : '<p class="quote">At today’s stock · pay ' +
      price +
      ' / estimated sale ' +
      estimated +
      '. Bids settle on arrival.</p>'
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
      '</span></div><b>' +
      (receiptNet >= 0 ? '+' : '') +
      receiptNet +
      '<small>net coin</small></b></article>'
    : ''
  const training = s.specialty
    ? '<p class="small">Vessel charter · ' + specialties[s.specialty] + '</p>'
    : '<details class="shipyard"><summary>Shipyard · choose a specialty</summary><p>One permanent commission per ship. Costs 3 coin and one order.</p>' +
      Object.entries(specialties)
        .map(([k, name]) =>
          button(
            'trade-specialty',
            '<b>' + name + '</b><span>' + specText[k] + '</span>',
            'specialty',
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
    : '<details class="shipyard"><summary>Quayside · establish a concession</summary><p>One home for your business. Dock at a supplied harbour or roadstead. Spend 3 coin and one order.</p>' +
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
    alongside +
    (v ? '' : controls) +
    '<div class="route-pair">' +
    routes +
    '</div>' +
    quote +
    dispatch +
    (g.plan
      ? '<p class="small">Orders sealed.</p>'
      : button(
          'seal',
          draft.length
            ? 'Seal orders (' + draft.length + '/2)'
            : v
              ? 'Sail planned course'
              : 'Pass season',
          'soft topgap',
        )) +
    (fresh ? '' : log) +
    training +
    quay
  )
}
const anchors = isles.map((isle, i) => [isle[1], isle[2] + (i < 3 ? 52 : 35)])
function segment(a, b) {
  const [x, y] = anchors[a],
    [u, v] = anchors[b],
    k = a < b ? 1 : -1
  return (
    'M' +
    x +
    ' ' +
    y +
    'Q' +
    ((x + u) / 2 + (v - y) * 0.13 * k) +
    ' ' +
    ((y + v) / 2 - (u - x) * 0.13 * k) +
    ' ' +
    u +
    ' ' +
    v
  )
}
export function exchangeOverlay(g, c, still) {
  const m = g.trade,
    s = m.ship,
    steps = legs(g, c, c.style),
    round = g.round + (s.voyage ? 0 : 1)
  let art = '<g id="merchant-layer">',
    fronts = ''
  for (let i = 0; i < 6; i++) {
    art += '<path class="pilot-lane" d="' + segment(i, (i + 1) % 6) + '"/>'
    if (i < 3) {
      const storm = squall(i, i + 3, round, m.phase)
      art +=
        '<path class="pilot-lane offshore ' +
        (storm && c.weather ? 'front' : '') +
        '" d="' +
        segment(i, i + 3) +
        '"/>'
      if (storm && c.weather) {
        const [x, y] = anchors[i],
          [u, v] = anchors[i + 3]
        fronts +=
          '<g class="front-seal" transform="translate(' +
          (0.66 * x + 0.34 * u + 0.058 * (v - y)) +
          ' ' +
          (0.66 * y + 0.34 * v - 0.058 * (u - x)) +
          ')"><g class="squall-lines"><path d="M-65 9q18-37 53-30t55-5m-118 43q26-47 68-35t61-4m-35 42q27 3 46-17"/></g><rect x="-37" y="-10" width="74" height="20" rx="9"/><text y="4">≈ SQUALL</text></g>'
      }
    }
  }
  for (const leg of steps) art += '<path class="course-ink" d="' + segment(leg.from, leg.to) + '"/>'
  art += fronts
  anchors.forEach(([x, y], i) => {
    const chosen = i === c.to,
      origin = i === s.port,
      product = exportsByPort[i]
    art +=
      '<g class="quay ' +
      (chosen ? 'arrival' : '') +
      '" data-action="trade-port" data-id="' +
      i +
      '" role="button" tabindex="0" aria-label="Inspect ' +
      portName(i) +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ')"><rect x="-57" y="-15" width="114" height="44" rx="5"/><circle cx="-45" cy="1" r="4" fill="' +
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
      '</text></g>'
    if (origin)
      art +=
        '<g class="merchant-vessel" transform="translate(' +
        (x - 48) +
        ' ' +
        (y - 26) +
        ')"><ellipse rx="21" ry="7" cy="10" fill="#305652" stroke="#d6bc76"/><use href="#ship" transform="scale(.92)"/></g>'
  })
  if (s.lastLeg && !still) {
    const d = segment(s.lastLeg.from, s.lastLeg.to)
    art +=
      '<g class="freighter-underway"><use href="#ship" transform="translate(-48 -26) scale(.92)"/><animateMotion dur="1.4s" path="' +
      d +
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
