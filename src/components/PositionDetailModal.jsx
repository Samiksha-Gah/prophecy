import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * @typedef {import('../types/playbook').PlaybookPosition} PlaybookPosition
 */

/**
 * @param {{
 *   position: PlaybookPosition
 *   edgeExplanation: string
 *   eventLabel: string
 *   timeHorizon: string
 *   onClose: () => void
 * }} props
 */
export function PositionDetailModal({
  position,
  edgeExplanation,
  eventLabel,
  timeHorizon,
  onClose,
}) {
  const [chartFailed, setChartFailed] = useState(false)
  const t = position.ticker

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const finvizChart = `https://finviz.com/chart.ashx?t=${encodeURIComponent(t)}&ty=c&ta=1&p=d&s=l`
  const finvizQuote = `https://finviz.com/quote.ashx?t=${encodeURIComponent(t)}`
  const yahoo = `https://finance.yahoo.com/quote/${encodeURIComponent(t)}`
  const tvSymbol = `NASDAQ:${t}`
  const tradingViewChart = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(tvSymbol)}`

  const detailNote = position.detail_note?.trim()
  const accent =
    position.direction === 'SHORT' ? 'text-prophecy-short' : 'text-prophecy-long'

  return (
    <motion.div
      className="fixed inset-0 z-[130] flex items-end justify-center bg-black/75 px-0 pb-0 pt-16 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="position-detail-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-prophecy-border bg-prophecy-surface shadow-prophecy-card sm:max-h-[90vh] sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
          <div className="flex items-start justify-between gap-3 border-b border-prophecy-border px-5 py-4">
            <div>
              <h2
                id="position-detail-title"
                className={`font-display text-xl font-bold tracking-tight ${accent}`}
              >
                {t}
              </h2>
              <p className="mt-1 font-data text-xs text-prophecy-muted">
                {position.direction} · {position.weight}% weight ·{' '}
                {position.expected_move} exp. move
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-prophecy-border px-3 py-1.5 font-display text-[10px] font-bold uppercase tracking-wider text-prophecy-muted hover:border-prophecy-accent hover:text-prophecy-accent"
            >
              Close
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <div className="space-y-6">
              <section>
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
                  Playbook context
                </p>
                <p className="mt-2 font-body text-xs text-prophecy-muted">
                  <span className="text-prophecy-text/90">{eventLabel}</span>
                  {' · '}
                  <span className="font-data">Horizon: {timeHorizon || '—'}</span>
                </p>
                <p className="mt-3 font-body text-sm leading-relaxed text-prophecy-text/90">
                  {edgeExplanation}
                </p>
              </section>

              <section>
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-prophecy-accent">
                  Why this name
                </p>
                <p className="mt-2 font-body text-sm leading-relaxed text-prophecy-text">
                  {position.rationale}
                </p>
                {detailNote ? (
                  <p className="mt-3 border-l-2 border-prophecy-border pl-3 font-body text-sm leading-relaxed text-prophecy-muted">
                    {detailNote}
                  </p>
                ) : (
                  <p className="mt-3 font-body text-xs italic text-prophecy-muted">
                    No extended model note for this row yet — regenerate the playbook
                    for deeper per-ticker write-ups.
                  </p>
                )}
              </section>

              <section>
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
                  Chart snapshot
                </p>
                <p className="mt-1 font-body text-[11px] text-prophecy-muted">
                  Daily candles via Finviz. Open TradingView to change listing or
                  timeframe.
                </p>
                <div className="mt-3 overflow-hidden rounded-lg border border-prophecy-border bg-prophecy-bg">
                  {!chartFailed ? (
                    <img
                      src={finvizChart}
                      alt={`${t} price chart`}
                      className="h-auto w-full object-contain"
                      onError={() => setChartFailed(true)}
                    />
                  ) : (
                    <div className="px-4 py-8 text-center font-body text-xs text-prophecy-muted">
                      Chart preview unavailable. Use TradingView or Yahoo below.
                    </div>
                  )}
                </div>
              </section>

              <section className="flex flex-wrap gap-2 pb-2">
                <a
                  href={tradingViewChart}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-prophecy-border px-3 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-prophecy-accent hover:border-prophecy-accent"
                >
                  TradingView →
                </a>
                <a
                  href={yahoo}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-prophecy-border px-3 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-prophecy-text hover:border-prophecy-muted"
                >
                  Yahoo Finance →
                </a>
                <a
                  href={finvizQuote}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-prophecy-border px-3 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-prophecy-text hover:border-prophecy-muted"
                >
                  Finviz →
                </a>
              </section>
            </div>
          </div>
      </motion.div>
    </motion.div>
  )
}
