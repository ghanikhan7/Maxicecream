import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

interface DemoBannerProps {
  title: string
  children: ReactNode
  tone?: 'ivory' | 'saffron' | 'berry'
}

const toneStyles = {
  ivory: 'border-cocoa-200 bg-ivory-200/70 text-cocoa-800',
  saffron: 'border-saffron-400/40 bg-saffron-100 text-cocoa-950',
  berry: 'border-berry-500/25 bg-berry-50 text-berry-700',
}

export function DemoBanner({ title, children, tone = 'saffron' }: DemoBannerProps) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${toneStyles[tone]}`}
    >
      <Info className="mt-0.5 size-4 shrink-0" />
      <div>
        <span className="font-bold">{title}: </span>
        <span>{children}</span>
      </div>
    </div>
  )
}
