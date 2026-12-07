import { Check, ChefHat, ExternalLink, Package, Search, Truck, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useUIStore } from '@/store/uiStore'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STEPS,
  ORDER_STATUS_STYLE,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  formatCurrency,
  formatDateTime,
  formatPrice,
} from '@/utils/format'
import type { DemoOrder } from '@/types'

type QueueTab = 'all' | 'pending' | 'preparing' | 'packed' | 'out-for-delivery' | 'delivered' | 'cancelled'

export default function AdminOrdersPage() {
  const [params] = useSearchParams()
  const orders = useOrderStore((s) => s.orders)
  const deliveryPersons = useOrderStore((s) => s.deliveryPersons)
  const acceptOrder = useOrderStore((s) => s.acceptOrder)
  const rejectOrder = useOrderStore((s) => s.rejectOrder)
  const markPreparing = useOrderStore((s) => s.markPreparing)
  const markPacked = useOrderStore((s) => s.markPacked)
  const assignDeliveryPerson = useOrderStore((s) => s.assignDeliveryPerson)
  const dispatchOrder = useOrderStore((s) => s.dispatchOrder)
  const markDelivered = useOrderStore((s) => s.markDelivered)

  const outlets = useCatalogStore((s) => s.outlets)
  const toast = useUIStore((s) => s.toast)

  const [tab, setTab] = useState<QueueTab>('all')
  const [outletFilter, setOutletFilter] = useState(params.get('outlet') ?? 'all')
  const [query, setQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null

  const filtered = orders.filter((o) => {
    if (tab === 'pending' && o.status !== 'order-placed' && o.status !== 'payment-confirmed') return false
    if (tab === 'preparing' && o.status !== 'order-accepted' && o.status !== 'preparing') return false
    if (tab === 'packed' && o.status !== 'packed') return false
    if (tab === 'out-for-delivery' && o.status !== 'out-for-delivery') return false
    if (tab === 'delivered' && o.status !== 'delivered') return false
    if (tab === 'cancelled' && o.status !== 'cancelled') return false
    if (outletFilter !== 'all' && o.outletId !== outletFilter) return false
    const q = query.trim().toLowerCase()
    if (
      q &&
      !o.id.toLowerCase().includes(q) &&
      !o.customerName.toLowerCase().includes(q) &&
      !o.outletName.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })

  const renderPrimaryAction = (order: DemoOrder) => {
    if (order.status === 'order-placed' || order.status === 'payment-confirmed') {
      return (
        <button
          type="button"
          onClick={() => {
            acceptOrder(order.id)
            toast(`Accepted ${order.id}`)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-pistachio-600 px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-90"
        >
          <Check className="size-3.5" /> Accept Order
        </button>
      )
    }
    if (order.status === 'order-accepted') {
      return (
        <button
          type="button"
          onClick={() => {
            markPreparing(order.id)
            toast(`${order.id} is now being prepared`)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-berry-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-berry-600"
        >
          <ChefHat className="size-3.5" /> Start Preparing
        </button>
      )
    }
    if (order.status === 'preparing') {
      return (
        <button
          type="button"
          onClick={() => {
            markPacked(order.id)
            toast(`${order.id} marked as packed`)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-saffron-400 px-3 py-1.5 text-xs font-extrabold text-cocoa-950 hover:bg-saffron-500"
        >
          <Package className="size-3.5" /> Mark Packed
        </button>
      )
    }
    if (order.status === 'packed') {
      return (
        <button
          type="button"
          onClick={() => {
            const riderId = order.deliveryPersonId ?? deliveryPersons[0]?.id
            dispatchOrder(order.id, riderId)
            toast(`${order.id} dispatched with delivery partner`)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-cocoa-950 px-3 py-1.5 text-xs font-extrabold text-saffron-400 hover:bg-cocoa-800"
        >
          <Truck className="size-3.5" /> Assign &amp; Dispatch
        </button>
      )
    }
    if (order.status === 'out-for-delivery') {
      return (
        <button
          type="button"
          onClick={() => {
            markDelivered(order.id)
            toast(`${order.id} marked delivered`)
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-pistachio-600 px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-90"
        >
          <Check className="size-3.5" /> Mark Delivered
        </button>
      )
    }
    return null
  }

  const tabs: { id: QueueTab; label: string }[] = [
    { id: 'all', label: `All (${orders.length})` },
    {
      id: 'pending',
      label: `Pending (${orders.filter((o) => o.status === 'order-placed' || o.status === 'payment-confirmed').length})`,
    },
    {
      id: 'preparing',
      label: `Preparing (${orders.filter((o) => o.status === 'order-accepted' || o.status === 'preparing').length})`,
    },
    { id: 'packed', label: `Packed (${orders.filter((o) => o.status === 'packed').length})` },
    {
      id: 'out-for-delivery',
      label: `Out for Delivery (${orders.filter((o) => o.status === 'out-for-delivery').length})`,
    },
    { id: 'delivered', label: `Delivered (${orders.filter((o) => o.status === 'delivered').length})` },
    { id: 'cancelled', label: `Cancelled (${orders.filter((o) => o.status === 'cancelled').length})` },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">Order Management</p>
        <h1 className="font-display-title text-cocoa-950">Orders &amp; Kitchen Workflow</h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Accept orders, update kitchen stages, assign a delivery person and sync live with the customer tracking map.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
              tab === t.id
                ? 'bg-cocoa-950 text-white'
                : 'bg-white text-cocoa-800 ring-1 ring-cocoa-950/10 hover:bg-ivory-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search & Outlet Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
        <div className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2">
          <Search className="size-4 text-cocoa-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Order ID or Customer name..."
            className="w-full bg-transparent text-xs font-medium outline-none"
          />
        </div>

        <select
          value={outletFilter}
          onChange={(e) => setOutletFilter(e.target.value)}
          aria-label="Filter by outlet"
          className="rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold text-cocoa-800 outline-none"
        >
          <option value="all">All 8 Outlets</option>
          {outlets.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>

      {/* Readable Orders Table (Desktop) */}
      <div className="hidden overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-cocoa-950/5 md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-100 text-[11px] font-bold text-cocoa-600 uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Outlet</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-950/5">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-ivory-100/50">
                  <td className="px-4 py-3">
                    <p className="font-extrabold text-cocoa-950">{order.id}</p>
                    <p className="text-[11px] text-cocoa-400">{formatDateTime(order.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-cocoa-800">{order.customerName}</td>
                  <td className="max-w-44 truncate px-4 py-3 text-cocoa-600">{order.outletName}</td>
                  <td className="px-4 py-3 font-bold">
                    {order.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="px-4 py-3 font-extrabold text-cocoa-950">
                    {order.totalAmount !== null ? formatCurrency(order.totalAmount) : 'Price TBC'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-cocoa-800">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
                    <p className="text-[11px] text-cocoa-400">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        ORDER_STATUS_STYLE[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABEL[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {renderPrimaryAction(order)}
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="rounded-xl bg-ivory-200 px-3 py-1.5 text-xs font-bold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
                      >
                        Open
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Order Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((order) => (
          <div key={order.id} className="space-y-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-cocoa-950">{order.id}</p>
                <p className="text-xs text-cocoa-600">{order.customerName} · {formatDateTime(order.createdAt)}</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${ORDER_STATUS_STYLE[order.status]}`}>
                {ORDER_STATUS_LABEL[order.status]}
              </span>
            </div>
            <p className="text-xs text-cocoa-600">{order.outletName}</p>
            <div className="flex items-center justify-between text-xs font-bold">
              <span>{order.items.reduce((s, i) => s + i.quantity, 0)} items · {PAYMENT_METHOD_LABEL[order.paymentMethod]}</span>
              <span className="text-sm font-extrabold text-cocoa-950">
                {order.totalAmount !== null ? formatCurrency(order.totalAmount) : 'Price TBC'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {renderPrimaryAction(order)}
              <button
                type="button"
                onClick={() => setSelectedOrderId(order.id)}
                className="rounded-xl bg-ivory-200 px-3 py-1.5 text-xs font-bold text-cocoa-950"
              >
                Open Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Detail & Workflow Modal */}
      <Modal
        open={!!selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : 'Order Details'}
        subtitle={selectedOrder ? `${selectedOrder.outletName} · ${formatDateTime(selectedOrder.createdAt)}` : undefined}
        maxWidthClass="md:max-w-3xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid gap-4 rounded-2xl bg-white p-4 ring-1 ring-cocoa-950/5 sm:grid-cols-2">
              <div className="text-xs space-y-1">
                <p className="font-bold text-cocoa-400 uppercase">Customer &amp; Address</p>
                <p className="text-sm font-extrabold text-cocoa-950">{selectedOrder.customerName}</p>
                <p className="text-cocoa-600">Phone: {selectedOrder.customerPhone}</p>
                <p className="text-cocoa-600">{selectedOrder.deliveryAddress}</p>
                {selectedOrder.notes && <p className="text-berry-600">Note: {selectedOrder.notes}</p>}
              </div>

              <div className="text-xs space-y-1">
                <p className="font-bold text-cocoa-400 uppercase">Payment &amp; Status</p>
                <p className="text-sm font-extrabold text-cocoa-950">
                  {selectedOrder.totalAmount !== null ? formatCurrency(selectedOrder.totalAmount) : 'Price TBC'}
                </p>
                <p className="text-cocoa-600">
                  {PAYMENT_METHOD_LABEL[selectedOrder.paymentMethod]} · {PAYMENT_STATUS_LABEL[selectedOrder.paymentStatus]}
                </p>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${ORDER_STATUS_STYLE[selectedOrder.status]}`}>
                  {ORDER_STATUS_LABEL[selectedOrder.status]}
                </span>
              </div>
            </div>

            {/* Ordered Items */}
            <div className="rounded-2xl bg-white p-4 ring-1 ring-cocoa-950/5">
              <p className="mb-2 text-xs font-bold text-cocoa-400 uppercase">Items</p>
              <ul className="divide-y divide-cocoa-950/5 text-xs">
                {selectedOrder.items.map((item) => (
                  <li key={item.productId} className="flex justify-between py-2">
                    <span className="font-bold text-cocoa-950">
                      {item.quantity} × {item.productName}
                    </span>
                    <span className="font-bold text-cocoa-800">{formatPrice(item.unitPrice)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Assign Delivery Person + Step Controls */}
            {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
              <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-cocoa-950/5">
                <p className="text-xs font-bold text-cocoa-400 uppercase">Step Controls &amp; Rider Assignment</p>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedOrder.deliveryPersonId ?? ''}
                    onChange={(e) => {
                      if (!e.target.value) return
                      assignDeliveryPerson(selectedOrder.id, e.target.value)
                      toast('Delivery person assigned')
                    }}
                    aria-label="Assign delivery person"
                    className="flex-1 rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold outline-none"
                  >
                    <option value="">-- Assign Demo Delivery Person --</option>
                    {deliveryPersons.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.zone})
                      </option>
                    ))}
                  </select>

                  {renderPrimaryAction(selectedOrder)}

                  <button
                    type="button"
                    onClick={() => {
                      setRejectReason('')
                      setRejectTargetId(selectedOrder.id)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-berry-50 px-3 py-2 text-xs font-extrabold text-berry-700 hover:bg-berry-600 hover:text-white"
                  >
                    <XCircle className="size-3.5" /> Reject / Cancel
                  </button>
                </div>

                {/* Quick 7-stage pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ORDER_STATUS_STEPS.map((st, idx) => (
                    <span
                      key={st.status}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        selectedOrder.status === st.status
                          ? 'bg-berry-500 text-white'
                          : 'bg-ivory-200 text-cocoa-600'
                      }`}
                    >
                      {idx + 1}. {st.label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <Link
                to={`/track/${selectedOrder.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cocoa-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-berry-600"
              >
                Open Customer Live Tracking Map <ExternalLink className="size-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-xl bg-ivory-200 px-4 py-2 text-xs font-bold text-cocoa-800"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!rejectTargetId}
        title="Cancel / Reject Demo Order?"
        message="This will mark the order as Cancelled and update the customer tracking screen immediately."
        confirmLabel="Cancel Order"
        onConfirm={() => {
          if (rejectTargetId) {
            rejectOrder(rejectTargetId, rejectReason || 'Rejected by outlet admin (Demo)')
            toast(`Order ${rejectTargetId} cancelled`)
            setSelectedOrderId(null)
          }
        }}
        onCancel={() => setRejectTargetId(null)}
      />
    </div>
  )
}
