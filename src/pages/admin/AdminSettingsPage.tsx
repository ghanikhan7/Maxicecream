import { Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useSettingsStore } from '@/store/settingsStore'
import { useUIStore } from '@/store/uiStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import type { PaymentMethod } from '@/types'

const paymentLabels: { id: PaymentMethod; label: string; desc: string }[] = [
  { id: 'upi', label: 'UPI Payment (Demo)', desc: 'Show simulated UPI option at checkout' },
  { id: 'card', label: 'Credit / Debit Card (Demo)', desc: 'Show simulated Card option at checkout' },
  { id: 'cod', label: 'Cash on Delivery (Demo)', desc: 'Allow Pay on Delivery option at checkout' },
]

export default function AdminSettingsPage() {
  const deliveryCharge = useSettingsStore((s) => s.deliveryCharge)
  const freeDeliveryAbove = useSettingsStore((s) => s.freeDeliveryAbove)
  const pricingMode = useSettingsStore((s) => s.pricingMode)
  const paymentConfig = useSettingsStore((s) => s.paymentConfig)
  const offers = useSettingsStore((s) => s.offers)

  const updateDeliveryConfig = useSettingsStore((s) => s.updateDeliveryConfig)
  const setPricingMode = useSettingsStore((s) => s.setPricingMode)
  const togglePaymentMethod = useSettingsStore((s) => s.togglePaymentMethod)
  const toggleOffer = useSettingsStore((s) => s.toggleOffer)
  const addOffer = useSettingsStore((s) => s.addOffer)
  const removeOffer = useSettingsStore((s) => s.removeOffer)
  const toast = useUIStore((s) => s.toast)

  const [feeInput, setFeeInput] = useState(String(deliveryCharge))
  const [freeInput, setFreeInput] = useState(String(freeDeliveryAbove))

  const [newCode, setNewCode] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newValue, setNewValue] = useState('40')
  const [newMin, setNewMin] = useState('200')

  const saveDelivery = (e: React.FormEvent) => {
    e.preventDefault()
    updateDeliveryConfig(Number(feeInput) || 0, Number(freeInput) || 0)
    toast('Delivery charges updated for storefront & cart')
  }

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCode.trim() || !newTitle.trim()) return
    addOffer({
      id: `offer-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      title: newTitle.trim(),
      description: `Flat ₹${Number(newValue) || 0} off on orders of ₹${Number(newMin) || 0}+`,
      discountType: 'flat',
      value: Math.max(1, Number(newValue) || 20),
      minOrder: Math.max(0, Number(newMin) || 0),
      active: true,
    })
    setNewCode('')
    setNewTitle('')
    toast('New demo offer added')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Store Configuration
        </p>
        <h1 className="font-display-title text-cocoa-950">Pricing, Delivery, Payments &amp; Offers</h1>
        <p className="mt-1 text-sm text-cocoa-600">
          Keep prices, delivery fees, offers and payment options flexible until the client supplies final business terms.
        </p>
      </div>

      <DemoBanner title="Live Storefront Configuration" tone="ivory">
        Any changes saved here apply immediately to the Customer Cart, Checkout, and Product pages.
      </DemoBanner>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Pricing Display Mode */}
        <section className="space-y-3 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Menu Pricing Display Mode</h2>
          <p className="text-xs text-cocoa-600">
            Show editable sample demo prices or display &ldquo;Price to be confirmed&rdquo; across the storefront.
          </p>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setPricingMode('demo-editable')
                toast('Showing editable sample demo prices')
              }}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                pricingMode === 'demo-editable'
                  ? 'border-berry-500 bg-berry-50/70'
                  : 'border-cocoa-200 bg-ivory-100'
              }`}
            >
              <p className="text-sm font-extrabold text-cocoa-950">Editable Sample Demo Prices</p>
              <p className="text-xs text-cocoa-600">
                Displays sample ₹ prices so totals, offers, and checkout work end-to-end.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setPricingMode('tbc-only')
                toast('Switched storefront to Price to be confirmed')
              }}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                pricingMode === 'tbc-only'
                  ? 'border-berry-500 bg-berry-50/70'
                  : 'border-cocoa-200 bg-ivory-100'
              }`}
            >
              <p className="text-sm font-extrabold text-cocoa-950">Price to be Confirmed (TBC)</p>
              <p className="text-xs text-cocoa-600">
                Hides all sample prices and shows &ldquo;Price to be confirmed&rdquo; until client confirms.
              </p>
            </button>
          </div>
        </section>

        {/* Delivery Charges */}
        <form
          onSubmit={saveDelivery}
          className="space-y-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5"
        >
          <h2 className="text-base font-extrabold text-cocoa-950">Delivery Charges</h2>
          <p className="text-xs text-cocoa-600">
            Configure standard delivery fee and free-delivery order threshold.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-cocoa-800">
              Standard Delivery Fee (₹)
              <input
                type="number"
                min={0}
                value={feeInput}
                onChange={(e) => setFeeInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-sm font-bold outline-none focus:border-berry-500"
              />
            </label>
            <label className="block text-xs font-bold text-cocoa-800">
              Free Delivery Above (₹)
              <input
                type="number"
                min={0}
                value={freeInput}
                onChange={(e) => setFreeInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-sm font-bold outline-none focus:border-berry-500"
              />
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-cocoa-950 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-berry-600"
          >
            <Save className="size-4" /> Save Delivery Settings
          </button>
        </form>
      </div>

      {/* Payment Methods */}
      <section className="space-y-3 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
        <h2 className="text-base font-extrabold text-cocoa-950">Payment Methods (Checkout)</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {paymentLabels.map((p) => {
            const on = paymentConfig[p.id]
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  togglePaymentMethod(p.id)
                  toast(`${p.label} ${on ? 'disabled' : 'enabled'}`)
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  on
                    ? 'border-pistachio-600 bg-pistachio-50/50'
                    : 'border-cocoa-200 bg-ivory-100 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-cocoa-950">{p.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      on ? 'bg-pistachio-600 text-white' : 'bg-ivory-200 text-cocoa-600'
                    }`}
                  >
                    {on ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-cocoa-600">{p.desc}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Offers Manager */}
      <section className="space-y-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
        <h2 className="text-base font-extrabold text-cocoa-950">Configured Demo Offers</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-cocoa-950/10 bg-ivory-100/70 p-4"
            >
              <div>
                <p className="text-sm font-extrabold text-cocoa-950">
                  {offer.code} · {offer.title}
                </p>
                <p className="text-xs text-cocoa-600">{offer.description}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleOffer(offer.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    offer.active ? 'bg-pistachio-50 text-pistachio-600' : 'bg-ivory-200 text-cocoa-600'
                  }`}
                >
                  {offer.active ? 'Active' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => removeOffer(offer.id)}
                  aria-label={`Remove ${offer.code}`}
                  className="grid size-7 place-items-center rounded-lg bg-berry-50 text-berry-700 hover:bg-berry-600 hover:text-white"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddOffer} className="grid gap-3 border-t border-cocoa-950/5 pt-4 sm:grid-cols-4">
          <input
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Code (e.g., SCOOP40)"
            className="rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold uppercase outline-none"
          />
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title (e.g., Flat ₹40 off)"
            className="rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold outline-none"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="₹ Off"
              className="w-1/2 rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-2 text-xs font-bold outline-none"
            />
            <input
              type="number"
              min={0}
              value={newMin}
              onChange={(e) => setNewMin(e.target.value)}
              placeholder="Min ₹"
              className="w-1/2 rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-2 text-xs font-bold outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-berry-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
          >
            <Plus className="size-3.5" /> Add Offer
          </button>
        </form>
      </section>
    </div>
  )
}
