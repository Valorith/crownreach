// Woodcut stamps share a 24-unit die, a single ink and open counters at small sizes.
const dies = {
  coin: '<ellipse cx="12" cy="13" rx="8" ry="6"/><path d="M4 13v3c0 7 16 7 16 0v-3m-9-3 4 2-4 3-2-2z"/>',
  income: '<path d="M3 19h17M4 15l5-4 4 1 7-8m-6 0h6v6"/>',
  renown: '<path d="M6 11h12l-1 7H7zm0 9h12M5 11 3 6l6 3 3-6 3 6 6-3-3 5"/>',
  march: '<path d="m3 18 7-4V5l9 3-9 3m4 5 6-3-1 5m1-5-7 7"/>',
  muster: '<path d="M6 20v-2q0-5 5-5t5 5v2zm2-9 1-5h5l2 5zm-2 0h11m3 1v7m-3-4h6"/>',
  market: '<path d="M3 11 6 5h12l3 6M4 11q2 4 5 0 3 4 6 0 3 4 5 0M5 14v6h14v-6m-9 6v-5h4v5"/>',
  research: '<path d="m5 18 6-13 4 1-1 4-7 9zm6-9 4 2m-4 3 7 6M4 21q7-3 16 0"/><circle cx="15" cy="4" r="2"/>',
  orders: '<path d="M6 3h12v17l-3-2-3 2-3-2-3 2zm3 5h6m-6 4h6"/>',
  report: '<path d="M4 5q5-2 8 1 4-3 8-1v14q-5-1-8 1-4-2-8-1zm8 1v14"/>',
  houses: '<path d="M12 3 4 6v6q1 6 8 9 7-3 8-9V6zm0 3v11m-5-8h10"/>',
  weather: '<path d="M2 11h13q7 0 4-5-2-2-4 0M4 15h12q6 0 3 4m-17-3h4"/>',
  home: '<path d="M12 3v17m-7-8c0 5 3 6 7 8 3-2 7-3 7-8m-3 2 3-3 2 3M3 14l2-3 3 3M8 8h8"/><circle cx="12" cy="4" r="2"/>',
  trade: '<path d="M3 16q8 2 18-1l-4 5H7zM11 3v12H4zm2 2 6 8h-6"/>',
  helm: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.7"/><path d="M12 2v8m0 4v8M2 12h8m4 0h8M5 5l5.5 5.5m3 3L19 19M5 19l5.5-5.5m3-3L19 5"/>',
  mooring: '<path d="M3 20h18M9 18V8h6v10M7 6q5-4 10 0l-1 2H8zM3 12c4 0 5 4 11 2s8 1 7 4M6 18h12"/>',
  packet: '<path d="M3 6h14v12H3zm1 1 6 5 6-5M5 16l4-4m3 0 3 3"/><path d="m18 11 1.3 2 2.4.4-.9 2.2.2 2.4-2.3.5-1.7 1.5-1.6-1.6-2-.8.6-2.3-.5-2.1 2.4-.5z"/>',
  pennants: '<path d="M5 21V3m1 1q5-3 11 1l-3 3 3 2q-6-3-11 0m0 3q4-2 8 0l-2 2 2 2q-4-2-8 0M2 21h7"/>',
  crate: '<path d="m3 8 9-5 9 5v10l-9 4-9-4zm0 0 9 5 9-5m-9 5v9M7 6l9 5"/>',
  course: '<path d="M4 17q1-8 8-6t8-7m-5 2 5-2-1 5"/><circle cx="4" cy="18" r="2"/>',
  seal: '<path d="M7 14h10l3 5H4zm3-2V8q-3-5 2-5t2 5v4m-9 9h14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
  rose: '<path d="M12 18C-2 12 8 2 12 8c5-7 15 4 0 10zm0 0v4"/>',
  star: '<path d="m12 2 2.6 7 7 .4-5.5 5 1.7 7-5.8-4-5.8 4 1.7-7-5.5-5 7-.4z"/>',
  leaf: '<path d="M4 19C3 8 11 3 21 4c-1 9-5 16-17 15zm2-1L17 8"/>',
  wave: '<path d="M2 14q3-8 10-6-3 6 3 7 4 1 7-3M2 19q4 2 9-1 6 4 11 0"/>',
  moon: '<path d="M16 3a9 9 0 1 0 5 13C12 19 8 9 16 3Z"/>',
}
export function stamp(key) {
  return '<svg class="cut-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+dies[key]+'</svg>'
}
export function sealDie(key) {
  return '<g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+dies[key]+'</g>'
}
