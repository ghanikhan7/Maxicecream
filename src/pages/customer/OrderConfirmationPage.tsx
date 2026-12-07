import { ArrowRight, CheckCircle2, Clock, LayoutDashboard, MapPin, PackageCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  formatCurrency,
  formatDateTime,
  formatPrice,
} from '@/utils/format'

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const order = useOrderStore((s) => s.orders.find((o) => o.id === orderId))

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-950">Demo order not found</h1>
        <p className="mt-2 text-sm text-cocoa-600">
          This demo order ID is not in local session storage.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-2xl bg-cocoa-950 px-5 py-3 text-sm font-bold text-white"
        >
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-8">
      <div className="rounded-[2rem] bg-white p-6 text-center shadow-card ring-1 ring-cocoa-950/5 sm:p-8">
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-pistachio-50 text-pistachio-600">
          <CheckCircle2 className="size-9" />
        </div>
        <span className="inline-block rounded-full bg-saffron-100 px-3 py-1 text-xs font-extrabold text-cocoa-950">
          Demo Order Confirmed · {PAYMENT_STATUS_LABEL[order.paymentStatus]}
        </span>
        <h1 className="font-display-title mt-3 text-cocoa-950">
          Thank you, {order.customerName}!
        </h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Order Number: <strong className="text-cocoa-950">{order.id}</strong> ·{' '}
          {formatDateTime(order.createdAt)}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-ivory-200 px-4 py-1.5 text-xs font-bold text-cocoa-950">
          <Clock className="size-3.5 text-berry-600" />
          Estimated Delivery: ~{order.estimatedDeliveryMinutes} mins (Demo Estimate)
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/track/${order.id}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-berry-500 px-5 py-3 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
          >
            <PackageCheck className="size-4" /> Track Order on Map
          </Link>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-2xl bg-cocoa-950 px-5 py-3 text-sm font-extrabold text-ivory-100 transition hover:bg-cocoa-800"
          >
            <LayoutDashboard className="size-4" /> Manage in Admin Dashboard
          </Link>
        </div>
      </div>

      <DemoBanner title="Synchronized Demo State" tone="ivory">
        This order is now visible in the Admin Dashboard. Accept, prepare, pack, assign a rider, and deliver it from Admin to watch the customer tracking screen and map update live.
      </DemoBanner>

      <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-cocoa-950/5">
        <div className="grid gap-4 border-b border-cocoa-950/5 pb-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
            <div>
              <p className="text-xs font-bold text-cocoa-400 uppercase">Outlet &amp; Address</p>
              <p className="text-sm font-extrabold text-cocoa-950">{order.outletName}</p>
              <p className="mt-0.5 text-xs text-cocoa-600">{order.deliveryAddress}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-cocoa-400 uppercase">Payment Details (Demo)</p>
            <p className="text-sm font-extrabold text-cocoa-950">
              {PAYMENT_METHOD_LABEL[order.paymentMethod]}
            </p>
            <p className="mt-0.5 text-xs text-cocoa-600">
              Total:{' '}
              <strong>
                {order.totalAmount !== null ? formatCurrency(order.totalAmount) : 'Price TBC'}
              </strong>
            </p>
          </div>
        </div>

        <ul className="divide-y divide-cocoa-950/5 pt-2">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center justify-between py-3 text-sm">
              <div className="flex items-center gap-3">
                <img src={item.imageUrl} alt="" className="size-11 rounded-xl object-cover" />
                <div>
                  <p className="font-bold text-cocoa-950">
                    {item.quantity} × {item.productName}
                  </p>
                  <p className="text-xs text-cocoa-600">{formatPrice(item.unitPrice)}</p>
                </div>
              </div>
              <span className="font-extrabold text-cocoa-950">
                {item.unitPrice !== null ? formatCurrency(item.unitPrice * item.quantity) : 'TBC'}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-end border-t border-cocoa-950/5 pt-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-berry-600 hover:underline"
          >
            Continue Browsing Menu <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
