export function Logo({ className = '', pulse = false }) {
  return (
    <div
      className={`font-display tracking-[0.35em] text-sm font-semibold uppercase text-prophecy-text ${pulse ? 'pulse-soft inline-block' : ''} ${className}`}
    >
      <span className="text-prophecy-accent">◈</span>{' '}
      <span className="text-prophecy-text">PROPHECY</span>
    </div>
  )
}
