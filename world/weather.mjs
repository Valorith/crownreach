export function forecast(tide) {
  return { tide, region: (Math.floor((tide - 1) / 6) + 5 * (tide - 1)) % 6 }
}
