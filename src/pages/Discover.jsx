import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Logo } from '../components/Logo'
import { TRENDING_EVENTS, EXTENDED_EVENTS, ALL_EVENTS_COUNT } from '../data/events'
import { useProphecy } from '../context/ProphecyContext'

function sentimentDot(sentiment) {
  if (sentiment === 'BULLISH') return 'bg-prophecy-long'
  if (sentiment === 'BEARISH') return 'bg-prophecy-short'
  return 'bg-prophecy-muted'
}

export function Discover() {
  const { beginEventFlow } = useProphecy()
  const [showAll, setShowAll] = useState(false)

  const list = showAll ? EXTENDED_EVENTS : TRENDING_EVENTS

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <Logo />
        <h1 className="font-display text-2xl font-semibold tracking-tight text-prophecy-text md:text-3xl">
          Right thesis. Right time.
        </h1>
        <p className="font-body text-xs text-prophecy-muted">March 29, 2026</p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-prophecy-muted">
          {showAll ? 'All events' : 'Top 3 Trending Events'}
        </h2>

        <div className="space-y-4">
          {list.map((ev) => (
            <article
              key={ev.id}
              className="card-prophecy hover-glow rounded-lg border border-prophecy-border bg-prophecy-surface p-5 transition-shadow"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-prophecy-accent/40 px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-widest text-prophecy-accent">
                  {ev.category}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold leading-snug text-prophecy-text">
                {ev.title}
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-prophecy-muted">
                {ev.description}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-prophecy-border pt-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${sentimentDot(ev.sentiment)}`}
                    aria-hidden
                  />
                  <span className="font-data text-xs uppercase tracking-wide text-prophecy-text">
                    {ev.sentiment}
                  </span>
                </div>
                <Link
                  to="/event/setup"
                  onClick={() => beginEventFlow(ev)}
                  className="font-display text-xs font-bold uppercase tracking-widest text-prophecy-accent"
                >
                  Build Playbook →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="font-body text-xs text-prophecy-muted underline-offset-4 hover:text-prophecy-text hover:underline"
        >
          {showAll
            ? 'Show trending only'
            : `View all ${ALL_EVENTS_COUNT} events →`}
        </button>
      </div>
    </div>
  )
}
