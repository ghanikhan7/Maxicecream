import { ArrowRight, Check, Clock, MapPin, Phone, Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'
import { deliveryAreas } from '@/data/deliveryAreas'
import { DemoBanner } from '@/components/ui/DemoBanner'

export default function OutletsPage() {
  const outlets = useCatalogStore((s) => s.outlets)
  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const selectedAreaId = useCartStore((s) => s.selectedAreaId)
  const setOutlet = useCartStore((s) => s.setOutlet)
  const setArea = useCartStore((s) => s.setArea)
  const toast = useUIStore((s) => s.toast)
  const navigate = useNavigate()

  const [query, setQuery] = useState('')

  const filteredOutlets = outlets.filter((o) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      o.name.toLowerCase().includes(q) ||
      o.locality.toLowerCase().includes(q) ||
      (o.address ?? '').toLowerCase().includes(q)
    )
  })

  const selectAndShop = (outletId: string, locality: string) => {
    setOutlet(outletId)
    toast(`Ordering from ${locality}`)
    navigate('/products')
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
            Hyderabad Outlets
          </p>
          <h1 className="font-display-title mt-1 text-cocoa-950">
            Outlets &amp; Service Areas
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-cocoa-600">
            Verified outlet listings across Hyderabad. Missing street details, operating hours, phone numbers, coordinates and delivery coverage are marked &ldquo;To be confirmed&rdquo;.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 rounded-2xl border border-cocoa-200 bg-white px-3.5 py-2.5 md:w-80">
          <Search className="size-4 text-cocoa-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter outlets by area..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <DemoBanner title="Location Coverage Notice" tone="ivory">
        Delivery radius, outlet timings and direct contact numbers are not invented and will be confirmed by the Max Ice Cream team prior to production launch.
      </DemoBanner>

      {/* Outlet Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {filteredOutlets.map((o) => {
          const isSelected = o.id === selectedOutletId
          const isPaused = o.status === 'paused'
          return (
            <article
              key={o.id}
              className={`flex flex-col rounded-3xl border bg-white p-5 shadow-soft transition ${
                isSelected ? 'border-berry-500 ring-2 ring-berry-500/15' : 'border-cocoa-950/10'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold tracking-wide text-berry-600 uppercase">
                    {o.locality} · {o.city}
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold text-cocoa-950">{o.name}</h2>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                    isPaused
                      ? 'bg-ivory-200 text-cocoa-600'
                      : 'bg-pistachio-50 text-pistachio-600'
                  }`}
                >
                  {isPaused ? 'Paused in Demo' : 'Active'}
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-cocoa-600">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
                  <span>
                    {o.address ?? (
                      <span className="font-semibold text-cocoa-800">
                        {o.addressNote ?? 'Address to be confirmed'}
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-cocoa-400" />
                  <span>
                    Operating hours: <strong>{o.operatingHours ?? 'To be confirmed'}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-cocoa-400" />
                  <span>
                    Phone: <strong>{o.phone ?? 'To be confirmed'}</strong> · Coordinates:{' '}
                    <strong>{o.coordinates ? `${o.coordinates.lat}, ${o.coordinates.lng}` : 'To be confirmed'}</strong>
                  </span>
                </div>
              </div>

              {o.notes && (
                <p className="mt-3 rounded-xl bg-ivory-100 px-3 py-2 text-xs text-cocoa-600">
                  {o.notes}
                </p>
              )}

              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
                <button
                  type="button"
                  disabled={isPaused}
                  onClick={() => selectAndShop(o.id, o.locality)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                    isSelected
                      ? 'bg-berry-500 text-white'
                      : 'bg-cocoa-950 text-ivory-100 hover:bg-berry-600'
                  } ${isPaused ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                  {isSelected ? (
                    <>
                      <Check className="size-4" /> Selected — Browse Menu
                    </>
                  ) : (
                    <>
                      Order from this Outlet <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </div>
            </article>
          )
        })}
      </section>

      {/* Delivery Areas Mapping */}
      <section className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-cocoa-950/5">
        <h2 className="font-display text-xl font-bold text-cocoa-950">
          Hyderabad Service Areas (Coverage Pending Confirmation)
        </h2>
        <p className="mt-1 text-xs text-cocoa-600">
          Pick your neighborhood to pre-select the nearest Max Ice Cream outlet for this demo.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {deliveryAreas.map((area) => {
            const active = area.id === selectedAreaId
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  setArea(area.id, area.primaryOutletId)
                  toast(`Service area set: ${area.name}`)
                }}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-berry-500 bg-berry-50/70'
                    : 'border-cocoa-950/10 bg-ivory-100/70 hover:border-cocoa-400'
                }`}
              >
                <p className="text-[11px] font-bold text-berry-600 uppercase">{area.zone}</p>
                <p className="mt-0.5 text-sm font-extrabold text-cocoa-950">{area.name}</p>
                <p className="mt-1.5 text-[11px] text-cocoa-600">{area.note}</p>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
