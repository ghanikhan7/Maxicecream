import { Heart, MapPin, Package, Save, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCustomerStore } from '@/store/customerStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useOrderStore } from '@/store/orderStore'
import { useUIStore } from '@/store/uiStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  PAYMENT_METHOD_LABEL,
  formatCurrency,
  formatDateTime,
} from '@/utils/format'

export default function AccountPage() {
  const profile = useCustomerStore((s) => s.profile)
  const wishlist = useCustomerStore((s) => s.wishlist)
  const updateProfile = useCustomerStore((s) => s.updateProfile)

  const products = useCatalogStore((s) => s.products)
  const outlets = useCatalogStore((s) => s.outlets)
  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const orders = useOrderStore((s) => s.orders)

  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const [name, setName] = useState(profile.name)
  const [phone, setPhone] = useState(profile.phone)
  const [savedAddress, setSavedAddress] = useState(profile.savedAddress)

  const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0]
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id))

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile({
      name: name.trim() || 'Guest Customer (Demo)',
      phone: phone.trim(),
      savedAddress: savedAddress.trim(),
    })
    toast('Demo profile updated locally')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Customer Account Interface
        </p>
        <h1 className="font-display-title text-cocoa-950">My Account (Demo)</h1>
      </div>

      <DemoBanner title="No Real Authentication" tone="ivory">
        This customer account screen stores preferences locally for demonstration. Real OTP/account authentication will connect in production.
      </DemoBanner>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
        {/* Demo Profile Form */}
        <div className="space-y-4">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-cocoa-950 text-saffron-400">
                <UserRound className="size-6" />
              </span>
              <div>
                <p className="text-base font-extrabold text-cocoa-950">{profile.name}</p>
                <p className="text-xs text-cocoa-600">Local demo profile</p>
              </div>
            </div>

            <label className="block text-xs font-bold text-cocoa-800">
              Display Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2.5 text-sm outline-none focus:border-berry-500"
              />
            </label>

            <label className="block text-xs font-bold text-cocoa-800">
              Contact Phone (Demo)
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional demo mobile number"
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2.5 text-sm outline-none focus:border-berry-500"
              />
            </label>

            <label className="block text-xs font-bold text-cocoa-800">
              Saved Hyderabad Address (Demo)
              <textarea
                rows={2}
                value={savedAddress}
                onChange={(e) => setSavedAddress(e.target.value)}
                placeholder="Pre-fills demo checkout address"
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2.5 text-sm outline-none focus:border-berry-500"
              />
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-cocoa-950 py-3 text-xs font-extrabold text-white transition hover:bg-berry-600"
            >
              <Save className="size-4" /> Save Demo Preferences
            </button>
          </form>

          {/* Preferred Outlet */}
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
              <div>
                <p className="text-xs font-bold text-cocoa-400 uppercase">Preferred Outlet</p>
                <p className="text-sm font-extrabold text-cocoa-950">{selectedOutlet?.name}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOutletModalOpen(true)}
              className="rounded-xl bg-ivory-200 px-3 py-1.5 text-xs font-extrabold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
            >
              Change
            </button>
          </div>
        </div>

        {/* Saved Favourites & Demo Orders */}
        <div className="space-y-5">
          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-cocoa-950">
              <Heart className="size-4 fill-berry-500 text-berry-500" />
              Saved Favourites ({wishlistProducts.length})
            </h2>
            {wishlistProducts.length === 0 ? (
              <p className="mt-2 text-xs text-cocoa-600">
                Tap the heart icon on any item to save your favourites here.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {wishlistProducts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="group overflow-hidden rounded-2xl border border-cocoa-950/5 bg-ivory-100 p-2 transition hover:border-berry-500"
                  >
                    <img
                      src={p.imageUrl}
                      alt=""
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                    <p className="mt-1.5 truncate text-xs font-bold text-cocoa-950 group-hover:text-berry-600">
                      {p.name}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-cocoa-950">
              <Package className="size-4 text-berry-500" />
              Demo Order History ({orders.length})
            </h2>

            <ul className="divide-y divide-cocoa-950/5">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-cocoa-950">{o.id}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          ORDER_STATUS_STYLE[o.status]
                        }`}
                      >
                        {ORDER_STATUS_LABEL[o.status]}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-cocoa-600">
                      {o.outletName} · {PAYMENT_METHOD_LABEL[o.paymentMethod]} ·{' '}
                      <strong>
                        {o.totalAmount !== null ? formatCurrency(o.totalAmount) : 'Price TBC'}
                      </strong>
                    </p>
                    <p className="text-[11px] text-cocoa-400">{formatDateTime(o.createdAt)}</p>
                  </div>
                  <Link
                    to={`/track/${o.id}`}
                    className="rounded-xl bg-berry-50 px-3 py-1.5 text-xs font-extrabold text-berry-600 hover:bg-berry-500 hover:text-white"
                  >
                    Track on Map →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
