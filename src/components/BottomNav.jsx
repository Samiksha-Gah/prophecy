import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

const tabs = [
  { to: '/', label: 'Discover', icon: '◎' },
  { to: '/create', label: 'Create', icon: '+' },
  { to: '/monitor', label: 'Monitor', icon: '▦' },
]

export function BottomNav() {
  const { pathname } = useLocation()

  const isDiscoverActive =
    pathname === '/' ||
    pathname.startsWith('/event') ||
    pathname.startsWith('/playbook')

  return (
    <nav
      className="glass-nav fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-2 py-2 shadow-prophecy-card"
      aria-label="Primary"
    >
      <div className="flex items-center gap-1 sm:gap-2">
        {tabs.map((tab) => {
          const discover = tab.to === '/'
          const active = discover ? isDiscoverActive : pathname.startsWith(tab.to)

          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className="relative rounded-full px-4 py-2 sm:px-6 sm:py-2.5"
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-prophecy-surface ring-1 ring-prophecy-accent/25"
                  style={{ boxShadow: '0 0 12px rgba(79,255,176,0.12)' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative flex items-center gap-2">
                <span
                  className={`font-data text-base transition-colors duration-200 ${
                    active ? 'text-prophecy-accent' : 'text-prophecy-muted'
                  }`}
                >
                  {tab.icon}
                </span>
                <span
                  className={`font-display text-xs font-semibold uppercase tracking-wider transition-colors duration-200 ${
                    active ? 'text-prophecy-accent' : 'text-prophecy-muted'
                  }`}
                >
                  {tab.label}
                </span>
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
