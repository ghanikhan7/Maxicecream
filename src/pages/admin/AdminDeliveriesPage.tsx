import { Bike, Check, ExternalLink, MapPin, Package, Phone, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { useUIStore } from '@/store/uiStore'
import { DeliveryTrackingMap } from '@/components/map/DeliveryTrackingMap'
import { DemoBanner } from '@/components/ui/DemoBanner'
import { formatCurrency } from '@/utils/format'

export default function AdminDeliveriesPage() {
  const orders = useOrderStore((s) => s.orders)
  const deliveryPersons = useOrderStore((s) => s.deliveryPersons)
  const assignDeliveryPerson = useOrderStore((s) => s.assignDeliveryPerson)
  const dispatchOrder = useOrderStore((s) => s.dispatchOrder)
  const markDelivered = useOrderStore((s) => s.markDelivered)
  const toggleRiderAvailability = useOrderStore((s) => s.toggleRiderAvailability)
  const toast = useUIStore((s) => s.toast)

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [pendingRiders, setPendingRiders] = useState<Record<string, string>>({})

  const waitingOrders = orders.filter((o) => o.status === 'packed')
  const outOrders = orders.filter((o) => o.status === 'out-for-delivery')
  const completedCount = orders.filter((o) => o.status === 'delivered').length
  const availableRiders = deliveryPersons.filter((r) => r.available)

  const mapOrders = [...outOrders, ...waitingOrders]

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Delivery Management
        </p>
        <h1 className="font-display-title text-cocoa-950">Dispatch &amp; Delivery Riders</h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Assign delivery partners to packed orders, track active demo deliveries on the map, and complete deliveries.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Waiting for Dispatch</p>
          <p className="mt-1 font-display text-2xl font-bold text-cocoa-950">{waitingOrders.length}</p>
          <p className="text-[11px] text-cocoa-400">Packed &amp; ready for rider</p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Out for Delivery</p>
          <p className="mt-1 font-display text-2xl font-bold text-berry-600">{outOrders.length}</p>
          <p className="text-[11px] text-cocoa-400">Active on demo map</p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Available Demo Riders</p>
          <p className="mt-1 font-display text-2xl font-bold text-pistachio-600">
            {availableRiders.length} / {deliveryPersons.length}
          </p>
          <p className="text-[11px] text-cocoa-400">Across Hyderabad zones</p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Completed Deliveries</p>
          <p className="mt-1 font-display text-2xl font-bold text-cocoa-950">{completedCount}</p>
          <p className="text-[11px] text-cocoa-400">In current demo dataset</p>
        </div>
      </div>

      <DemoBanner title="Simulated Delivery Map" tone="ivory">
        Markers below show approximate Hyderabad locality routes for active demo deliveries. Selecting a marker highlights that order.
      </DemoBanner>

      {/* Fleet Map */}
      <section className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-cocoa-950">
            Active Demo Deliveries Map ({mapOrders.length})
          </h2>
          {selectedOrderId && (
            <Link
              to={`/track/${selectedOrderId}`}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-berry-600 hover:underline"
            >
              Open Customer Map for {selectedOrderId} <ExternalLink className="size-3.5" />
            </Link>
          )}
        </div>
        <DeliveryTrackingMap
          mode="fleet"
          orders={mapOrders}
          selectedOrderId={selectedOrderId}
          onSelectOrder={(id) => setSelectedOrderId(id)}
          heightClass="h-80"
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Waiting for Delivery (Packed) */}
        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-cocoa-950">
            <Package className="size-4 text-saffron-500" />
            Waiting for Delivery ({waitingOrders.length})
          </h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Orders packed and ready for a delivery person.
          </p>

          {waitingOrders.length === 0 ? (
            <p className="rounded-2xl bg-ivory-100 p-4 text-xs text-cocoa-600">
              No packed orders waiting right now. Mark an order as Packed in Admin → Orders to dispatch it here.
            </p>
          ) : (
            <div className="space-y-3">
              {waitingOrders.map((o) => {
                const chosenRider =
                  pendingRiders[o.id] ?? o.deliveryPersonId ?? availableRiders[0]?.id ?? deliveryPersons[0]?.id
                return (
                  <div
                    key={o.id}
                    className="space-y-3 rounded-2xl border border-cocoa-950/10 bg-ivory-100/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-cocoa-950">{o.id}</p>
                        <p className="text-xs font-semibold text-cocoa-800">{o.customerName}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-cocoa-600">
                          <MapPin className="size-3 text-berry-500" /> {o.deliveryAddress}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-cocoa-950">
                        {o.totalAmount !== null ? formatCurrency(o.totalAmount) : 'TBC'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={chosenRider}
                        aria-label={`Select rider for ${o.id}`}
                        onChange={(e) =>
                          setPendingRiders((prev) => ({ ...prev, [o.id]: e.target.value }))
                        }
                        className="flex-1 rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-xs font-bold outline-none"
                      >
                        {deliveryPersons.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name} ({r.available ? 'Available' : 'Busy'})
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          dispatchOrder(o.id, chosenRider)
                          setSelectedOrderId(o.id)
                          toast(`${o.id} dispatched with delivery partner`)
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-berry-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
                      >
                        <Truck className="size-3.5" /> Assign &amp; Dispatch
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Out for Delivery */}
        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-cocoa-950">
            <Bike className="size-4 text-berry-500" />
            Out for Delivery ({outOrders.length})
          </h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Reassign delivery person or complete delivery.
          </p>

          {outOrders.length === 0 ? (
            <p className="rounded-2xl bg-ivory-100 p-4 text-xs text-cocoa-600">
              No active deliveries on the road right now.
            </p>
          ) : (
            <div className="space-y-3">
              {outOrders.map((o) => {
                const rider = deliveryPersons.find((r) => r.id === o.deliveryPersonId)
                return (
                  <div
                    key={o.id}
                    className={`space-y-3 rounded-2xl border p-4 transition ${
                      selectedOrderId === o.id
                        ? 'border-berry-500 bg-berry-50/40'
                        : 'border-cocoa-950/10 bg-ivory-100/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-cocoa-950">{o.id}</p>
                        <p className="text-xs font-semibold text-cocoa-800">{o.customerName}</p>
                        <p className="text-[11px] text-cocoa-600">{o.deliveryAddress}</p>
                        <p className="mt-1 text-[11px] font-bold text-berry-600">
                          Assigned: {rider?.name ?? 'Unassigned'} · {Math.round(o.routeProgress * 100)}% route
                        </p>
                      </div>
                      <Link
                        to={`/track/${o.id}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-bold text-cocoa-800 ring-1 ring-cocoa-200 hover:bg-cocoa-950 hover:text-white"
                      >
                        Customer Map <ExternalLink className="size-3" />
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={o.deliveryPersonId ?? ''}
                        aria-label={`Reassign rider for ${o.id}`}
                        onChange={(e) => {
                          if (!e.target.value) return
                          assignDeliveryPerson(o.id, e.target.value)
                          toast(`Reassigned rider for ${o.id}`)
                        }}
                        className="flex-1 rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-xs font-bold outline-none"
                      >
                        {deliveryPersons.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          markDelivered(o.id)
                          toast(`${o.id} marked Delivered`)
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-pistachio-600 px-4 py-2 text-xs font-extrabold text-white hover:opacity-90"
                      >
                        <Check className="size-3.5" /> Complete Delivery
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Demo Delivery Team Roster */}
      <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
        <h2 className="text-base font-extrabold text-cocoa-950">Demo Delivery Persons</h2>
        <p className="mb-4 text-xs text-cocoa-600">
          Toggle rider availability for dispatch assignment.
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {deliveryPersons.map((rider) => {
            const activeDeliveries = outOrders.filter((o) => o.deliveryPersonId === rider.id)
            return (
              <div
                key={rider.id}
                className="flex flex-col rounded-2xl border border-cocoa-950/10 bg-ivory-100/70 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-cocoa-950 text-saffron-400">
                    <Bike className="size-4" />
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      rider.available
                        ? 'bg-pistachio-50 text-pistachio-600'
                        : 'bg-ivory-200 text-cocoa-600'
                    }`}
                  >
                    {rider.available ? 'Available' : 'Off Duty'}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-extrabold text-cocoa-950">{rider.name}</p>
                <p className="text-[11px] text-cocoa-600">{rider.vehicle}</p>
                <p className="text-[11px] text-cocoa-600">{rider.zone}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-cocoa-800">
                  <Phone className="size-3" /> {rider.phone}
                </p>
                {activeDeliveries.length > 0 && (
                  <p className="mt-2 rounded-lg bg-berry-50 px-2 py-1 text-[10px] font-bold text-berry-700">
                    Active: {activeDeliveries.map((d) => d.id).join(', ')}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    toggleRiderAvailability(rider.id)
                    toast(`${rider.name} availability updated`)
                  }}
                  className="mt-auto pt-3 text-left text-xs font-extrabold text-berry-600 hover:underline"
                >
                  {rider.available ? 'Mark Off Duty' : 'Mark Available'}
                </button>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
