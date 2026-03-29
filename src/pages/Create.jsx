import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CREATE_EXAMPLE_THESIS } from '../data/events'
import { useProphecy } from '../context/ProphecyContext'

export function Create() {
  const navigate = useNavigate()
  const {
    freeformThesis,
    setFreeformThesis,
    setPlaybookMode,
    beginFreeformFlow,
    startPlaybookGeneration,
    timeHorizon,
    setTimeHorizon,
  } = useProphecy()
  const [text, setText] = useState(freeformThesis)

  const onSubmit = () => {
    const thesis = text.trim()
    if (!thesis) return
    const h = timeHorizon.trim() || 'Not specified'
    setTimeHorizon(h)
    setFreeformThesis(thesis)
    beginFreeformFlow()
    setPlaybookMode('freeform')
    startPlaybookGeneration()
    navigate('/playbook/results')
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-xl font-semibold uppercase tracking-[0.12em] text-prophecy-text">
          Create your own playbook
        </h1>
        <p className="font-body text-sm text-prophecy-muted">
          Describe any theme, thesis, or event in plain English.
        </p>
      </header>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setText(CREATE_EXAMPLE_THESIS)}
            className="rounded-full border border-prophecy-border px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-wider text-prophecy-muted hover:border-prophecy-accent hover:text-prophecy-accent"
          >
            Use example
          </button>
        </div>
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            aria-label="Thesis"
            className="caret-prophecy-accent w-full resize-y rounded-lg border border-prophecy-border bg-prophecy-surface p-4 font-data text-sm leading-relaxed text-prophecy-text outline-none ring-prophecy-accent/20 focus:border-prophecy-accent focus:ring-2"
          />
          {!text.trim() && (
            <p className="pointer-events-none absolute left-4 top-4 font-data text-sm text-prophecy-muted/35">
              {CREATE_EXAMPLE_THESIS}
            </p>
          )}
        </div>
      </div>

      <section className="space-y-2">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
          Time horizon
        </p>
        <p className="font-body text-[11px] text-prophecy-muted">
          Any phrasing you want — not limited to presets.
        </p>
        <textarea
          rows={2}
          value={timeHorizon}
          onChange={(e) => setTimeHorizon(e.target.value)}
          placeholder="e.g. 8 weeks, through earnings season, until Fed dot plot updates…"
          aria-label="Time horizon"
          className="w-full resize-y rounded-lg border border-prophecy-border bg-prophecy-surface px-4 py-3 font-body text-sm text-prophecy-text outline-none ring-prophecy-accent/20 placeholder:text-prophecy-muted focus:border-prophecy-accent focus:ring-2"
        />
      </section>

      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={onSubmit}
        className="font-display w-full rounded-lg bg-prophecy-accent py-4 text-sm font-bold uppercase tracking-[0.2em] text-prophecy-bg"
      >
        Build Playbook →
      </motion.button>
    </div>
  )
}
