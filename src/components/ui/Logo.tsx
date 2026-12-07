import { Link } from 'react-router-dom'

interface LogoProps {
  light?: boolean
  compact?: boolean
  to?: string
}

export function Logo({ light = false, compact = false, to = '/' }: LogoProps) {
  return (
    <Link to={to} aria-label="Max Ice Cream home" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
      <span className="grid size-9 place-items-center rounded-2xl bg-cocoa-950 shadow-soft ring-1 ring-white/10 transition-transform duration-300 group-hover:-rotate-6 sm:size-10">
        <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
          <path d="M10.5 15.5 16 28l5.5-12.5Z" fill="#E9A825" />
          <path d="M12 18h8M13 21h6" stroke="#B67809" strokeWidth="1" />
          <circle cx="16" cy="11.5" r="6.5" fill="#C83254" />
          <circle cx="13.5" cy="9.5" r="1.6" fill="#FCF8F2" opacity="0.7" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span
            className={`block font-display text-lg font-bold tracking-tight sm:text-[1.25rem] ${
              light ? 'text-ivory-100' : 'text-cocoa-950'
            }`}
          >
            Max Ice Cream
          </span>
          <span
            className={`mt-0.5 block text-[0.6rem] font-bold tracking-[0.24em] uppercase ${
              light ? 'text-saffron-400' : 'text-berry-600'
            }`}
          >
            Hyderabad Demo
          </span>
        </span>
      )}
    </Link>
  )
}
