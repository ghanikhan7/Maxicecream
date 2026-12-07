import {
  Bike,
  Check,
  Clock,
  LayoutDashboard,
  MapPin,
  Pause,
  Phone,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { useCatalogStore } from '@/store/catalogStore'
import { DeliveryTrackingMap } from '@/components/map/DeliveryTrackingMap'
import { DemoBanner } from '@/components/ui/DemoBanner'
import { estimateRemainingMinutes } from '@/services/mapProvider'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STEPS,
  ORDER_STATUS_STYLE,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  formatCurrency,
  formatDateTime,
  formatTimeOnly,
} from '@/utils/format'

export default function OrderTrackingPage() {
  const { orderId } = useParams()
  const orders = useOrderStore((s) => s.orders)
  const deliveryPersons = useOrderStore((s) => s.deliveryPersons)
  const setRouteProgress = useOrderStore((s) => s.setRouteProgress)
  const outlets = useCatalogStore((s) => s.outlets)

  const order = orders.find((o) => o.id === orderId) ?? orders[0]
  const [simPlaying, setSimPlaying] = useState(true)

  const orderIdVal = order?.id
  const orderStatusVal = order?.status

  // Smoothly simulate delivery rider movement along the Hyderabad demo route
  // whenever the order is `out-for-delivery` and simulation is active.
  useEffect(() => {
    if (!orderIdVal || orderStatusVal !== 'out-for-delivery' || !simPlaying) return

    const timer = window.setInterval(() => {
      const current = useOrderStore.getState().orders.find((o) => o.id === orderIdVal)
      if (!current || current.status !== 'out-for-delivery') return
      const next = current.routeProgress >= 0.96 ? 0.08 : current.routeProgress + 0.03
      setRouteProgress(orderIdVal, next)
    }, 900)

    return () => window.clearInterval(timer)
  }, [orderIdVal, orderStatusVal, simPlaying, setRouteProgress])

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-950">No demo orders found</h1>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-2xl bg-cocoa-950 px-5 py-3 text-sm font-bold text-white"
        >
          Browse Menu
        </Link>
      </div>
    )
  }

  const outlet = outlets.find((o) => o.id === order.outletId)
  const rider = deliveryPersons.find((r) => r.id === order.deliveryPersonId) ?? null
  const currentStepIdx = ORDER_STATUS_STEPS.findIndex((s) => s.status === order.status)
  const isDelivered = order.status === 'delivered'
  const isCancelled = order.status === 'cancelled'
  const isOutForDelivery = order.status === 'out-for-delivery'

  const etaMinutes = isDelivered
    ? 0
    : isOutForDelivery
    ? estimateRemainingMinutes(order.routeProgress, order.estimatedDeliveryMinutes)
    : order.estimatedDeliveryMinutes

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold tracking-widest text-berry-600 uppercase">
              Live Order Tracking (Demo)
            </span>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
                ORDER_STATUS_STYLE[order.status]
              }`}
            >
              {ORDER_STATUS_LABEL[order.status]}
            </span>
          </div>
          <h1 className="font-display-title mt-1 text-cocoa-950">Order {order.id}</h1>
          <p className="mt-0.5 text-xs text-cocoa-600">
            Placed {formatDateTime(order.createdAt)} · {order.outletName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isCancelled && (
            <div className="rounded-2xl bg-saffron-100 px-4 py-2.5 text-left">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-cocoa-800 uppercase">
                <Clock className="size-3.5 text-berry-600" />
                {isDelivered ? 'Completed' : 'Estimated Arrival'}
              </p>
              <p className="text-base font-extrabold text-cocoa-950">
                {isDelivered ? 'Delivered' : `~${etaMinutes} mins`}
                <span className="ml-1.5 text-[11px] font-semibold text-cocoa-600">
                  (Demo Estimate)
                </span>
              </p>
            </div>
          )}

          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-cocoa-950 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-berry-600"
          >
            <LayoutDashboard className="size-4" /> Operate in Admin
          </Link>
        </div>
      </div>

      <DemoBanner title="Synchronized Live Tracking Demo" tone="saffron">
        This screen listens to the exact same shared order state as the Admin Dashboard. Update this order’s stage or assign a delivery person in Admin Orders / Deliveries to see this page and map update automatically.
      </DemoBanner>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Left: Live Map + Rider Card */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-cocoa-950">
                  Delivery Route Map (Simulated)
                </h2>
                <p className="text-xs text-cocoa-600">
                  Showing outlet, Hyderabad route and customer delivery address
                </p>
              </div>

              {isOutForDelivery && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSimPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-xl bg-berry-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-berry-600"
                  >
                    {simPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                    {simPlaying ? 'Pause Rider' : 'Simulate Movement'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRouteProgress(order.id, 0.08)}
                    aria-label="Restart route simulation"
                    className="grid size-8 place-items-center rounded-xl bg-ivory-200 text-cocoa-800 hover:bg-cocoa-950 hover:text-white"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                </div>
              )}
            </div>

            <DeliveryTrackingMap
              mode="single"
              order={order}
              progress={order.routeProgress}
              heightClass="h-80 sm:h-96"
            />

            {isOutForDelivery && (
              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-bold text-cocoa-600">
                  <span>Outlet Dispatched</span>
                  <span>{Math.round(order.routeProgress * 100)}% of simulated route</span>
                  <span>Customer Doorstep</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory-200">
                  <div
                    className="h-full rounded-full bg-berry-500 transition-all duration-500"
                    style={{ width: `${Math.round(order.routeProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Assigned Delivery Person Card */}
          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="text-sm font-extrabold text-cocoa-950">Delivery Partner Information</h2>
            {rider ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory-100 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-cocoa-950 text-saffron-400">
                    <Bike className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-cocoa-950">{rider.name}</p>
                    <p className="text-xs text-cocoa-600">
                      {rider.vehicle} · {rider.zone}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-cocoa-800 ring-1 ring-cocoa-200">
                  <Phone className="size-3.5 text-berry-500" /> {rider.phone}
                </span>
              </div>
            ) : (
              <p className="mt-2 rounded-2xl bg-ivory-100 p-4 text-xs font-medium text-cocoa-600">
                {isCancelled
                  ? 'Order cancelled — no delivery partner assigned.'
                  : 'A delivery partner will be assigned by the outlet admin once your order is packed.'}
              </p>
            )}
          </div>
        </div>

        {/* Right: 7-Stage Visual Progress Timeline + Order Summary */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="mb-4 text-base font-extrabold text-cocoa-950">
              7-Stage Order Progress
            </h2>

            {isCancelled ? (
              <div className="rounded-2xl bg-berry-50 p-4 text-sm text-berry-700">
                <p className="font-extrabold">Order Cancelled</p>
                <p className="mt-1 text-xs">
                  {order.cancellationReason ?? 'Cancelled in Admin Dashboard (Demo)'}
                </p>
              </div>
            ) : (
              <ol className="space-y-3.5">
                {ORDER_STATUS_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIdx
                  const current = idx === currentStepIdx
                  const historyEntry = order.statusHistory.find((h) => h.status === step.status)

                  return (
                    <li key={step.status} className="flex items-start gap-3">
                      <span
                        className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-[11px] font-extrabold transition ${
                          done
                            ? 'border-pistachio-600 bg-pistachio-600 text-white'
                            : 'border-cocoa-200 bg-ivory-100 text-cocoa-400'
                        } ${current ? 'ring-4 ring-pistachio-50' : ''}`}
                      >
                        {done ? <Check className="size-3.5" strokeWidth={3} /> : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-sm font-extrabold ${
                              done ? 'text-cocoa-950' : 'text-cocoa-400'
                            }`}
                          >
                            {step.label}
                          </p>
                          {historyEntry && (
                            <span className="text-[11px] font-semibold text-cocoa-400">
                              {formatTimeOnly(historyEntry.timestamp)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-cocoa-600">{step.description}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>

          {/* Address & Ordered Items */}
          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h3 className="text-sm font-extrabold text-cocoa-950">Delivery &amp; Payment</h3>
            <div className="mt-3 space-y-2 border-b border-cocoa-950/5 pb-3 text-xs text-cocoa-600">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
                <span>
                  <strong className="text-cocoa-950">{order.customerName}</strong> ({order.customerPhone})
                  <br />
                  {order.deliveryAddress}
                </span>
              </p>
              <p>
                Outlet: <strong className="text-cocoa-950">{outlet?.name ?? order.outletName}</strong>
              </p>
              <p>
                Payment: <strong className="text-cocoa-950">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</strong> ·{' '}
                {PAYMENT_STATUS_LABEL[order.paymentStatus]}
              </p>
            </div>

            <h4 className="mt-3 text-xs font-extrabold text-cocoa-950 uppercase">
              Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </h4>
            <ul className="mt-2 space-y-2 text-xs">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-2">
                  <span className="font-semibold text-cocoa-800">
                    {item.quantity} × {item.productName}
                  </span>
                  <span className="font-bold text-cocoa-950">
                    {item.unitPrice !== null
                      ? formatCurrency(item.unitPrice * item.quantity)
                      : 'TBC'}
                  </span>
                </li>
              ))}
            </ul>
            {order.totalAmount !== null && (
              <div className="mt-3 flex justify-between border-t border-dashed border-cocoa-200 pt-2 text-sm font-extrabold text-cocoa-950">
                <span>Order Total</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
