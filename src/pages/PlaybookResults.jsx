import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion'
import { Logo } from '../components/Logo'
import { PositionDetailModal } from '../components/PositionDetailModal'
import { useProphecy } from '../context/ProphecyContext'
import { generateEventPlaybook, generateThesisPlaybook } from '../lib/claude'
import { tickerCountFromMaxWeight } from '../lib/playbookSizing'

const LOADING_LINES = [
  'Analyzing historical analogues...',
  'Building your playbook...',
  'Stress testing positions...',
  'Calibrating market neutrality...',
]

const SECTORS = [
  'Technology',
  'Financials',
  'Energy',
  'Healthcare',
  'Consumer',
  'Industrials',
  'Materials',
  'Utilities',
  'Real Estate',
]

function parseMetricNumber(raw) {
  const s = String(raw)
  const neg = s.trim().startsWith('-')
  const n = parseFloat(s.replace(/[^0-9.]/g, ''))
  if (!Number.isFinite(n)) return { n: 0, neg }
  return { n: neg ? -n : n, neg }
}

function MetricCount({ label, raw, suffix = '' }) {
  const reduce = useReducedMotion()
  const { n } = parseMetricNumber(raw)
  const target = Math.abs(n)
  const [v, setV] = useState(0)

  useEffect(() => {
    if (reduce) return
    let raf
    const start = performance.now()
    const dur = 900
    function tick(now) {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - (1 - t) ** 3
      setV(eased * target)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, reduce])

  const sign = raw.trim().startsWith('-') ? '-' : n < 0 ? '-' : raw.includes('+') ? '+' : ''
  const decimals = suffix === '%' && target < 20 ? 1 : 1
  const display = reduce ? target : v

  return (
    <div className="rounded-lg border border-prophecy-border bg-prophecy-bg p-4 card-prophecy">
      <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
        {label}
      </p>
      <p className="mt-2 font-data text-2xl font-medium tabular-nums text-prophecy-text">
        {sign}
        {display.toFixed(decimals)}
        {suffix}
      </p>
    </div>
  )
}

export function PlaybookResults() {
  const navigate = useNavigate()
  const {
    playbookRequestId,
    playbookLoading,
    playbookError,
    playbook,
    setPlaybook,
    setPlaybookLoading,
    setPlaybookError,
    playbookMode,
    selectedEvent,
    userProbabilities,
    investmentAmount,
    timeHorizon,
    freeformThesis,
    confirmPlaybook,
    startPlaybookGeneration,
    takePlaybookRequestExtra,
    isFreeformFlow,
    maxPositionPct,
    setMaxPositionPct,
  } = useProphecy()

  const [loadingLineIndex, setLoadingLineIndex] = useState(0)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [riskTolerance, setRiskTolerance] = useState(40)
  const [neutralityOn, setNeutralityOn] = useState(true)
  const [sectorExcl, setSectorExcl] = useState(() => new Set())
  const [excludedTickers, setExcludedTickers] = useState([])
  const [tickerInput, setTickerInput] = useState('')
  /** @type {[Record<number, number>, import('react').Dispatch<import('react').SetStateAction<Record<number, number>>>]} */
  const [analogueWeights, setAnalogueWeights] = useState({})
  const [successOpen, setSuccessOpen] = useState(false)
  const [positionDetail, setPositionDetail] = useState(null)

  const sizing = tickerCountFromMaxWeight(maxPositionPct)
  const maxPositionPctRef = useRef(maxPositionPct)
  maxPositionPctRef.current = maxPositionPct

  useEffect(() => {
    if (!playbookLoading) return
    const t = setInterval(() => {
      setLoadingLineIndex((i) => (i + 1) % LOADING_LINES.length)
    }, 1500)
    return () => clearInterval(t)
  }, [playbookLoading])

  useEffect(() => {
    if (playbookRequestId === 0) return undefined
    let cancelled = false

    async function run() {
      const extra = takePlaybookRequestExtra(playbookRequestId)
      try {
        let data
        if (playbookMode === 'freeform') {
          data = await generateThesisPlaybook({
            thesis: freeformThesis,
            investment: investmentAmount,
            horizon: timeHorizon,
            extraUserNotes: extra || undefined,
            maxPositionPct: maxPositionPctRef.current,
          })
        } else {
          if (!selectedEvent) throw new Error('No event selected')
          const lines = selectedEvent.outcomes.map(
            (o, i) =>
              `${o.label}: ${userProbabilities[i] ?? o.market}% vs market ${o.market}%`,
          )
          data = await generateEventPlaybook({
            eventName: selectedEvent.title,
            probabilityLines: lines,
            investment: investmentAmount,
            horizon: timeHorizon,
            extraUserNotes: extra || undefined,
            maxPositionPct: maxPositionPctRef.current,
          })
        }
        if (!cancelled) {
          setPlaybook(data)
          setPlaybookError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setPlaybookError(e instanceof Error ? e.message : 'Request failed')
        }
      } finally {
        if (!cancelled) {
          setPlaybookLoading(false)
        }
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [
    playbookRequestId,
    playbookMode,
    freeformThesis,
    investmentAmount,
    timeHorizon,
    selectedEvent,
    userProbabilities,
    setPlaybook,
    setPlaybookError,
    setPlaybookLoading,
    takePlaybookRequestExtra,
  ])

  useEffect(() => {
    if (playbookRequestId === 0 && !playbookLoading && !playbook) {
      navigate('/', { replace: true })
    }
  }, [playbookRequestId, playbookLoading, playbook, navigate])

  useEffect(() => {
    if (!playbook?.analogues?.length) return
    const next = {}
    playbook.analogues.forEach((a, i) => {
      next[i] = Math.min(10, Math.max(1, Math.round(a.influence_weight ?? 5)))
    })
    setAnalogueWeights(next)
  }, [playbook])

  const sortedAnalogueIndices = useMemo(() => {
    if (!playbook?.analogues) return []
    const n = playbook.analogues.length
    return Array.from({ length: n }, (_, i) => i).sort((ia, ib) => {
      const wa = analogueWeights[ia] ?? playbook.analogues[ia].influence_weight ?? 5
      const wb = analogueWeights[ib] ?? playbook.analogues[ib].influence_weight ?? 5
      return wb - wa
    })
  }, [playbook, analogueWeights])

  const buildRegenNotes = useCallback(() => {
    const parts = []
    const { minTickers, maxTickers, cap } = tickerCountFromMaxWeight(maxPositionPct)
    parts.push(`Risk tolerance slider: ${riskTolerance}% (0 conservative, 100 aggressive).`)
    parts.push(`Market neutrality: ${neutralityOn ? 'ON' : 'OFF'}.`)
    parts.push(
      `Max position size: ${maxPositionPct}% per name — target ${minTickers}–${maxTickers} tickers (concentration cap ${cap}%).`,
    )
    if (sectorExcl.size) {
      parts.push(`Exclude sectors: ${[...sectorExcl].join(', ')}.`)
    }
    if (excludedTickers.length) {
      parts.push(`Exclude tickers: ${excludedTickers.join(', ')}.`)
    }
    const weightLines = (playbook?.analogues ?? []).map((a, i) => {
      const w = analogueWeights[i] ?? a.influence_weight ?? 5
      return `${a.event} (${a.year}): analogue emphasis ${w}/10`
    })
    if (weightLines.length) {
      parts.push(`Historical analogue emphasis (1-10, higher = stress-test more against this episode):\n${weightLines.join('\n')}`)
    }
    return parts.join('\n')
  }, [
    riskTolerance,
    neutralityOn,
    maxPositionPct,
    sectorExcl,
    excludedTickers,
    playbook,
    analogueWeights,
  ])

  const handleRegenerate = () => {
    startPlaybookGeneration(buildRegenNotes())
  }

  const eventTitle = selectedEvent?.title ?? 'Custom thesis'

  const addTicker = () => {
    const t = tickerInput.trim().toUpperCase()
    if (!t || excludedTickers.includes(t)) return
    setExcludedTickers((prev) => [...prev, t])
    setTickerInput('')
  }

  if (playbookLoading) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-prophecy-bg/95 px-6 text-center">
        <Logo pulse className="mb-6 text-base" />
        <div className="relative mb-8 h-1 w-48 overflow-hidden rounded-full bg-prophecy-border">
          <div className="scan-line absolute inset-0 opacity-90" />
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={loadingLineIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="font-body text-sm text-prophecy-muted"
          >
            {LOADING_LINES[loadingLineIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    )
  }

  if (playbookError && !playbook) {
    return (
      <div className="space-y-6 py-10 text-center">
        <Logo />
        <p className="font-body text-sm text-prophecy-short">{playbookError}</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="font-display rounded-lg border border-prophecy-border px-6 py-3 text-xs font-bold uppercase tracking-widest text-prophecy-text"
        >
          Go back
        </button>
      </div>
    )
  }

  if (!playbook) return null

  return (
    <div className="space-y-10 pb-8">
      <header className="space-y-1">
        <Logo />
        <p className="font-body text-xs text-prophecy-muted">Playbook ready</p>
      </header>

      {playbookError && (
        <p className="rounded-lg border border-prophecy-short/40 bg-prophecy-short/10 px-3 py-2 font-body text-xs text-prophecy-short">
          {playbookError}
        </p>
      )}

      <section className="rounded-lg border-l-2 border-prophecy-accent bg-prophecy-surface p-5 card-prophecy">
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.25em] text-prophecy-accent">
          Your edge
        </p>
        <p className="mt-3 font-body text-base leading-relaxed text-prophecy-text">
          {playbook.edge_explanation}
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
            Your playbook
          </h2>
          <span className="rounded-full border border-prophecy-border px-2 py-0.5 font-data text-[10px] uppercase tracking-wide text-prophecy-muted">
            {playbook.positions.length} positions
          </span>
        </div>

        <p className="font-body text-[11px] text-prophecy-muted">
          Tap a row for deeper rationale, playbook context, chart snapshot, and broker
          links.
        </p>
        <div className="overflow-x-auto rounded-lg border border-prophecy-border bg-prophecy-surface card-prophecy">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-prophecy-border text-[10px] uppercase tracking-widest text-prophecy-muted">
                <th className="px-4 py-3 font-display">Ticker</th>
                <th className="px-4 py-3 font-display">Direction</th>
                <th className="px-4 py-3 font-display">Weight</th>
                <th className="px-4 py-3 font-display">Expected move</th>
                <th className="px-4 py-3 font-display">Rationale</th>
              </tr>
            </thead>
            <tbody>
              {playbook.positions.map((p) => (
                <tr
                  key={`${p.ticker}-${p.direction}`}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer border-b border-prophecy-border/60 transition-colors hover:bg-prophecy-bg/80 focus-visible:bg-prophecy-bg/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-prophecy-accent"
                  onClick={() => setPositionDetail(p)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setPositionDetail(p)
                    }
                  }}
                >
                  <td
                    className={`px-4 py-3 font-data font-semibold ${
                      p.direction === 'SHORT'
                        ? 'text-prophecy-short'
                        : 'text-prophecy-long'
                    }`}
                  >
                    {p.ticker}
                  </td>
                  <td className="px-4 py-3 font-data text-prophecy-text">
                    {p.direction}
                  </td>
                  <td className="px-4 py-3 font-data tabular-nums text-prophecy-text">
                    {p.weight}%
                  </td>
                  <td className="px-4 py-3 font-data tabular-nums text-prophecy-text">
                    {p.expected_move}
                  </td>
                  <td className="px-4 py-3 font-body text-prophecy-muted">
                    {p.rationale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
            Historical analogues
          </h2>
          <p className="font-body text-[11px] text-prophecy-muted">
            Sorted by emphasis · {playbook.analogues.length} episodes
          </p>
        </div>
        <div className="max-h-[560px] overflow-y-auto pr-1 md:max-h-none">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortedAnalogueIndices.map((i) => {
              const a = playbook.analogues[i]
              const w = analogueWeights[i] ?? a.influence_weight ?? 5
              return (
                <article
                  key={`${a.event}-${a.year}-${i}`}
                  className="relative rounded-lg border border-prophecy-border bg-prophecy-surface p-4 card-prophecy hover-glow"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 pr-1">
                    <span className="rounded border border-prophecy-border px-2 py-0.5 font-data text-[10px] text-prophecy-muted">
                      {a.year}
                    </span>
                    <span className="font-data text-[10px] uppercase tracking-wide text-prophecy-accent">
                      emphasis {w}/10
                    </span>
                  </div>
                  <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-prophecy-bg">
                    <div
                      className="h-full rounded-full bg-prophecy-accent/80"
                      style={{ width: `${(w / 10) * 100}%` }}
                    />
                  </div>
                  <h3 className="font-display text-sm font-semibold leading-snug text-prophecy-text">
                    {a.event}
                  </h3>
                  <p className="mt-2 font-body text-xs leading-relaxed text-prophecy-muted">
                    {a.similarity}
                  </p>
                  <p className="mt-2 font-body text-xs text-prophecy-text/90">
                    {a.outcome}
                  </p>
                  <div className="mt-3 h-px w-full bg-gradient-to-r from-prophecy-accent/60 to-transparent" />
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
          Risk profile
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <MetricCount
            key={`er-${playbook.risk.expected_return}`}
            label="Expected return"
            raw={playbook.risk.expected_return}
            suffix="%"
          />
          <MetricCount
            key={`dd-${playbook.risk.max_drawdown}`}
            label="Max drawdown"
            raw={playbook.risk.max_drawdown}
            suffix="%"
          />
          <MetricCount
            key={`sh-${playbook.risk.sharpe}`}
            label="Sharpe ratio"
            raw={playbook.risk.sharpe}
          />
          <MetricCount
            key={`mn-${playbook.risk.neutrality_score}`}
            label="Market neutrality"
            raw={playbook.risk.neutrality_score}
            suffix="%"
          />
        </div>
      </section>

      <section className="rounded-lg border border-prophecy-border bg-prophecy-surface card-prophecy">
        <button
          type="button"
          onClick={() => setAdvancedOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-4 text-left"
        >
          <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-text">
            ⚙ Advanced controls
          </span>
          <span className="rounded border border-prophecy-border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-wider text-prophecy-muted">
            For experienced investors
          </span>
        </button>
        <AnimatePresence initial={false}>
          {advancedOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              className="overflow-hidden border-t border-prophecy-border"
            >
              <div className="space-y-6 px-4 py-5">
                <p className="font-body text-xs text-prophecy-muted">
                  Defaults are optimized for retail investors.
                </p>

                <div className="space-y-3">
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                      Analogue emphasis
                    </p>
                    <p className="mt-1 font-body text-[11px] text-prophecy-muted">
                      Higher weight = more stress-testing and narrative weight on that episode.
                      Regenerate applies these to the model.
                    </p>
                  </div>
                  <ul className="max-h-64 space-y-4 overflow-y-auto pr-1">
                    {playbook.analogues.map((a, i) => (
                      <li key={`${a.event}-${i}`} className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-body text-xs text-prophecy-text">
                            {a.event}{' '}
                            <span className="text-prophecy-muted">({a.year})</span>
                          </span>
                          <span className="shrink-0 font-data text-[11px] text-prophecy-accent">
                            {analogueWeights[i] ?? a.influence_weight ?? 5}/10
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={analogueWeights[i] ?? a.influence_weight ?? 5}
                          onChange={(e) => {
                            const v = Number(e.target.value)
                            setAnalogueWeights((prev) => ({ ...prev, [i]: v }))
                          }}
                          aria-label={`Emphasis for ${a.event}`}
                          className="w-full accent-prophecy-accent"
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                    <span>Risk tolerance</span>
                    <span>
                      Conservative ←→ Aggressive ({riskTolerance}%)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={riskTolerance}
                    onChange={(e) => setRiskTolerance(Number(e.target.value))}
                    className="w-full accent-prophecy-accent"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                    Market neutrality
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={neutralityOn}
                    onClick={() => setNeutralityOn((v) => !v)}
                    className={`relative h-7 w-12 rounded-full border border-prophecy-border transition-colors ${
                      neutralityOn ? 'bg-prophecy-accent/20' : 'bg-prophecy-bg'
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-prophecy-accent transition-transform duration-200 ${
                        neutralityOn ? 'translate-x-[22px]' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                    Sector exclusions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SECTORS.map((s) => {
                      const on = sectorExcl.has(s)
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setSectorExcl((prev) => {
                              const next = new Set(prev)
                              if (next.has(s)) next.delete(s)
                              else next.add(s)
                              return next
                            })
                          }}
                          className={`rounded-full border px-3 py-1 font-body text-xs ${
                            on
                              ? 'border-prophecy-accent bg-prophecy-accent/10 text-prophecy-accent'
                              : 'border-prophecy-border text-prophecy-muted'
                          }`}
                        >
                          {s}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                    Excluded tickers
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={tickerInput}
                      onChange={(e) => setTickerInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addTicker()}
                      placeholder="Search ticker…"
                      className="flex-1 rounded-lg border border-prophecy-border bg-prophecy-bg px-3 py-2 font-data text-sm text-prophecy-text outline-none focus:border-prophecy-accent"
                    />
                    <button
                      type="button"
                      onClick={addTicker}
                      className="rounded-lg border border-prophecy-border px-3 py-2 font-display text-[10px] font-bold uppercase tracking-wider text-prophecy-text"
                    >
                      Add
                    </button>
                  </div>
                  {excludedTickers.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {excludedTickers.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            setExcludedTickers((prev) => prev.filter((x) => x !== t))
                          }
                          className="rounded-full border border-prophecy-border bg-prophecy-bg px-2 py-1 font-data text-xs text-prophecy-accent"
                        >
                          {t} ×
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                    <span>Max position size</span>
                    <span>{maxPositionPct}%</span>
                  </div>
                  <p className="font-body text-[11px] leading-relaxed text-prophecy-muted">
                    Lower cap → more tickers needed to deploy capital (
                    <span className="font-data text-prophecy-text">
                      target {sizing.minTickers}–{sizing.maxTickers} names
                    </span>{' '}
                    at ≤{sizing.cap}% each).
                  </p>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={maxPositionPct}
                    onChange={(e) => setMaxPositionPct(Number(e.target.value))}
                    className="w-full accent-prophecy-accent"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="font-display w-full rounded-lg border border-prophecy-accent py-3 text-xs font-bold uppercase tracking-widest text-prophecy-accent"
                >
                  Regenerate with selection
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link
          to={isFreeformFlow ? '/create' : '/event/probabilities'}
          className="flex items-center justify-center rounded-lg border border-prophecy-border py-4 text-center font-display text-xs font-bold uppercase tracking-widest text-prophecy-text"
        >
          Modify
        </Link>
        <button
          type="button"
          onClick={() => {
            confirmPlaybook(playbook)
            setSuccessOpen(true)
          }}
          className="rounded-lg bg-prophecy-accent py-4 font-display text-xs font-bold uppercase tracking-widest text-prophecy-bg"
        >
          Confirm & Invest →
        </button>
      </div>

      <AnimatePresence>
        {successOpen && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-sm rounded-xl border border-prophecy-border bg-prophecy-surface p-8 text-center card-prophecy"
            >
              <div className="mb-4 flex justify-center">
                <Logo />
              </div>
              <p className="font-display text-lg font-semibold text-prophecy-text">
                Playbook activated.
              </p>
              <p className="mt-3 font-body text-sm text-prophecy-muted">
                ${investmentAmount.toLocaleString()} · {eventTitle} ·{' '}
                {playbook.positions.length} positions
              </p>
              <Link
                to="/monitor"
                onClick={() => setSuccessOpen(false)}
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-prophecy-accent py-3 font-display text-xs font-bold uppercase tracking-widest text-prophecy-bg"
              >
                View in Monitor →
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {positionDetail && (
          <PositionDetailModal
            key={`${positionDetail.ticker}-${positionDetail.direction}`}
            position={positionDetail}
            edgeExplanation={playbook.edge_explanation}
            eventLabel={eventTitle}
            timeHorizon={timeHorizon}
            onClose={() => setPositionDetail(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
