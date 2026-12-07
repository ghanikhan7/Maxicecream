import { ClipboardList, Edit3, MapPin, Power } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { useOrderStore } from '@/store/orderStore'
import { useUIStore } from '@/store/uiStore'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/utils/format'
import type { Outlet } from '@/types'

export default function AdminOutletsPage() {
  const outlets = useCatalogStore((s) => s.outlets)
  const updateOutlet = useCatalogStore((s) => s.updateOutlet)
  const toggleOutletStatus = useCatalogStore((s) => s.toggleOutletStatus)
  const orders = useOrderStore((s) => s.orders)
  const toast = useUIStore((s) => s.toast)

  const [editing, setEditing] = useState<Outlet | null>(null)
  const [address, setAddress] = useState('')
  const [operatingHours, setOperatingHours] = useState('')
  const [phone, setPhone] = useState('')
  const [deliveryCoverage, setDeliveryCoverage] = useState('')

  const openEdit = (o: Outlet) => {
    setEditing(o)
    setAddress(o.address ?? '')
    setOperatingHours(o.operatingHours ?? '')
    setPhone(o.phone ?? '')
    setDeliveryCoverage(o.deliveryCoverage ?? '')
  }

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    updateOutlet(editing.id, {
      address: address.trim() || null,
      operatingHours: operatingHours.trim() || null,
      phone: phone.trim() || null,
      deliveryCoverage: deliveryCoverage.trim() || null,
    })
    toast(`Updated ${editing.locality} outlet details`)
    setEditing(null)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Outlet Management
        </p>
        <h1 className="font-display-title text-cocoa-950">
          Hyderabad Outlets ({outlets.length})
        </h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Manage all 8 outlets, toggle availability, edit addresses/hours and inspect outlet orders.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {outlets.map((o) => {
          const paused = o.status === 'paused'
          const outletOrders = orders.filter((ord) => ord.outletId === o.id)
          const outletRevenue = outletOrders
            .filter((ord) => ord.status !== 'cancelled')
            .reduce((sum, ord) => sum + (ord.totalAmount ?? 0), 0)

          return (
            <article
              key={o.id}
              className="flex flex-col rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-berry-600 uppercase">{o.locality}</span>
                  <h2 className="mt-0.5 text-base font-extrabold text-cocoa-950">{o.name}</h2>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    paused ? 'bg-ivory-200 text-cocoa-600' : 'bg-pistachio-50 text-pistachio-600'
                  }`}
                >
                  {paused ? 'Paused' : 'Active'}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-cocoa-600">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-berry-500" />
                  <span>{o.address ?? o.addressNote ?? 'To be confirmed'}</span>
                </p>
                <p>
                  Hours: <strong className="text-cocoa-950">{o.operatingHours ?? 'To be confirmed'}</strong> · Phone:{' '}
                  <strong className="text-cocoa-950">{o.phone ?? 'To be confirmed'}</strong>
                </p>
                <p>
                  Delivery Coverage: <strong className="text-cocoa-950">{o.deliveryCoverage ?? 'To be confirmed'}</strong>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-ivory-100 px-3.5 py-2.5 text-xs">
                <span>
                  Demo Orders: <strong className="text-cocoa-950">{outletOrders.length}</strong>
                </span>
                <span>
                  Demo Sales: <strong className="text-cocoa-950">{formatCurrency(outletRevenue)}</strong>
                </span>
              </div>

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(o)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ivory-200 px-3.5 py-2 text-xs font-extrabold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
                >
                  <Edit3 className="size-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleOutletStatus(o.id)
                    toast(`${o.locality} ${paused ? 'activated' : 'paused'}`)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                    paused
                      ? 'bg-pistachio-50 text-pistachio-600 hover:bg-pistachio-600 hover:text-white'
                      : 'bg-berry-50 text-berry-600 hover:bg-berry-500 hover:text-white'
                  }`}
                >
                  <Power className="size-3.5" />
                  {paused ? 'Activate' : 'Pause'}
                </button>
                <Link
                  to={`/admin/orders?outlet=${o.id}`}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-cocoa-950 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
                >
                  <ClipboardList className="size-3.5" /> Outlet Orders ({outletOrders.length})
                </Link>
              </div>
            </article>
          )
        })}
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Edit: ${editing.name}` : 'Edit Outlet'}
        subtitle="Leave optional fields blank to keep them marked as To be confirmed."
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <label className="block text-xs font-bold text-cocoa-800">
            Street Address
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Leave blank if address is to be confirmed"
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-cocoa-800">
              Operating Hours
              <input
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                placeholder="To be confirmed"
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              />
            </label>
            <label className="block text-xs font-bold text-cocoa-800">
              Phone Number
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="To be confirmed"
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              />
            </label>
          </div>
          <label className="block text-xs font-bold text-cocoa-800">
            Delivery Coverage Note
            <input
              value={deliveryCoverage}
              onChange={(e) => setDeliveryCoverage(e.target.value)}
              placeholder="To be confirmed"
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl bg-ivory-200 px-4 py-2 text-xs font-bold text-cocoa-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-berry-500 px-5 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
