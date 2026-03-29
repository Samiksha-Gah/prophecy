import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useProphecy } from '../context/ProphecyContext'

const MOCK_PLAYBOOKS = [
  {
    id: 'mock-fed-pivot',
    title: 'Fed Pivot Trade',
    status: 'ACTIVE',
    pnlAbs: 312,
    pnlPct: 6.2,
    positions: 6,
    horizon: '1 month',
    created: 'Mar 15, 2026',
    detail: null,
  },
  {
    id: 'mock-tariff-hedge',
    title: 'US-China Tech Tariff Hedge',
    status: 'CLOSED',
    pnlAbs: 89,
    pnlPct: 1.8,
    positions: 7,
    horizon: '3 week',
    created: 'Feb 28, 2026',
    detail: null,
  },
]

function StatusDot({ status }) {
  const active = status === 'ACTIVE'
  return (
    <span
      className={`h-2 w-2 rounded-full ${active ? 'bg-prophecy-long' : 'bg-prophecy-muted'}`}
      aria-hidden
    />
  )
}

export function Monitor() {
  const { livePlaybooks } = useProphecy()
  const [expanded, setExpanded] = useState(() => new Set())

  const rows = useMemo(
    () => [...livePlaybooks, ...MOCK_PLAYBOOKS],
    [livePlaybooks],
  )

  const toggle = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (rows.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="font-body text-sm text-prophecy-muted">
          No playbooks yet. Go discover an event to get started.
        </p>
        <Link
          to="/"
          className="font-display text-xs font-bold uppercase tracking-widest text-prophecy-accent"
        >
          Discover →
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-xl font-semibold uppercase tracking-[0.12em] text-prophecy-text">
          Your playbooks
        </h1>
      </header>

      <div className="space-y-4">
        {rows.map((pb) => {
          const open = expanded.has(pb.id)
          const detail = pb.detail

          return (
            <article
              key={pb.id}
              className="cursor-pointer rounded-lg border border-prophecy-border bg-prophecy-surface p-5 card-prophecy transition-shadow hover-glow"
              onClick={() => toggle(pb.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggle(pb.id)
                }
              }}
              role="button"
              tabIndex={0}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-prophecy-text">
                    {pb.title}
                  </h2>
                  <p className="mt-1 font-body text-xs text-prophecy-muted">
                    {pb.created}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusDot status={pb.status} />
                  <span className="font-data text-xs uppercase tracking-wide text-prophecy-text">
                    {pb.status}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-prophecy-border pt-4">
                <div>
                  <p
                    className={`font-data text-lg font-medium tabular-nums ${
                      pb.pnlAbs >= 0 ? 'text-prophecy-long' : 'text-prophecy-short'
                    }`}
                  >
                    {pb.pnlAbs >= 0 ? '+' : ''}${Math.abs(pb.pnlAbs).toLocaleString()} (
                    {pb.pnlPct >= 0 ? '+' : ''}
                    {pb.pnlPct}%)
                  </p>
                  <p className="mt-1 font-body text-xs text-prophecy-muted">
                    {pb.positions} positions · {pb.horizon} horizon
                  </p>
                </div>
                <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-muted">
                  {open ? 'Hide' : 'Expand'}
                </span>
              </div>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 32 }}
                    className="overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mt-4 border-t border-prophecy-border pt-4">
                      {detail ? (
                        <div className="space-y-3 font-body text-xs text-prophecy-muted">
                          <p>{detail.edge_explanation}</p>
                          <ul className="space-y-1 font-data text-prophecy-text">
                            {detail.positions.map((p) => (
                              <li key={`${p.ticker}-${p.direction}`}>
                                {p.ticker} {p.direction} {p.weight}%
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="font-body text-xs text-prophecy-muted">
                          Full playbook detail available in Prophecy terminal export.
                          This is a demo snapshot.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          )
        })}
      </div>
    </div>
  )
}
