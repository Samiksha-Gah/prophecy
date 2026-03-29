/**
 * Derive how many tickers are needed so a cap on single-name weight can be respected.
 * e.g. 5% max → at least ceil(100/5) = 20 names if you want full notional expressed in small slices.
 * @param {number} maxPct
 */
export function tickerCountFromMaxWeight(maxPct) {
  const cap = Math.min(30, Math.max(5, Math.round(Number(maxPct) || 20)))
  const minTickers = Math.max(4, Math.ceil(100 / cap))
  const maxTickers = Math.min(32, minTickers + 8)
  return { cap, minTickers, maxTickers }
}
