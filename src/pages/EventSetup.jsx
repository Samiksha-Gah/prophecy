import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useProphecy } from '../context/ProphecyContext'

const AMOUNTS = [500, 1000, 5000, 10000]
const HORIZONS = ['1 Week', '1 Month', '3 Months', '6 Months']

export function EventSetup() {
  const navigate = useNavigate()
  const {
    selectedEvent,
    investmentAmount,
    setInvestmentAmount,
    customAmountInput,
    setCustomAmountInput,
    timeHorizon,
    setTimeHorizon,
  } = useProphecy()

  useEffect(() => {
    if (!selectedEvent) {
      navigate('/', { replace: true })
    }
  }, [selectedEvent, navigate])

  if (!selectedEvent) return null

  const chipActive = (n) => investmentAmount === n && !customAmountInput

  const onCustomChange = (raw) => {
    setCustomAmountInput(raw)
    const num = Number(String(raw).replace(/[^0-9]/g, ''))
    if (Number.isFinite(num) && num > 0) {
      setInvestmentAmount(num)
    }
  }

  const selectPreset = (n) => {
    setInvestmentAmount(n)
    setCustomAmountInput('')
  }

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 font-body text-sm text-prophecy-muted hover:text-prophecy-text"
        aria-label="Back"
      >
        <span aria-hidden>←</span> Back
      </Link>

      <header className="space-y-3">
        <span className="inline-block rounded-full border border-prophecy-accent/40 px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-accent">
          {selectedEvent.category}
        </span>
        <h1 className="font-display text-2xl font-semibold text-prophecy-text">
          {selectedEvent.title}
        </h1>
        <p className="font-body text-sm leading-relaxed text-prophecy-muted">
          {selectedEvent.context}
        </p>
      </header>

      <div className="h-px w-full bg-prophecy-border" />

      <section className="space-y-3">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
          How much do you want to invest?
        </p>
        <div className="flex flex-wrap gap-2">
          {AMOUNTS.map((n) => (
            <motion.button
              key={n}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => selectPreset(n)}
              className={`rounded-full border px-4 py-2 font-data text-sm transition-colors ${
                chipActive(n)
                  ? 'border-prophecy-accent bg-prophecy-accent/10 text-prophecy-accent'
                  : 'border-prophecy-border text-prophecy-muted hover:border-prophecy-muted'
              }`}
            >
              ${n.toLocaleString()}
            </motion.button>
          ))}
        </div>
        <div>
          <label htmlFor="custom-amt" className="sr-only">
            Custom amount
          </label>
          <input
            id="custom-amt"
            inputMode="numeric"
            placeholder="Custom amount"
            value={customAmountInput}
            onChange={(e) => onCustomChange(e.target.value)}
            className="mt-2 w-full rounded-lg border border-prophecy-border bg-prophecy-bg px-4 py-3 font-data text-sm text-prophecy-text outline-none ring-prophecy-accent/30 placeholder:text-prophecy-muted focus:border-prophecy-accent focus:ring-2"
          />
        </div>
      </section>

      <section className="space-y-3">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
          Time horizon
        </p>
        <p className="font-body text-[11px] text-prophecy-muted">
          Type anything — presets only fill the field. Examples: through the next CPI,
          6 weeks, until OPEX Friday, Q3 2026.
        </p>
        <div className="flex flex-wrap gap-2">
          {HORIZONS.map((h) => (
            <motion.button
              key={h}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setTimeHorizon(h)}
              className={`rounded-full border px-4 py-2 font-body text-sm transition-colors ${
                timeHorizon.trim() === h
                  ? 'border-prophecy-accent bg-prophecy-accent/10 text-prophecy-accent'
                  : 'border-prophecy-border text-prophecy-muted hover:border-prophecy-muted'
              }`}
            >
              {h}
            </motion.button>
          ))}
        </div>
        <label htmlFor="horizon-custom" className="sr-only">
          Custom time horizon
        </label>
        <textarea
          id="horizon-custom"
          rows={2}
          value={timeHorizon}
          onChange={(e) => setTimeHorizon(e.target.value)}
          placeholder="Describe your horizon in your own words…"
          className="w-full resize-y rounded-lg border border-prophecy-border bg-prophecy-bg px-4 py-3 font-body text-sm leading-relaxed text-prophecy-text outline-none ring-prophecy-accent/20 placeholder:text-prophecy-muted focus:border-prophecy-accent focus:ring-2"
        />
      </section>

      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={() => {
          const h = timeHorizon.trim() || 'Not specified'
          setTimeHorizon(h)
          navigate('/event/probabilities')
        }}
        className="font-display w-full rounded-lg bg-prophecy-accent py-4 text-sm font-bold uppercase tracking-[0.2em] text-prophecy-bg"
      >
        Continue →
      </motion.button>
    </div>
  )
}
