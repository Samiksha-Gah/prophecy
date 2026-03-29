import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useProphecy } from '../context/ProphecyContext'
import { adjustProbabilities } from '../lib/probability'

function OutcomeSlider({
  label,
  market,
  value,
  onChange,
}) {
  const mv = useMotionValue(value)
  useEffect(() => {
    mv.set(value)
  }, [value, mv])
  const spring = useSpring(mv, { stiffness: 320, damping: 28 })

  const fillPct = useTransform(spring, (v) => `${Math.min(100, Math.max(0, v))}%`)
  const thumbLeft = useTransform(spring, (v) => `${Math.min(100, Math.max(0, v))}%`)

  const delta = value - market
  const deltaLabel =
    delta === 0
      ? 'At market'
      : `${delta > 0 ? '+' : ''}${delta}% vs market`

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <p className="font-body text-sm font-medium text-prophecy-text">{label}</p>
        <div className="text-right">
          <motion.p
            key={value}
            initial={{ opacity: 0.4, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="font-data text-2xl font-medium tabular-nums text-prophecy-text"
          >
            {value}%
          </motion.p>
          <p
            className={`font-data text-[11px] ${
              delta > 0
                ? 'text-prophecy-long'
                : delta < 0
                  ? 'text-prophecy-short'
                  : 'text-prophecy-muted'
            }`}
          >
            {deltaLabel}
          </p>
        </div>
      </div>

      <div className="relative pt-1">
        <div className="relative h-3 w-full rounded-full bg-prophecy-bg ring-1 ring-prophecy-border">
          <div
            className="pointer-events-none absolute bottom-0 top-0 w-px bg-prophecy-muted/50"
            style={{ left: `${market}%`, transform: 'translateX(-50%)' }}
            aria-hidden
          />
          <motion.div
            className="absolute bottom-0 left-0 top-0 rounded-full bg-prophecy-accent/35"
            style={{ width: fillPct }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 z-10 h-3 w-full cursor-pointer opacity-0"
        />
        <motion.div
          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-prophecy-bg bg-prophecy-accent shadow-prophecy-hover"
          style={{ left: thumbLeft }}
        />
        <p className="mt-2 font-data text-[11px] text-prophecy-muted">
          Market: {market}%
        </p>
      </div>
    </div>
  )
}

export function ProbabilitySliders() {
  const navigate = useNavigate()
  const {
    selectedEvent,
    userProbabilities,
    setUserProbabilities,
    setPlaybookMode,
    startPlaybookGeneration,
  } = useProphecy()

  useEffect(() => {
    if (!selectedEvent) {
      navigate('/', { replace: true })
    }
  }, [selectedEvent, navigate])

  const outcomes = selectedEvent?.outcomes ?? []
  const values =
    userProbabilities.length === outcomes.length
      ? userProbabilities
      : outcomes.map((o) => o.market)

  if (!selectedEvent) return null

  const total = values.reduce((a, b) => a + b, 0)
  const valid = total === 100

  const onSlide = (index, raw) => {
    const base =
      userProbabilities.length === outcomes.length
        ? userProbabilities
        : outcomes.map((o) => o.market)
    const next = adjustProbabilities(base, index, raw)
    setUserProbabilities(next)
  }

  const onGenerate = () => {
    setPlaybookMode('event')
    startPlaybookGeneration()
    navigate('/playbook/results')
  }

  return (
    <div className="space-y-8">
      <Link
        to="/event/setup"
        className="inline-flex items-center gap-2 font-body text-sm text-prophecy-muted hover:text-prophecy-text"
      >
        <span aria-hidden>←</span> Back
      </Link>

      <header className="space-y-2">
        <h1 className="font-display text-xl font-semibold uppercase tracking-[0.12em] text-prophecy-text">
          Set your probabilities
        </h1>
        <p className="font-body text-sm text-prophecy-muted">
          Gray markers show current market consensus. Drag to express your view.
        </p>
      </header>

      <div className="space-y-8 rounded-lg border border-prophecy-border bg-prophecy-surface p-5 card-prophecy">
        {outcomes.map((o, i) => (
          <OutcomeSlider
            key={o.id}
            label={o.label}
            market={o.market}
            value={values[i] ?? o.market}
            onChange={(n) => onSlide(i, n)}
          />
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-prophecy-border bg-prophecy-bg px-4 py-3">
        <span className="font-display text-xs font-semibold uppercase tracking-widest text-prophecy-muted">
          Total
        </span>
        <div className="flex items-center gap-2">
          {!valid && (
            <span className="text-prophecy-short" aria-hidden>
              ⚠
            </span>
          )}
          <span
            className={`font-data text-sm font-medium tabular-nums ${
              valid ? 'text-prophecy-accent' : 'text-prophecy-short'
            }`}
          >
            {total}%
          </span>
          {valid ? (
            <span className="text-prophecy-accent">✓</span>
          ) : (
            <span className="font-body text-xs text-prophecy-short">
              Must equal 100%
            </span>
          )}
        </div>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={onGenerate}
        disabled={!valid}
        className="font-display w-full rounded-lg bg-prophecy-accent py-4 text-sm font-bold uppercase tracking-[0.2em] text-prophecy-bg disabled:cursor-not-allowed disabled:opacity-40"
      >
        Generate Playbook →
      </motion.button>
    </div>
  )
}
