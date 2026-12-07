import { Check, MapPin, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'

export function OutletSelectorModal() {
  const open = useUIStore((s) => s.outletModalOpen)
  const setOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const outlets = useCatalogStore((s) => s.outlets)
  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const setOutlet = useCartStore((s) => s.setOutlet)

  const [query, setQuery] = useState('')

  const filtered = outlets.filter((o) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      o.name.toLowerCase().includes(q) ||
      o.locality.toLowerCase().includes(q) ||
      (o.address ?? '').toLowerCase().includes(q)
    )
  })

  const choose = (id: string, name: string) => {
    setOutlet(id)
    setOpen(false)
    toast(`Selected outlet: ${name}`)
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Select Max Ice Cream Outlet"
      subtitle="8 researched Hyderabad locations — hours and coverage to be confirmed"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-xl border border-cocoa-200 bg-white px-3 py-2.5">
          <Search className="size-4 text-cocoa-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by Hyderabad locality (e.g., Narayanguda, Saidabad)..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <ul className="space-y-2.5">
          {filtered.map((o) => {
            const active = o.id === selectedOutletId
            const paused = o.status === 'paused'
            return (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={paused}
                  onClick={() => choose(o.id, o.locality)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-berry-500 bg-berry-50/70'
                      : 'border-cocoa-950/10 bg-white hover:border-cocoa-400'
                  } ${paused ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <span
                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl ${
                      active ? 'bg-berry-500 text-white' : 'bg-ivory-200 text-cocoa-800'
                    }`}
                  >
                    <MapPin className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-cocoa-950">{o.name}</span>
                      {paused && (
                        <span className="rounded-full bg-ivory-200 px-2 py-0.5 text-[10px] font-bold text-cocoa-600">
                          Paused in Demo
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-cocoa-600">
                      {o.address ?? o.addressNote ?? 'Address to be confirmed'}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-cocoa-400">
                      Hours: {o.operatingHours ?? 'To be confirmed'} · Coverage:{' '}
                      {o.deliveryCoverage ?? 'To be confirmed'}
                    </p>
                  </div>
                  {active && <Check className="mt-1 size-5 shrink-0 text-berry-600" />}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center justify-between border-t border-cocoa-950/10 pt-3 text-xs">
          <span className="text-cocoa-600">Need full outlet directory &amp; service areas?</span>
          <Link
            to="/outlets"
            onClick={() => setOpen(false)}
            className="font-bold text-berry-600 hover:underline"
          >
            View All 8 Outlets →
          </Link>
        </div>
      </div>
    </Modal>
  )
}
