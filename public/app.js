import { greatLibrary } from './soundings-atlas.js'
import { regions, portTiles, expeditionReady, seaLink } from './great-chart.js'
import { channelFrame } from './soundings-pilot.js'
import { stamp } from './icons.js'
import { atlas, atlasLibrary, route } from './atlas.js'
import {
  charts,
  computerStyles,
  seaPassages,
  boardSites,
  connections,
  isPassage,
  reliefProvinces,
  charterApproaches,
  houses,
  kinds,
  isles,
} from './map.js'
import { tradeTypes, freightCost, goods, portName, visibleCourse } from './trade.js'
import {
  soundAnchors,
  legs,
  legWeather,
  exchangePanel,
  forecastSheet,
  exchangeOverlay,
  defaultChoice,
  freightLabel,
  freightLedger,
} from './exchange.js'
const interceptChoices = new Map()
let selectedChart = 'soundings'
let sites = boardSites({chart:selectedChart})
let quickPractice = 'lantern'
let soloCount = 2
const soloStyles = ['trade','expansion','discovery','expansion','trade']
let lobbyStyle = 'expansion'
let soloExpanded = false
let merchantChoice = null,
  merchantKey = '',
  animatedLeg = '',
  animatedForecast = '',
  marketClose = false,
  marketPort = null
function merchant(g) {
  const key = state.code + '-' + g.you + '-' + g.round
  if (key !== merchantKey) {
    merchantKey = key
    merchantChoice = defaultChoice(g)
  }
  return merchantChoice
}
function setPort(id) {
  const g = state.game,
    s = g.trade.ship,
    c = merchant(g)
  if (id === s.port || (s.voyage?.amount && id === s.voyage.origin)) return
  c.leg = null
  c.to = id
  if (marketClose) marketPort = id
  c.style = id === s.voyage?.to ? s.voyage.course : visibleCourse(g.trade, id, c.style)
  board()
  panel()
}
const $ = (s) => document.querySelector(s)
$('#board').insertAdjacentHTML('beforebegin', atlasLibrary)
$('#almanac').insertAdjacentHTML('beforebegin', `<nav id="course-reader" aria-label="Sailing route" hidden>
          <button data-action="trace-course" aria-expanded="false" aria-controls="leg-tools">Trace course</button>
          <div id="leg-tools" hidden>
            <button data-action="previous-leg" aria-label="Previous sailing leg">‹</button>
            <span id="leg-reading" aria-live="polite"></span>
            <button data-action="next-leg" aria-label="Next sailing leg">›</button>
          </div>
        </nav>`)
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const fees = { march: 0, muster: 2, market: 3, research: 4, expedition: 7 }
const disciplines = {
  banking: 'Earn two extra coin each season.',
  shipwrights: 'Muster four companies instead of three.',
  cartography: 'Gain one attack strength when sailing from supply.',
}
const title = (s) => s[0].toUpperCase() + s.slice(1)
const swatch = (i) => '<i class="swatch" style="--h:' + houses[i][1] + '"></i>'
const button = (action, label, cls = 'soft', disabled = false, extra = '') =>
  '<button class="' +
  cls +
  '" data-action="' +
  action +
  '" ' +
  (disabled ? 'disabled ' : '') +
  extra +
  '>' +
  label +
  '</button>'
const primary = (a, t, d = false) => button(a, t, 'primary', d)
function order(action, label, cost, disabled = false) {
  const price = cost ? stamp('coin') + cost : 'Free'
  return button(
    action,
    stamp(action) + '<b>' + label + '</b><small>' + price + '</small>',
    'order die-order',
    disabled,
    'aria-label="' + label + ', ' + cost + ' coin"',
  )
}
function tally(key, value, label, detail) {
  const id = 'help-' + key
  return '<button class="tally" type="button" popovertarget="' + id +
    '" aria-label="' + label + ' ' + value + '" title="' + label + '">' +
    stamp(key) + '<b>' + value + '</b></button><div class="tally-help" id="' +
    id + '" popover><strong>' + label + '</strong> ' + detail + '</div>'
}
const divider = '<div class="divider"></div>'
const art =
  '<svg class="emblem" viewBox="0 0 100 76" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="M9 57q20-4 33 0t37 0m-66 5q11-4 22 0m8 4q13-5 31-1M17 50q30 6 67-1L71 59H31z" fill="#b4ac86"/><path d="M47 51V8m0 1 19 3-7 4-12-2m11 35V21M44 17Q39 37 21 46l22-1Zm7 0q9 11 17 26l-18 2Zm10 8q8 8 17 18l-14 1Z" fill="#ded4b2"/><path d="m42 22-4 16m15-12 5 13m-31 13 41 2m9 10 7-1m-73-28 9-2m58-10h7m-56-8 4-1"/></svg>'
function read(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Storage may be disabled in private profiles. */
  }
}
let profile = null
let ticket = read('cr.seat'),
  state = null,
  selected = null,
  dest = null,
  mode = '',
  draft = [],
  tab = 'orders',
  zoom = false,
  busy = false,
  polling = false
let name = read('cr.name', 'Captain'),
  joinCode = '',
  tipTimer,
  flashTimer
const draftKey = () => (state ? 'cr.draft.' + state.code + '.' + state.you : '')
function saveDraft() {
  if (state?.game) write(draftKey(), { round: state.game.round, orders: draft })
}
function tell(message) {
  const t = $('#toast')
  t.textContent = message
  t.hidden = false
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => (t.hidden = true), 3500)
}
function status(online) {
  const notice = $('#offline-note')
  online = online && navigator.onLine
  notice.hidden = online
  if (!online) {
    const message =
      state?.game?.plan != null
        ? 'Connection lost. Your sealed orders are at the table.'
        : 'Connection lost. Reconnecting to the chart table.'
    if (notice.textContent !== message) notice.textContent = message
  }
  $('#connection').classList.toggle('off', !online)
  $('#connection').innerHTML =
    '<b></b>' +
    (online
      ? state
        ? 'Table ' + state.code
        : profile?.mode === 'google'
          ? 'Google accounts'
          : profile?.mode === 'sites'
            ? 'Crownreach online'
            : 'Local playtest'
      : 'Reconnecting…')
}
async function api(action, data = {}, auth = ticket) {
  const get = action === 'state',
    url =
      '/api/' +
      action +
      (get
        ? '?code=' +
          encodeURIComponent(auth.code) +
          (state?.code === auth.code ? '&rev=' + state.rev : '')
        : '')
  const res = await fetch(url, {
    method: get ? 'GET' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Crownreach-Atlas': '5',
      ...(auth?.key ? { Authorization: 'Bearer ' + auth.key } : {}),
    },
    body: get ? undefined : JSON.stringify({ ...data, code: data.code ?? auth?.code }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 204) return null
  const result = await res.json()
  if (!res.ok) {
    const error = Error(result.error)
    error.status = res.status
    throw error
  }
  return result
}
function newState(next) {
  if (state && state.code === next.code && next.rev <= state.rev) return
  const prior = state,
    changed =
      prior?.game &&
      (next.game.round !== prior.game.round || (!prior.game.finished && next.game.finished))
  const onlyReadiness =
    prior?.code === next.code &&
    prior.game &&
    next.game &&
    !changed &&
    JSON.stringify(prior.game.plan) === JSON.stringify(next.game.plan)
  if (prior?.code !== next.code || changed || prior?.you !== next.you) interceptChoices.clear()
  state = next
  if (onlyReadiness) {
    if (tab === 'houses' || (tab !== 'exchange' && next.game.plan !== null)) panel()
    status(true)
    return
  }
  if (next.game && (!prior?.game || prior.code !== next.code)) {
    selected = next.game.home
    marketClose = false
    marketPort = null
    zoom = matchMedia('(max-width:700px)').matches
    const saved = read(draftKey())
    draft = saved?.round === next.game.round ? saved.orders : []
    tab = 'orders'
    mode = ''
    dest = null
  }
  if (changed) {
    marketPort = null
    draft = []
    saveDraft()
    dest = null
    mode = ''
    if (next.game.cells[selected]?.owner !== next.you) selected = next.game.home
  }
  if (next.game?.plan) draft = next.game.plan
  render()
  if (changed && !next.game.finished) $('#desk h2')?.classList.add('new-season')
  status(true)
  const latestRound = next.game?.chronicle?.at(-1)?.round
  if (latestRound) {
    const seenKey = 'cr.dispatch.' + next.code + '.' + next.you
    if (changed || read(seenKey, 0) < latestRound) {
      reveal(next.game, latestRound)
      write(seenKey, latestRound)
    }
  }
}
const houseName = (g, house) => (house === null ? 'Free guard' : g.players[house].name)
const bannerColour = (house) => (house === null ? '#a59e83' : houses[house][1])
function battleDispatch(g, battle, round, compact) {
  const site = sites[battle.site].name
  const victor = houseName(g, battle.winner)
  const result = battle.held
    ? victor + (battle.tied ? ' held on a tie' : ' held the province')
    : 'Captured by ' + victor
  const sigil =
    '<svg class="dispatch-sigil" viewBox="0 0 48 54" aria-hidden="true"><path d="M7 3h34v28q-3 9-17 19Q10 40 7 31Z" fill="currentColor" stroke="#9e8961"/><path d="M10 6h28v24q-3 8-14 16-11-8-14-16Z" fill="none" stroke="#efe7bc"/><path d="m24 12 3 9 9 3-9 3-3 10-3-10-9-3 9-3Z" fill="#f5edca" stroke="#655a44"/><circle cx="24" cy="24" r="3" fill="#675d45"/></svg>'
  const head =
    '<div class="dispatch-head">' +
    sigil +
    '<div><span class="dispatch-kicker">Season ' +
    String(round).padStart(2, '0') +
    ' · Battle dispatch</span><strong>' +
    esc(site) +
    '</strong><span class="dispatch-verdict">' +
    esc(result) +
    '</span></div></div>'
  if (compact)
    return (
      '<div class="dispatch-toast" style="--banner:' +
      bannerColour(battle.winner) +
      '">' +
      head +
      '</div>'
    )
  const max = Math.max(...battle.strengths.map((s) => s.power))
  const rows = battle.strengths
    .map(
      (s) =>
        '<li><span>' +
        esc(houseName(g, s.house)) +
        '</span><i aria-hidden="true"><b style="width:' +
        Math.round((100 * s.power) / max) +
        '%;background:' +
        bannerColour(s.house) +
        '"></b></i><strong>' +
        s.power +
        '</strong></li>',
    )
    .join('')
  const force = g.cells[battle.site]?.force
  const detail =
    (sites[battle.site].kind === 1 ? 'High ground added one defence. ' : '') +
    (force != null ? force + (force === 1 ? ' company remains.' : ' companies remain.') : '')
  return (
    '<article class="battle-dispatch" style="--banner:' +
    bannerColour(battle.winner) +
    '">' +
    head +
    '<div class="dispatch-key">Combat strength</div><ul class="strength-list">' +
    rows +
    '</ul><p class="dispatch-detail">' +
    esc(detail) +
    '</p></article>'
  )
}
function reveal(g, round) {
  const el = $('#reveal')
  if (tab === 'exchange' && g.trade) {
    const ship = g.trade.ship,
      pulse = ship.pulse
    const sailing =
      pulse && ship.lastLeg && ['progress', 'diversion'].includes(pulse.type)
        ? (pulse.type === 'diversion' ? 'Changed course' : 'Sailed') +
          ' from ' +
          portName(ship.lastLeg.from) +
          (ship.lastLeg.via === undefined
            ? ''
            : ' via ' + portName(ship.lastLeg.via) + ' on the following wind') +
          ' to ' +
          portName(ship.lastLeg.to) +
          ' · ' +
          ship.voyage.legs.length +
          (ship.voyage.legs.length === 1 ? ' leg to destination' : ' legs to destination')
        : null
    const reportEvent = {
      arrival: /^(Delivered|Ballast voyage)/,
      departure: /^(Loaded|Sailing in ballast)/,
      shelter: /^Squall/,
      hold: /^Held in haven/,
    }[pulse?.type]
    const message =
      sailing ||
      (reportEvent && g.events.find((t) => reportEvent.test(t))) ||
      g.events.find((t) =>
        /^(Loaded|Delivered|Ballast voyage|Squall|Auction empty|Sailing in ballast|Held in haven|Altered course|Chartered)/.test(
          t,
        ),
      )
    el.innerHTML =
      '<div class="report-flash"><span class="dispatch-kicker">Season ' +
      round +
      ' · Shipping register</span><strong>' +
      esc(message || 'Harbour quotes updated') +
      '</strong></div>'
    clearTimeout(flashTimer)
    flashTimer = setTimeout(() => el.replaceChildren(), 5000)
    return
  }
  const battle =
    g.battles?.find((b) => b.strengths.some((s) => s.house === g.you)) || g.battles?.[0]
  el.innerHTML = battle
    ? battleDispatch(g, battle, round, true)
    : '<div class="report-flash"><span class="dispatch-kicker">Season ' +
      String(round).padStart(2, '0') +
      ' · Tide report</span><strong>' +
      esc(g.events?.[0] || 'Quiet waters') +
      '</strong></div>'
  const svg = $('#chart')
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  layer.setAttribute('pointer-events', 'none')
  layer.setAttribute('aria-hidden', 'true')
  let drawing = ''
  for (const m of g.voyages || []) {
    const d = route(m.at,m.to,g)
    drawing +=
      '<path class="' + (still ? 'voyage-still' : 'voyage') + '" pathLength="100" d="' + d + '"/>'
    if (!still)
      drawing +=
        '<g class="sailing-piece">' +
        ((g.chart === 'soundings' ? !seaLink(m.at,m.to) : sites[m.at].isle === sites[m.to].isle)
          ? '<use href="#company" transform="translate(0 -1) scale(.72)"/><path d="m-7 0 3-3 3 3-3 3Zm7-1 3-3 3 3-3 3Z" fill="#f2d38e" stroke="#424d43" stroke-width="1"/>'
          : '<use href="#ship" transform="scale(' +
            (sites[m.to].xy[0] < sites[m.at].xy[0] ? '-.49 .49' : '.49') +
            ')"/>') +
        '<animateMotion dur=".72s" path="' +
        d +
        '" fill="freeze"/></g>'
  }
  for (const id of g.clashes || []) {
    const [x, y] = sites[id].xy
    drawing += '<circle class="battle-ring" cx="' + x + '" cy="' + y + '" r="22"/>'
    const result = g.battles?.find((b) => b.site === id)
    if (result) {
      drawing +=
        '<g class="battle-pennant" data-battle-site="' +
        id +
        '" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><g class="verdict-cloth"><path d="M-4-10v-20" stroke="#f3e9bf" stroke-width="2"/><path d="M-5-41h38l-4 7 4 6H-5z" fill="#23423c" stroke="#dac999"/><path d="M-4-40h4v11h-4z" fill="' +
        bannerColour(result.winner) +
        '"/><text x="15" y="-31.8" text-anchor="middle">' +
        (result.held ? 'HELD' : 'TAKEN') +
        '</text></g></g>'
    }
  }
  layer.innerHTML = drawing
  svg.append(layer)
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => {
    el.replaceChildren()
    layer.remove()
  }, 6500)
}
function frameMarketPort(port) {
  const [x,y] = state?.game?.chart === 'soundings' ? soundAnchors[port] : isles[port].slice(1,3)
  $('#chart').setAttribute(
    'viewBox',
    [Math.max(0, Math.min(580, x - 210)), Math.max(0, Math.min(380, y - 105)), 420, 280].join(' '),
  )
}
function board() {
  const focus = document.activeElement?.dataset?.site
  const focusedQuay = document.activeElement?.closest('.quay')?.dataset.id
  const g = state?.game,
    market = !!(tab === 'exchange' && g?.trade && !g.finished)
  $('#board').classList.toggle('market-chart', market)
  $('#market-tools').hidden = !market
  $('#zoom').hidden = false
  $('.tools [data-action=homeport]').hidden = market
  const trace = $('#course-reader')
  trace.hidden = !(market && g.chart === 'soundings')
  const choice = market ? merchant(g) : null
  const courseLegs = !trace.hidden ? legs(g,choice,choice.style) : []
  const leg = courseLegs[choice?.leg ?? -1]
  const traceButton = trace.querySelector('[data-action=trace-course]')
  traceButton.innerHTML = stamp('course') + (leg ? 'Whole course' : 'Trace course')
  traceButton.setAttribute('aria-expanded', String(!!leg))
  $('#leg-tools').hidden = !leg
  if (leg) {
    trace.querySelector('[data-action=previous-leg]').disabled = choice.leg === 0
    trace.querySelector('[data-action=next-leg]').disabled = choice.leg === courseLegs.length-1
    const detail = '<small>Leg '+(choice.leg+1)+' / '+courseLegs.length+' · Arrives S'+String(leg.arrive).padStart(2,'0')+
      '</small><strong>'+portName(leg.from)+' → '+portName(leg.to)+'</strong><span>'+legWeather(leg,g.chart)+'</span>'
    if ($('#leg-reading').innerHTML !== detail) $('#leg-reading').innerHTML = detail
  }
  const sheet = $('#almanac')
  sheet.hidden = !!leg || !(market && g.trade.weatherVersion === 2 && merchant(g).weather)
  sheet.innerHTML = sheet.hidden ? '' : forecastSheet(g, merchant(g))
  $('#market-legend').hidden = !market
  $('.chart-foot').classList.toggle('trading', market)
  $('#weather-switch').innerHTML = stamp('weather') + ' Forecast'
  $('.tools [data-action=homeport]').innerHTML = stamp('home')
  if (market) {
    const c = merchant(g),
      sailing = g.round + (g.trade.ship.voyage ? 0 : 1)
    const preview = leg?.round ?? (g.trade.weatherVersion === 2 ? g.round + c.look : sailing)
    $('#market-legend').textContent =
      'Bids per lot · ' +
      goods[c.good] +
      '　━ Course' +
      (c.weather ? '　≈ Weather S' + String(preview).padStart(2, '0') : '') +
      (c.weather && preview !== sailing ? ' · Sailing S' + String(sailing).padStart(2, '0') : '')
  }
  const id = g?.chart ?? state?.chart ?? selectedChart,
    chart = g ?? { chart: id, chartVersion: 2 }
  sites = boardSites(chart)
  if (selected != null && !sites[selected]) selected = g?.home ?? null
  if (id === 'soundings' && !document.getElementById('great-relief')) {
    document.querySelector('.atlas-library defs').insertAdjacentHTML('beforeend',greatLibrary)
  }
  const navigator = $('#sound-region')
  navigator.hidden = id !== 'soundings' || market
  if (!navigator.hidden) navigator.value = selected == null ? '' : String(sites[selected]?.isle ?? '')
  document.title = 'Crownreach · ' + charts[id].name
  $('.chart-head h1').textContent = charts[id].name
  $('#footer-chart').textContent = charts[id].name
  $('#board').classList.toggle('preview-chart', !g)
  $('#board').innerHTML = market
    ? atlas(null, null, null, false, [], chart)
    : atlas(g, selected, dest, zoom, draft, chart, !g, matchMedia('(max-width:700px)').matches)
  if (market) {
    const c = merchant(g),
      stamp = g.trade.ship.pulse?.round ?? g.trade.ship.lastLeg?.round,
      key = state.code + '-' + g.you + '-' + stamp,
      forecast = state.code + '-' + (g.round + c.look)
    if (leg) $('#chart').setAttribute('viewBox',channelFrame(leg.from,leg.to).join(' '))
    else if (marketClose) frameMarketPort(marketPort ?? g.trade.ship.port)
    $('#board #chart').insertAdjacentHTML(
      'beforeend',
      exchangeOverlay(g, c, {
        reducedMotion: matchMedia('(prefers-reduced-motion:reduce)').matches,
        showEvent: Boolean(stamp) && key !== animatedLeg,
        freshForecast: c.weather && forecast !== animatedForecast,
      }),
    )
    if (c.weather) animatedForecast = forecast
    if (stamp) animatedLeg = key
    $('#weather-switch').setAttribute('aria-pressed', String(c.weather))
  }
  if (!market) drawCharterWatch(g)
  const close = market ? marketClose || !!leg : zoom
  $('#zoom').textContent = close ? '−' : '+'
  $('#zoom').setAttribute(
    'aria-label',
    close ? 'Zoom out of chart' : market ? 'Zoom in on your ship' : 'Zoom in on chart',
  )
  $('#chart')?.classList.toggle('magnified',close)
  if (market && focusedQuay !== undefined)
    $('#merchant-layer .quay[data-id="' + focusedQuay + '"]')?.focus({ preventScroll: true })
  if (focus !== undefined) $('#board [data-site="' + focus + '"]')?.focus({ preventScroll: true })
  $('#tip').hidden = true
  $('#passage-key').hidden = !!state?.game && state.game.chartVersion < 2
}
function chartPicker(id, editable = true) {
  const pts = [
    [8, 12],
    [32, 5],
    [56, 12],
    [56, 35],
    [32, 42],
    [8, 35],
  ]
  const swatch = (key) => key === 'soundings'
    ? '<svg viewBox="0 0 64 48" aria-hidden="true"><path d="m3 12 12-5 8 3 8-5 18 1 10 5-7 7-12-1-12 4-11-6-11 3Zm4 21 10-8 10 6 9-5 12 2 11-6 2 12-17 7-19-3-12 4Z"/></svg>'
    :
    '<svg aria-hidden="true" viewBox="0 0 64 48"><path class="rim" d="M' +
    pts.map((p) => p.join(' ')).join('L') +
    'Z"/>' +
    seaPassages(key)
      .map(
        ([a, b]) =>
          '<path d="M' + pts[boardSites(null)[a].isle].join(' ') + 'L' + pts[boardSites(null)[b].isle].join(' ') + '"/>',
      )
      .join('') +
    pts.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.5"/>').join('') +
    '</svg>'
  const options = editable
    ? '<div class="chart-options">' +
      Object.entries(charts)
        .map(([key, c]) =>
          button(
            'select-chart',
            swatch(key) + '<span>' + c.name.replace(/^The /, '') + '</span>',
            'chart-option',
            false,
            'data-chart="' + key + '" aria-pressed="' + (key === id) + '"',
          ),
        )
        .join('') +
      '</div>'
    : '<strong>' + charts[id].name + '</strong>'
  return (
    '<section class="chart-picker" aria-label="Match chart">' +
    options +
    '<p>' +
    charts[id].brief +
    '</p></section>'
  )
}
function styleOptions(style) {
  return Object.entries(computerStyles).map(([key,label]) =>
    '<option value="' + key + '"' + (key === style ? ' selected' : '') + '>' + label + '</option>').join('')
}
function soloSetup() {
  const flagship = selectedChart === 'soundings'
  const countOptions = [1,2,3,4,5].map(n => '<option value="' + n + '"' +
    (n === soloCount ? ' selected' : '') + '>' + n + (n === 1 ? ' opponent' : ' opponents') + '</option>').join('')
  const styles = soloStyles.slice(0,soloCount).map((style,i) =>
    '<label>Computer ' + (i+1) + '<select data-solo-style="' + i + '">' + styleOptions(style) + '</select></label>').join('')
  return '<section class="practice solo-setup"><h3>Solo voyage</h3><div class="crew-count"><label for="solo-count">Computer captains</label>' +
    '<select id="solo-count">' + countOptions + '</select></div><details id="solo-styles"' +
    (soloExpanded ? ' open' : '') + '><summary>Choose strategies</summary><p class="small">Expansion sends companies for land. Trade books cargo. Discovery funds research first.</p><div class="crew-styles">' + styles + '</div></details>' +
    primary(flagship ? 'great-practice' : 'practice','Play solo · ' + charts[selectedChart].name.replace(/^The /,'')) +
    (flagship ? button('practice','Quick practice · Lantern Sea','soft topgap') : '') + '</section>'
}
function welcome() {
  if (profile?.mode === 'google' && !profile.name)
    return (
      art +
      '<div class="eyebrow">Port authority</div><h2>The chart table</h2><p>Sign in to command a house. Your Google account holds your seat between voyages.</p>' +
      divider +
      '<a class="primary login" href="/auth/google">Sign in with Google</a>'
    )
  return (
    '<div class="prelude">' +
    art +
    '<div class="eyebrow">' +
    (profile?.name ? 'Signed in · ' + esc(profile.name) : profile?.mode === 'sites' ? 'Guest captain' : 'Local playtest') +
    '</div><h2>The chart table</h2><p>Raise a banner, command your fleet, and chart a course to the crown.</p>' +
    divider +
    chartPicker(selectedChart) +
    '<label class="field" for="captain">Captain’s name</label><input class="text-input" id="captain" maxlength="22" autocomplete="off" value="' +
    esc(name) +
    '">' + soloSetup() +
    (profile?.mode === 'sites' && read('cr.guestSolo')?.key
      ? button('resume-guest','Resume guest voyage','soft topgap') : '') + divider + '<h3>Multiplayer</h3>' +
    (profile?.mode === 'sites' && !profile.eligible
      ? (profile.googleAvailable
        ? '<p>Sign in with Google to host or join a human table.</p><a class="primary login" target="_top" href="/auth/google">Sign in with Google</a>'
        : '<p>Solo voyages are open. Human tables open once Google sign-in is configured.</p>') + '</div>'
      : '<div class="topgap">' +
    primary('host', 'Host a table') +
    '</div>' +
    '<label class="field" for="joincode">Join a friend’s table</label><div class="joinrow"><input class="text-input" id="joincode" maxlength="5" placeholder="Table code" autocomplete="off" value="' +
    esc(joinCode) +
    '">' +
    button('join', 'Join') +
    '</div></div>')
  )
}
function roster(seats, me, editable = false) {
  return (
    '<ul class="roster">' +
    seats
      .map(
        (h, i) =>
          '<li>' +
          swatch(i) +
          esc(h.name) +
          '<small>' +
          (h.bot ? 'Computer' + (h.style ? ' · ' + computerStyles[h.style] : '') :
            i === me ? 'You' : h.ready ? 'Sealed' : 'Human') +
          '</small>' + (editable && h.bot ? button('unseat-bot','Remove','soft remove-crew',false,
            'data-seat="' + i + '" aria-label="Remove computer ' + esc(h.name) + '"') : '') + '</li>',
      )
      .join('') +
    '</ul>'
  )
}
function lobby() {
  return (
    '<div class="eyebrow">Harbour muster</div><h2>Chart table</h2><p>Share the table code with your captains before setting sail.</p>' +
    divider +
    chartPicker(state.chart ?? 'lantern', state.you === 0) +
    '<div class="hrow"><span class="code" id="table-code">' +
    state.code +
    '</span>' +
    button('copy', 'Copy code') +
    '</div>' +
    divider +
    '<div class="hrow"><h3>Houses aboard</h3><span class="chip">' +
    state.roster.length +
    ' / 6</span></div>' +
    roster(state.roster, state.you, state.you === 0) +
    (state.you === 0
      ? '<div class="crew-count"><label for="bot-style">Computer strategy</label><select id="bot-style">' +
        styleOptions(lobbyStyle) + '</select></div>' +
        button('bot', 'Add computer', 'secondary', state.roster.length >= 6) +
        '<div class="topgap">' +
        primary('start', 'Set sail', state.roster.length < 2) +
        '</div>'
      : '<p class="notice">The host will set sail when everyone is aboard.</p>')
  )
}
function orderText(o) {
  if (tradeTypes.includes(o.type)) return freightLabel(o)
  if (o.type === 'march')
    return 'March ' + o.amount + ' · ' + sites[o.at].name + ' → ' + sites[o.to].name
  if (o.type === 'research') return 'Discover ' + title(o.tech)
  if (o.type === 'expedition') return state?.game?.charters ? 'Declare expedition' : 'Grand expedition'
  return title(o.type) + ' · ' + sites[o.at].name
}
function finish(g) {
  const winners = g.finished.winners,
    win = winners.some((w) => w.p === g.you)
  return (
    art +
    '<div class="eyebrow">The final charter</div><h2>' +
    (win ? 'The crown is yours' : 'The council has spoken') +
    '</h2><p>' +
    winners.map((w) => esc(g.players[w.p].name) + ' · ' + w.reason).join('<br>') +
    '</p>' +
    divider +
    '<h3>Final standings</h3><ul class="report">' +
    [...g.finished.scores]
      .sort((a, b) => b.renown - a.renown || b.land - a.land || b.coin - a.coin)
      .map(
        (s) =>
          '<li>' +
          swatch(s.p) +
          ' <b>' +
          esc(g.players[s.p].name) +
          '</b><br>' +
          s.renown +
          ' renown · ' +
          s.land +
          ' supplied lands · ' +
          s.coin +
          ' coin</li>',
      )
      .join('') +
    '</ul>' +
    freightLedger(g.trade?.ship) +
    primary('again', 'Return to chart table')
  )
}
function research(g, remaining, full) {
  return (
    '<div class="hrow"><h3>Discoveries</h3>' +
    button('back', 'Back') +
    '</div>' +
    Object.entries(disciplines)
      .map(([t, desc]) => {
        const known = g.tech.includes(t),
          queued = draft.some((o) => o.tech === t)
        return (
          '<div class="block">' +
          button(
            'learn',
            title(t) +
              '<small>' +
              (known ? 'Discovered' : queued ? 'Planned' : '4 coin') +
              '</small>',
            'order wide',
            known || queued || full || remaining < 4,
            'data-tech="' + t + '"',
          ) +
          '<p class="small">' +
          desc +
          '</p></div>'
        )
      })
      .join('')
  )
}
function forecast(g, from, to, amount) {
  const c = g.cells[to],
    reserve = g.cells[from].force - amount
  if (c.owner === g.you)
    return (
      'Reinforce with ' + amount + ' companies. Leave ' + reserve + ' at ' + sites[from].name + '.'
    )
  const attack = amount + Number(g.cells[from].supplied && g.tech.includes('cartography')),
    defence = c.force + Number(sites[to].kind === 1)
  return (
    'Strength ' +
    attack +
    ' against ' +
    defence +
    '. ' +
    (attack > defence
      ? 'Capture expected'
      : attack === defence
        ? 'A tie favours the defender'
        : 'Defender favoured') +
    ' before other orders. ' +
    reserve +
    ' remain at ' +
    sites[from].name +
    '.'
  )
}
function supplyAdvice(g, id) {
  const links = reliefProvinces(g, id)
  const route =
    g.cells[g.home]?.owner !== g.you
      ? 'Recover your home harbour at ' + sites[g.home].name + ' to re-establish supply.'
      : links.length
        ? 'Capture ' +
          links.map((n) => sites[n].name).join(' or ') +
          ' to reconnect. Look for the copper outline on the chart.'
        : 'Join these holdings to ' + sites[g.home].name + ' through friendly provinces.'
  return (
    '<div class="supply-advice" role="note"><strong>Cut off from home</strong><p>' +
    route +
    '</p><p>No muster or market orders. Each season costs one company, down to one.' +
    (g.cells[id].market ? ' This market earns no coin or renown.' : '') +
    (sites[id].kind === 2 ? ' This beacon earns no renown or lantern credit.' : '') +
    '</p></div>'
  )
}
function province(g, remaining, full) {
  const s = sites[selected] || sites[g.home],
    c = g.cells[s.id],
    own = c?.owner === g.you,
    used = draft.some((o) => o.at === s.id)
  if (mode === 'research') return research(g, remaining, full)
  if (mode === 'march' && own) {
    const max = c.force - 1
    return (
      '<div class="hrow"><h3>Plot a march</h3>' +
      button('back', 'Back') +
      '</div><p class="small">From ' +
      s.name +
      ' · choose a connected province.</p><div class="routes-list">' +
      connections(g)
        [s.id].map((n) =>
          button(
            'dest',
            sites[n].name + (isPassage(s.id,n,g) ? ' · open water' : ''),
            'soft',
            n === dest,
            'data-id="' + n + '"',
          ),
        )
        .join('') +
      '</div>' +
      (dest !== null
        ? '<label class="field" for="amount">Companies sailing to ' +
          sites[dest].name +
          ' · <output id="qty">' +
          max +
          '</output></label><input id="amount" class="range" type="range" min="1" max="' +
          max +
          '" value="' +
          max +
          '"><p class="small" id="forecast">' +
          forecast(g, s.id, dest, max) +
          '</p><div class="topgap">' +
          primary('queue-march', 'Add march') +
          '</div>'
        : '')
    )
  }
  return (
    '<div class="eyebrow">' +
    kinds[s.kind] +
    ' · ' +
    (g.chart === 'soundings' ? regions[s.isle] : isles[s.isle][0]) +
    ' · ' + s.address + '</div><h3>' +
    s.name +
    '</h3><div class="pick">' +
    (!c
      ? 'Beyond scouting range'
      : (own
          ? 'Your province'
          : c.owner === null
            ? 'Free province'
            : esc(g.players[c.owner].name)) +
        ' · ' +
        c.force +
        ' companies' +
        (own ? ' · ' + (c.supplied ? 'Supplied' : 'Isolated') : '') +
        (c.market ? ' · Market' : '')) +
    '</div>' +
    (own && !c.supplied ? supplyAdvice(g, s.id) : '') +
    (s.estate ? '<p class="passage-note">Export estate · a supplied market here earns two income.</p>' : '') +
    (s.kind === 1
      ? '<p class="passage-note">High ground adds one defence.</p>'
      : s.kind === 2
        ? '<p class="passage-note">A supplied beacon earns two renown each season.</p>'
        : '') +
    (g.chartVersion >= 2 && connections(g)[s.id].some((n) => isPassage(s.id,n,g))
      ? '<p class="passage-note"><i class="passage-key"></i> Open water to ' +
        connections(g)
          [s.id].filter((n) => isPassage(s.id,n,g))
          .map((n) => sites[n].name)
          .join(' and ') +
        '</p>'
      : '') +
    (own
      ? '<div class="orders">' +
        order('march', 'March', 0, full || used || c.force < 2) +
        order('muster', 'Muster', 2, full || used || !c.supplied || remaining < 2) +
        order(
          'market',
          'Build market',
          3,
          full || used || !c.supplied || remaining < 3 || c.market,
        ) +
        order('research', 'Discover', 4, full || g.tech.length === 3 || remaining < 4) +
        '</div>'
      : '<p class="small">' +
        (c
          ? 'Select one of your provinces to issue a local order.'
          : 'Only terrain is charted here. Advance to scout its garrison.') +
        '</p>' +
        button('homeport', 'Select home harbour', 'soft topgap') +
        ' ' +
        button('research', 'Discover', 'soft topgap', full || remaining < 4)) +
    (g.tech.length === 3
      ? '<div class="topgap">' +
        button(
          'expedition',
          g.charters ? (g.round === g.limit ? 'Charter window closed' : 'Declare expedition <small>7 coin · depart next season</small>') : 'Launch expedition <small>7 coin · roadstead</small>',
          'order',
          full ||
            (g.charters && (g.round === g.limit || g.charters.some(c => c.house === g.you))) ||
            remaining < 7 ||
            !(g.chart === 'soundings' ? expeditionReady(sites,g.cells.flatMap((c,i)=>c?.supplied?[i]:[])) : g.cells.some((c, i) => c?.supplied && sites[i].kind === 3)) ||
            draft.some((o) => o.type === 'expedition'),
        ) +
        '</div>'
      : '')
  )
}
function charter(g) {
  const supplied = (kind) =>
    g.cells.filter((c, id) => c?.supplied && sites[id].kind === kind).length
  return `<section class="charter" aria-labelledby="charter-heading">
    <h3 id="charter-heading" tabindex="-1">Three ways to win</h3>
    <dl>
      <dt>${g.chart==='soundings'?'Beacon League':'Three Lanterns'} <span>${supplied(2)} / 3 beacons</span></dt>
      <dd>Hold three beacons ${g.chart==='soundings'?'in at least two regions ':''} linked to your home harbour at season’s end.</dd>
      <dt>Grand Expedition <span>${g.tech.length} / 3 discoveries</span></dt>
      <dd>Make three discoveries, then spend 7 coin. ${g.charters ? 'Declare by season 17. All houses get one season to respond. Departure follows combat the next season, with no extra order.' : 'Launch this season.'} ${g.chart==='soundings'?'Keep twelve provinces supplied, including roadsteads in two regions.':'Keep a roadstead supplied through that season.'} <b>${g.chart==='soundings' ? g.cells.filter(c=>c?.supplied).length+'/12 linked · '+new Set(sites.filter(s=>s.kind===3&&g.cells[s.id]?.supplied).map(s=>s.isle)).size+'/2 roadstead regions.' : supplied(3) ? 'Roadstead supplied.' : 'Roadstead needed.'}</b></dd>
      <dt>Council of Renown <span>${g.renown} renown</span></dt>
      <dd>If the council meets after season ${g.limit}, highest renown wins. Each season, a supplied beacon earns 2 renown and a supplied market earns 1.</dd>
    </dl>
  </section>`
}
function pickedApproach(house, approaches) {
  const key = interceptChoices.get(house)
  return approaches.find(r => r.at + '/' + r.to === key) ?? approaches[0]
}
function drawCharterWatch(g) {
  if (!g?.charters?.length || g.finished) return
  const marks = []
  for (const { house } of g.charters) {
    const r = pickedApproach(house, charterApproaches(g, draft, house))
    if (!r) continue
    const [x,y] = sites[r.to].xy
    const [originX,originY] = sites[r.at].xy
    const path = route(r.at, r.to, g)
    marks.push(`<g class="charter-track" data-approach="${r.at}/${r.to}" aria-hidden="true">
      <path class="track-shadow" d="${path}"/><path class="track-ink" d="${path}"/>
      <circle class="watch-origin-dot" cx="${originX}" cy="${originY}" r="5"/>
      <g transform="translate(${x} ${y})"><circle r="17"/><path class="watch-flag" d="M10 -13v-23l17 4-6 4 6 4-17-3"/></g></g>`)
  }
  $('#chart').insertAdjacentHTML('beforeend', marks.join(''))
  if (zoom && mode === 'march' && dest !== null) {
    const track = $('#chart [data-approach="' + selected + '/' + dest + '"]')
    if (track) {
      const {x, y, width, height} = track.getBBox()
      const w = Math.max(220, width + 80, (height + 75) * 1.5)
      const h = w / 1.5
      $('#chart').setAttribute('viewBox', [x + (width - w)/2, y + (height - h)/2, w, h].join(' '))
    }
  }
  $('#board').insertAdjacentHTML('afterbegin', '<button class="charter-watch" data-action="review-charter">' + stamp('course') +
    '<span>' + g.charters.map(c => houses[c.house][0] + ' · may sail after S' + c.due + ' combat').join(' / ') +
    (marks.length ? '<small>Dashed line · inspect your approach ›</small>' : '<small>Review the declaration ›</small>') + '</span></button>')
}
function expeditionNotices(g) {
  return (g.charters || []).map(({house,due}) => {
    const approaches = charterApproaches(g, draft, house)
    const r = pickedApproach(house, approaches)
    let action = ''
    if (r) {
      const options = approaches.map(p => `<option value="${p.at}/${p.to}" ${p === r ? 'selected' : ''}>${sites[p.at].name} → ${sites[p.to].name}</option>`).join('')
      const itinerary = approaches.length > 1
        ? `<label class="watch-select">Your approaches (${approaches.length})<select data-watch-house="${house}">${options}</select></label>`
        : `<p class="watch-origin">From ${sites[r.at].name}</p>`
      action = itinerary + `<p><b>${r.power} march strength · ${r.guard} standing guard</b><br>Other orders can change the battle.</p>` +
        button('intercept', 'Plot march to ' + sites[r.to].name, 'soft', false, 'data-house="' + house + '"')
    } else if (house !== g.you && !g.plan && draft.length < 2) {
      action = '<p class="watch-origin">No free garrison can reach a visible charter holding.</p>'
    }
    return '<section class="expedition-notice" tabindex="-1" aria-label="Expedition declaration"><strong>' +
      stamp('course') + houses[house][0] + ' · Expedition charter</strong><p>Departure after season ' +
      due + ' combat. ' + (house === g.you ? 'Keep twelve provinces and roadsteads in two regions supplied. Departure is automatic.'
      : 'Cut their supply below twelve provinces or deny their second roadstead region.') + '</p>' + action + '</section>'
  }).join('')
}
function game(g) {
  if (g.finished) return finish(g)
  const remaining =
      g.coin -
      draft.reduce(
        (v, o) => v + (tradeTypes.includes(o.type) ? freightCost(g.trade, o) : fees[o.type]),
        0,
      ),
    locked = g.plan !== null,
    full = draft.length >= 2
  const header =
    '<div class="hrow"><span class="eyebrow">' +
    '<span class="house-seal" style="--livery:'+houses[g.you][1]+'">'+stamp(houses[g.you][2].toLowerCase())+'</span>' +
    houses[g.you][0] +
    '</span><span class="timer" id="timer"></span></div><h2>Season ' +
    String(g.round).padStart(2, '0') +
    '</h2><div class="stats">' +
    tally('coin',g.coin,'Treasury','Coin available for orders and cargo.') +
    tally('income','+'+g.income,'Income','Coin collected at the end of the season.') +
    tally('renown',g.renown,'Renown','Highest renown wins at the final council.') + '</div>' + expeditionNotices(g)
  const tabs =
    '<div class="tabs">' +
    [
      ['orders', 'Orders'],
      ...(g.trade ? [['exchange', 'Market']] : []),
      ['report', 'Chronicle'],
      ['houses', 'Houses'],
    ]
      .map(([k, v]) =>
        button(
          'tab',
          stamp(k === 'exchange' ? 'trade' : k) + v,
          'tabbtn ' + (tab === k ? 'on' : ''),
          false,
          'data-tab="' + k + '" aria-pressed="' + (tab === k) + '"',
        ),
      )
      .join('') +
    '</div>'
  if (tab === 'exchange' && g.trade)
    return header + tabs + exchangePanel(g, merchant(g), remaining, draft, button)
  if (tab === 'houses')
    return (
      header +
      tabs +
      charter(g) +
      (state.practice && g.round === 1 ? button('house-order', 'Return to orders', 'soft') : '') +
      '<h3>Houses at sea</h3>' +
      roster(g.players, g.you) +
      '<p class="small">Chart table ' +
      state.code +
      ' · season ' +
      g.round +
      ' of ' +
      g.limit +
      '</p>'
    )
  if (tab === 'report')
    return (
      header +
      tabs +
      '<h3>Season chronicle</h3>' +
      (g.round > 1
        ? button('replay', 'Replay last tide', 'soft topgap')
        : '<p class="small topgap">Your first orders have yet to resolve.</p>') +
      (g.battles || []).map((b) => battleDispatch(g, b, g.chronicle.at(-1).round, false)).join('') +
      [...(g.chronicle || [])]
        .reverse()
        .map(
          (entry, i) =>
            '<details ' +
            (i === 0 ? 'open' : '') +
            '><summary>Season ' +
            entry.round +
            '</summary><ul class="report">' +
            (entry.events.map((t) => '<li>' + esc(t) + '</li>').join('') ||
              '<li>No activity sighted in your waters.</li>') +
            '</ul></details>',
        )
        .join('')
    )
  const hint =
    g.round === 1 && !draft.length
      ? '<p class="notice">Plan up to two orders. March to a lit neighbour.' +
        (g.trade
          ? ' Or ' +
            button('first-export', 'open Market', 'inline-market') +
            ' to ship cargo.'
          : '') +
        ' ' +
        (state.practice ? ' ' + button('charter', 'How to win', 'inline-market') : '') +
        '</p>'
      : ''
  const ledger =
    '<div class="hrow"><h3>Order book</h3><span class="chip">' +
    draft.length +
    ' / 2</span></div><ul class="ledger">' +
    draft
      .map(
        (o, i) =>
          '<li>' +
          esc(orderText(o)) +
          (locked
            ? ''
            : button(
                'remove',
                '×',
                'iconbtn',
                false,
                'data-id="' + i + '" aria-label="Remove order ' + (i + 1) + '"',
              )) +
          '</li>',
      )
      .join('') +
    '</ul>'
  if (locked)
    return (
      header +
      tabs +
      ledger +
      '<p class="notice">Orders sealed. Waiting for the other houses.</p>' +
      roster(g.players, g.you)
    )
  return (
    header +
    tabs +
    hint +
    province(g, remaining, full) +
    divider +
    ledger +
    primary('seal', stamp('seal') + (draft.length ? 'Seal orders' : 'Pass season')) +
    (g.round > 1 && g.events.length
      ? '<details class="last-dispatch"><summary>Last dispatch</summary><p>' + esc(g.events[0]) + '</p></details>'
      : '')
  )
}
function time() {
  const t = $('#timer')
  if (!t) return
  if (!state.deadline) {
    t.textContent = 'Practice'
    return
  }
  const sec = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000))
  t.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' to seal'
  t.classList.toggle('time-low', sec < 15)
}
function panel() {
  const keyboard =
    $('#desk').contains(document.activeElement) && document.activeElement.matches(':focus-visible')
  const active = document.activeElement?.dataset || {}
  const a = active.action,
    sub = active.tech || active.tab || active.id || active.style || active.spec || active.kind
  $('#desk').innerHTML = !state ? welcome() : state.game ? game(state.game) : lobby()
  if (a) {
    const next = [...$('#desk').querySelectorAll('button:not(:disabled)')].find(
      (b) =>
        b.dataset.action === a &&
        (!sub ||
          [
            b.dataset.tech,
            b.dataset.tab,
            b.dataset.id,
            b.dataset.style,
            b.dataset.spec,
            b.dataset.kind,
          ].includes(sub)),
    )
    const continuation = {
      march: '[data-action=dest]:not(:disabled)',
      dest: '#amount',
      research: '[data-action=learn]:not(:disabled)',
      back: '.orders button:not(:disabled)',
      'queue-march': '[data-action=seal]',
      muster: '[data-action=seal]',
      market: '[data-action=seal]',
      learn: '[data-action=seal]',
      remove: '.orders button:not(:disabled), [data-action=trade-order]:not(:disabled)',
      seal: '[data-tab=report]',
    }[a]
    const focus = next || (keyboard && continuation ? $('#desk').querySelector(continuation) : null)
    focus?.focus({ preventScroll: true })
  }
  time()
}
function render() {
  $('#tables').hidden = !state
  $('#guest-login').hidden = !(state && profile?.mode === 'sites' && !profile.name && profile.googleAvailable)
  if (!state?.game) $('#reveal').replaceChildren()
  board()
  panel()
  $('#foot-status').textContent = state
    ? (state.practice ? 'Practice voyage' : 'Chart table ' + state.code) +
      ' · ' +
      state.roster.length +
      ' houses'
    : '2–6 houses · simultaneous orders'
}
function choose(id) {
  if (mode === 'march') {
    if (!connections(state?.game)[selected]?.includes(id)) {
      tell('Choose a highlighted neighbour or go back.')
      return
    }
    dest = id
  } else {
    selected = id
    dest = null
    mode = ''
  }
  board()
  if (state?.game) panel()
  else tell(sites[id].name + ' · ' + kinds[sites[id].kind])
}
function queue(o) {
  draft.push(o)
  saveDraft()
  dest = null
  mode = ''
  board()
  panel()
}
async function act(a, el) {
  if (a === 'guide') {
    if (!$('#guide').open) $('#guide').showModal()
    return
  }
  if (a === 'close-guide') {
    $('#guide').close()
    return
  }
  if (a === 'zoom') {
    if (tab === 'exchange' && state?.game?.trade && !state.game.finished) {
      const c = merchant(state.game)
      marketClose = c.leg == null && !marketClose
      c.leg = null
      marketPort = null
    } else zoom = !zoom
    board()
    return
  }
  if (a === 'homeport') {
    mode = ''
    dest = null
    selected = state?.game?.home ?? 0
    board()
    if (state?.game) panel()
    return
  }
  if (a === 'copy') {
    try {
      await navigator.clipboard.writeText(state.code)
      tell('Table code copied.')
    } catch {
      tell('Table code ' + state.code)
    }
    return
  }
  if (a === 'logout') {
    if (state?.game) write(draftKey(), null)
    try {
      const result = await fetch('/auth/logout', { method: 'POST' })
      if (!result.ok) throw Error()
    } catch {
      tell('Could not sign out. Please try again.')
      return
    }
    write('cr.seat', null)
    location.reload()
    return
  }
  if (busy) return
  if (a === 'select-chart' && !state) {
    selectedChart = el.dataset.chart
    quickPractice = selectedChart === 'soundings' ? 'lantern' : selectedChart
    render()
    $('.chart-option[aria-pressed=true]')?.focus({ preventScroll: true })
    return
  }
  const g = state?.game
  if (a === 'replay') {
    board()
    reveal(g, g.chronicle?.at(-1)?.round ?? g.round - 1)
    return
  }
  if (a === 'charter') {
    tab = 'houses'
    board()
    panel()
    $('#charter-heading').focus()
    return
  }
  if (a === 'tab' || a === 'first-export' || a === 'house-order') {
    const nextTab =
      a === 'first-export' ? 'exchange' : a === 'house-order' ? 'orders' : el.dataset.tab
    if (tab !== nextTab) {
      clearTimeout(flashTimer)
      $('#reveal').replaceChildren()
    }
    tab = nextTab
    board()
    panel()
    if (a !== 'tab') $('#desk [data-tab="' + tab + '"]').focus()
    return
  }
  if (['trace-course','previous-leg','next-leg'].includes(a)) {
    const c = merchant(g)
    const last = legs(g,c,c.style).length - 1
    if (a === 'trace-course') c.leg = c.leg == null && last >= 0 ? 0 : null
    else c.leg = Math.max(0, Math.min(last, c.leg + (a === 'next-leg' ? 1 : -1)))
    marketClose = false
    board()
    if (el.disabled) {
      const reverse = a === 'next-leg' ? 'previous-leg' : 'next-leg'
      $('#course-reader [data-action=' + reverse + ']')?.focus({preventScroll:true})
    }
    return
  }
  if (a === 'show-course') {
    merchant(g).leg = null
    if (marketClose || matchMedia('(max-width:700px)').matches) {
      marketClose = true
      marketPort = merchant(g).to
      board()
    }
    const target = $('#merchant-layer .quay.arrival')
    target?.scrollIntoView({ block: 'center' })
    target?.focus({ preventScroll: true })
    return
  }
  if (a === 'cargo-controls') {
    const target = $('#trade-to')
    target?.scrollIntoView({ block: 'center' })
    target?.focus({ preventScroll: true })
    return
  }
  if (a === 'trade-replay') {
    animatedLeg = ''
    board()
    reveal(g, g.trade.ship.pulse.round)
    return
  }
  if (a === 'trade-port') {
    setPort(Number(el.dataset.id))
    return
  }
  if (a === 'look-tide') {
    const look = Number(el.dataset.look)
    merchant(g).look = look
    board()
    $('#almanac [data-look="' + look + '"]').focus({ preventScroll: true })
    return
  }
  if (a === 'compare-buyer') {
    Object.assign(merchant(g), { leg:null, to: Number(el.dataset.id), style: visibleCourse(g.trade, Number(el.dataset.id), el.dataset.course) })
    board()
    panel()
    $('#trade-to').focus({ preventScroll: true })
    return
  }
  if (a === 'trade-weather') {
    merchant(g).weather = !merchant(g).weather
    board()
    return
  }
  if (a === 'trade-route') {
    merchant(g).leg = null
    merchant(g).style = el.dataset.style
    board()
    panel()
    $('#desk [data-style="' + el.dataset.style + '"]')?.focus({ preventScroll: true })
    return
  }
  if (a === 'trade-quay') {
    queue({ type: 'concession', kind: el.dataset.kind })
    return
  }
  if (a === 'trade-specialty') {
    queue({ type: 'specialize', specialty: el.dataset.spec })
    return
  }
  if (a === 'trade-order') {
    const c = merchant(g),
      type = el.dataset.type
    queue(
      type === 'layover'
        ? { type }
        : type === 'divert'
          ? { type, to: c.to, course: c.style }
          : { type, to: c.to, course: c.style, good: c.good, amount: c.amount },
    )
    return
  }
  if (['research', 'march', 'back'].includes(a)) {
    mode = a === 'back' ? '' : a
    dest = null
    board()
    panel()
    return
  }
  if (a === 'dest') {
    choose(Number(el.dataset.id))
    return
  }
  if (a === 'learn') {
    queue({ type: 'research', tech: el.dataset.tech })
    return
  }
  if (['muster', 'market'].includes(a)) {
    queue({ type: a, at: selected })
    return
  }
  if (a === 'review-charter') {
    const target = $('#desk [data-watch-house], #desk [data-action=intercept]') || $('#desk .expedition-notice')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'center', behavior: 'instant' })
    return
  }
  if (a === 'intercept') {
    const house = Number(el.dataset.house)
    const route = pickedApproach(house, charterApproaches(g, draft, house))
    if (!route) return
    tab = 'orders'
    selected = route.at
    dest = route.to
    mode = 'march'
    board()
    panel()
    $('#amount')?.focus()
    return
  }
  if (a === 'expedition') {
    queue({ type: a })
    return
  }
  if (a === 'queue-march') {
    queue({ type: 'march', at: selected, to: dest, amount: Number($('#amount').value) })
    return
  }
  if (a === 'remove') {
    const [removed] = draft.splice(Number(el.dataset.id), 1)
    saveDraft()
    if (removed.type === 'march') board()
    panel()
    tell(
      'Removed ' +
        orderText(removed) +
        '. ' +
        (2 - draft.length) +
        (draft.length ? ' order available.' : ' orders available.'),
    )
    return
  }
  if (a === 'resume-guest') {
    ticket = read('cr.guestSolo')
    write('cr.seat', ticket)
    await refresh()
    return
  }
  if (a === 'again') {
    ticket = null
    state = null
    write('cr.seat', null)
    selected = null
    dest = null
    draft = []
    mode = ''
    zoom = false
    render()
    status(true)
    return
  }
  busy = true
  el.disabled = true
  try {
    if (['host', 'practice','great-practice', 'join'].includes(a)) {
      const result = await api(
        a === 'join' ? 'join' : 'create',
        {
          name,
          chart: a === 'practice' ? quickPractice : selectedChart,
          practice: a === 'practice' || a === 'great-practice',
          ...(['practice','great-practice'].includes(a) ? {opponents:soloStyles.slice(0,soloCount)} : {}),
          code: joinCode.trim().toUpperCase(),
        },
        null,
      )
      ticket = { code: result.state.code, key: result.key }
      write('cr.seat', ticket)
      if (profile?.mode === 'sites' && ticket.key) write('cr.guestSolo',ticket)
      write('cr.name', name)
      newState(result.state)
    } else if (a === 'select-chart') {
      newState(await api('chart', { chart: el.dataset.chart }))
      $('.chart-option[aria-pressed=true]')?.focus({ preventScroll: true })
    } else if (a === 'bot' || a === 'unseat-bot') {
      newState(await api(a, { rev:state.rev, ...(a === 'bot' ? {style:lobbyStyle} : {seat:Number(el.dataset.seat)}) }))
    } else if (a === 'start') {
      newState(await api(a))
    } else if (a === 'seal') {
      newState(await api('seal', { round: g.round, orders: draft }))
    }
  } catch (e) {
    tell(e.message)
    if (ticket) await refresh()
  } finally {
    busy = false
    if (el.isConnected) el.disabled = false
  }
}
async function refresh() {
  if (!ticket || polling) return
  polling = true
  const current = ticket
  try {
    const snap = await api('state', {}, current)
    if (current === ticket) {
      if (snap) newState(snap)
      status(true)
    }
  } catch (e) {
    if (current !== ticket) return
    if ([401, 403, 404].includes(e.status)) {
      if (current.key && current.code === read('cr.guestSolo')?.code) write('cr.guestSolo', null)
      ticket = null
      state = null
      write('cr.seat', null)
      render()
      tell(e.message)
    } else status(false)
    if (e.status === 401) await accountStatus()
  } finally {
    polling = false
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]')
  if (el) {
    act(el.dataset.action, el)
    return
  }
  const s = e.target.closest('[data-site]')
  if (s) choose(Number(s.dataset.site))
})
document.addEventListener('keydown', (e) => {
  const port = e.target.closest('.quay')
  if (port && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    setPort(Number(port.dataset.id))
    $('#board .quay[data-id="' + port.dataset.id + '"]')?.focus()
    return
  }
  const s = e.target.closest('[data-site]')
  if (s && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    const current = sites[Number(s.dataset.site)]
    const [dx, dy] = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key]
    const candidates = sites
      .map((v) => {
        const x = v.xy[0] - current.xy[0],
          y = v.xy[1] - current.xy[1],
          along = x * dx + y * dy,
          across = Math.abs(y * dx - x * dy)
        return { v, score: along > 0 ? along + across * 3 : Infinity }
      })
      .sort((a, b) => a.score - b.score)
    if (Number.isFinite(candidates[0].score))
      $('#board [data-site="' + candidates[0].v.id + '"]').focus()
    return
  }
  if (s && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    choose(Number(s.dataset.site))
  }
  if (e.key === 'Enter' && e.target.id === 'joincode') $('[data-action=join]').click()
})
document.addEventListener('change', (e) => {
  const ctl = e.target
  if (ctl.matches('select[data-watch-house]')) {
    const house = Number(ctl.dataset.watchHouse)
    interceptChoices.set(house, ctl.value)
    board()
    panel()
    $('#desk select[data-watch-house="' + house + '"]')?.focus({ preventScroll: true })
    return
  }
  if (ctl.id === 'solo-count') {
    soloCount = Number(ctl.value)
    soloExpanded = $('#solo-styles').open
    panel()
    $('#solo-count').focus()
    return
  }
  if (ctl.dataset.soloStyle !== undefined) {
    soloStyles[Number(ctl.dataset.soloStyle)] = ctl.value
    return
  }
  if (ctl.id === 'bot-style') { lobbyStyle = ctl.value; return }
  if (ctl.id === 'sound-region' && ctl.value !== '') {
    zoom = true
    const id = Number(ctl.value)*4
    selected = id; dest = null; mode = ''
    board();panel();$('#board [data-site="'+id+'"]')?.focus({preventScroll:true})
    return
  }
  if (!['trade-to', 'trade-good', 'trade-amount'].includes(ctl.id)) return
  const c = merchant(state.game)
  if (ctl.id === 'trade-to') setPort(Number(ctl.value))
  else {
    c[ctl.id === 'trade-good' ? 'good' : 'amount'] = Number(ctl.value)
    board()
    panel()
  }
  document.getElementById(ctl.id)?.focus({ preventScroll: true })
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'captain') name = e.target.value
  if (e.target.id === 'joincode') joinCode = e.target.value
  if (e.target.id === 'amount') {
    $('#qty').textContent = e.target.value
    $('#forecast').textContent = forecast(state.game, selected, dest, Number(e.target.value))
  }
})
$('#board').addEventListener('focusin', (e) => {
  const quay = e.target.closest('.quay')
  if (marketClose && quay) {
    marketPort = Number(quay.dataset.id)
    frameMarketPort(marketPort)
  }
})
// Pan the magnified Soundings without issuing an order. A tap selects normally.
let drag = null, suppressTap = false
$('#board').addEventListener('pointerdown', e => {
  suppressTap = false
  const svg = e.target.closest('svg.great-board')
  if (!svg || svg.viewBox.baseVal.width >= 1000 || e.button !== 0) return
  const box = svg.viewBox.baseVal
  drag = {svg,id:e.pointerId,x:e.clientX,y:e.clientY,bx:box.x,by:box.y,scale:svg.getScreenCTM().a}
})
$('#board').addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y
  if (!suppressTap && Math.hypot(dx,dy)<6) return
  suppressTap=true
  const {svg,bx,by,scale}=drag, box=svg.viewBox.baseVal
  svg.setPointerCapture(e.pointerId)
  box.x=Math.max(0,Math.min(1000-box.width,bx-dx/scale))
  box.y=Math.max(0,Math.min(660-box.height,by-dy/scale))
})
for (const type of ['pointerup','pointercancel']) window.addEventListener(type,()=>{drag=null})
$('#board').addEventListener('click', e=>{
  if(suppressTap && e.detail){e.stopImmediatePropagation();e.preventDefault();suppressTap=false}
},true)
$('#board').addEventListener('focusin', e=>{
  const id=e.target.dataset.site, svg=e.target.closest('svg.great-board')
  if(id===undefined || !svg) return
  const box=svg.viewBox.baseVal, [x,y]=sites[id].xy
  if(box.width<1000 && (x<box.x+22 || x>box.x+box.width-22 || y<box.y+22 || y>box.y+box.height-22)){
    box.x=Math.max(0,Math.min(1000-box.width,x-box.width/2))
    box.y=Math.max(0,Math.min(660-box.height,y-box.height/2))
  }
})
$('#board').addEventListener('pointermove', (e) => {
  const s = e.target.closest('[data-site]'),
    tip = $('#tip')
  if (!s || e.pointerType === 'touch') {
    tip.hidden = true
    return
  }
  const id = Number(s.dataset.site),
    c = state?.game?.cells[id],
    rect = $('.chart-stage').getBoundingClientRect()
  tip.textContent = sites[id].name + ' · ' + (c ? c.force + ' companies' : kinds[sites[id].kind])
  tip.hidden = false
  tip.style.left =
    Math.max(2, Math.min(rect.width - tip.offsetWidth - 2, e.clientX - rect.left + 15)) + 'px'
  tip.style.top = Math.max(0, e.clientY - rect.top - 32) + 'px'
})
$('#board').addEventListener('pointerleave', () => ($('#tip').hidden = true))
async function accountStatus() {
  const res = await fetch('/auth/me', { cache: 'no-store' })
  if (!res.ok) throw Error('Account service unavailable.')
  profile = await res.json()
  $('#signout').hidden = !(['google','sites'].includes(profile.mode) && profile.name)
  if (!read('cr.name') && profile.name) name = profile.name.slice(0, 22)
  status(true)
  render()
}
try {
  await accountStatus()
  if (profile.mode === 'playtest' || profile.name || (profile.mode === 'sites' && ticket?.key)) await refresh()
  if (location.search === '?signin=failed') {
    tell('Sign-in expired or was declined. Please try again.')
    history.replaceState(null, '', '/')
  }
} catch {
  tell('Could not reach the harbour. Reload to reconnect.')
}
window.addEventListener('offline', () => status(false))
window.addEventListener('online', () => {
  if (ticket) refresh()
  else accountStatus().catch(() => status(false))
})
let lastPoll = 0
setInterval(() => {
  const cadence = profile?.mode === 'sites' ? 2500 : 1000
  if (!busy && !document.hidden && !state?.game?.finished && Date.now() - lastPoll >= cadence) {
    lastPoll = Date.now()
    refresh()
  }
  time()
}, 1000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh()
})
