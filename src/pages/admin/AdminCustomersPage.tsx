import { ExternalLink, Phone, Search, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import { Modal } from '@/components/ui/Modal'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  formatCurrency,
  formatDateTime,
} from '@/utils/format'
import type { DemoOrder } from '@/types'

interface CustomerSummary {
  key: string
  name: string
  phone: string
  address: string
  orders: DemoOrder[]
  totalSpent: number
  lastOrderAt: string
}

export default function AdminCustomersPage() {
  const orders = useOrderStore((s) => s.orders)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<CustomerSummary | null>(null)

  const customers = useMemo(() => {
    const map = new Map<string, CustomerSummary>()
    for (const o of orders) {
      const key = `${o.customerName.toLowerCase()}|${o.customerPhone}`
      const existing = map.get(key)
      const orderSpend = o.status === 'cancelled' ? 0 : o.totalAmount ?? 0
      if (!existing) {
        map.set(key, {
          key,
          name: o.customerName,
          phone: o.customerPhone,
          address: o.deliveryAddress,
          orders: [o],
          totalSpent: orderSpend,
          lastOrderAt: o.createdAt,
        })
      } else {
        existing.orders.push(o)
        existing.totalSpent += orderSpend
        if (o.createdAt > existing.lastOrderAt) {
          existing.lastOrderAt = o.createdAt
          existing.address = o.deliveryAddress
        }
      }
    }
    return [...map.values()].sort((a, b) => b.totalSpent - a.totalSpent)
  }, [orders])

  const filtered = customers.filter((c) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
    )
  })

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Customer Directory
        </p>
        <h1 className="font-display-title text-cocoa-950">
          Customers ({customers.length})
        </h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Customer contact details, order history, total orders and spending in the demo dataset.
        </p>
      </div>

      <DemoBanner title="Demo Customer Dataset" tone="ivory">
        Sample customer entries are paired with demo orders; any new customer order placed in Checkout automatically appears here.
      </DemoBanner>

      <div className="flex items-center gap-2 rounded-2xl border border-cocoa-200 bg-white px-3.5 py-2.5 shadow-soft">
        <Search className="size-4 text-cocoa-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by customer name, phone or Hyderabad address..."
          className="w-full bg-transparent text-xs font-medium outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-cocoa-950/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-100 text-[11px] font-bold text-cocoa-600 uppercase">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Last Address</th>
                <th className="px-4 py-3">Total Orders</th>
                <th className="px-4 py-3">Total Demo Spend</th>
                <th className="px-4 py-3 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-950/5">
              {filtered.map((c) => (
                <tr key={c.key} className="hover:bg-ivory-100/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-full bg-ivory-200 text-cocoa-950">
                        <UserRound className="size-4" />
                      </span>
                      <div>
                        <p className="font-extrabold text-cocoa-950">{c.name}</p>
                        <p className="text-[11px] text-cocoa-400">
                          Last order: {formatDateTime(c.lastOrderAt)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-cocoa-800">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3 text-cocoa-400" /> {c.phone || 'Not provided'}
                    </span>
                  </td>
                  <td className="max-w-56 truncate px-4 py-3 text-cocoa-600">{c.address}</td>
                  <td className="px-4 py-3 font-extrabold text-cocoa-950">{c.orders.length}</td>
                  <td className="px-4 py-3 font-extrabold text-pistachio-600">
                    {formatCurrency(c.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="rounded-xl bg-ivory-200 px-3 py-1.5 text-xs font-bold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} — Order History` : 'Customer History'}
        subtitle={selected ? `${selected.phone} · ${selected.address}` : undefined}
      >
        {selected && (
          <div className="space-y-3">
            <div className="flex justify-between rounded-2xl bg-white p-4 text-xs ring-1 ring-cocoa-950/5">
              <span>
                Total Orders: <strong className="text-cocoa-950">{selected.orders.length}</strong>
              </span>
              <span>
                Demo Spending: <strong className="text-pistachio-600">{formatCurrency(selected.totalSpent)}</strong>
              </span>
            </div>

            <ul className="space-y-2.5">
              {selected.orders.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-3.5 text-xs ring-1 ring-cocoa-950/5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-cocoa-950">{o.id}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS_STYLE[o.status]}`}>
                        {ORDER_STATUS_LABEL[o.status]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-cocoa-600">
                      {o.outletName} · {formatDateTime(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-cocoa-950">
                      {o.totalAmount !== null ? formatCurrency(o.totalAmount) : 'Price TBC'}
                    </span>
                    <Link
                      to={`/track/${o.id}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-cocoa-950 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-berry-600"
                    >
                      Track <ExternalLink className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  )
}
