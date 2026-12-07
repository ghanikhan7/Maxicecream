import { CreditCard, MapPin, ShieldAlert, Smartphone, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartSummary } from '@/hooks/useCartSummary'
import { useCartStore } from '@/store/cartStore'
import { useOrderStore } from '@/store/orderStore'
import { useCustomerStore } from '@/store/customerStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useUIStore } from '@/store/uiStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import { formatCurrency, generateDemoOrderId } from '@/utils/format'
import type { DemoOrder, OrderStatus, PaymentMethod, PaymentStatus } from '@/types'

const paymentMeta: {
  id: PaymentMethod
  label: string
  subtitle: string
  icon: typeof Smartphone
}[] = [
  { id: 'upi', label: 'UPI (Demo)', subtitle: 'GPay / PhonePe / UPI ID simulation — no real charge', icon: Smartphone },
  { id: 'card', label: 'Credit / Debit Card (Demo)', subtitle: 'Simulated card authorization — no real charge', icon: CreditCard },
  { id: 'cod', label: 'Cash on Delivery (Demo)', subtitle: 'Pay by cash or UPI on arrival', icon: Wallet },
]

const sampleAddresses = [
  'Road No. 3, Himayatnagar, Hyderabad 500029',
  'Beside Shah Ghouse Lane, Shah Ali Banda, Hyderabad',
  'Bakaram Main Road, Musheerabad, Hyderabad 500020',
]

export default function CheckoutPage() {
  const navigate = useNavigate()
  const {
    lines,
    itemCount,
    subtotal,
    discountAmount,
    deliveryCharge,
    totalAmount,
    appliedOffer,
    hasAnyPriceConfirmed,
    selectedOutlet,
    fulfillmentType,
  } = useCartSummary()

  const clearCart = useCartStore((s) => s.clearCart)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const paymentConfig = useSettingsStore((s) => s.paymentConfig)
  const placeDemoOrder = useOrderStore((s) => s.placeDemoOrder)
  const profile = useCustomerStore((s) => s.profile)
  const updateProfile = useCustomerStore((s) => s.updateProfile)

  const enabledMethods = paymentMeta.filter((m) => paymentConfig[m.id])

  const [customerName, setCustomerName] = useState(
    profile.name === 'Guest Customer (Demo)' ? '' : profile.name,
  )
  const [customerPhone, setCustomerPhone] = useState(profile.phone)
  const [deliveryAddress, setDeliveryAddress] = useState(
    profile.savedAddress || sampleAddresses[0],
  )
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    enabledMethods[0]?.id ?? 'upi',
  )
  const [upiId, setUpiId] = useState('demo@upi')
  const [cardLast4, setCardLast4] = useState('4242')
  const [error, setError] = useState('')

  if (itemCount === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-950">No items ready for checkout</h1>
        <p className="mt-2 text-sm text-cocoa-600">
          Your cart is empty. Add ice cream or café items before completing the demo checkout.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-2xl bg-berry-500 px-6 py-3 text-sm font-extrabold text-white"
        >
          Browse Menu
        </Link>
      </div>
    )
  }

  const submitDemoOrder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Please enter your name and mobile number to place the demo order.')
      return
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setError('Please enter or pick a Hyderabad delivery address.')
      return
    }
    if (enabledMethods.length === 0) {
      setError('All payment methods are disabled in Admin Settings.')
      return
    }

    setError('')
    updateProfile({
      name: customerName.trim(),
      phone: customerPhone.trim(),
      savedAddress: deliveryAddress.trim(),
    })

    const nowIso = new Date().toISOString()
    const isOnlinePaid = paymentMethod === 'upi' || paymentMethod === 'card'
    const initialStatus: OrderStatus = isOnlinePaid ? 'payment-confirmed' : 'order-placed'
    const paymentStatus: PaymentStatus = isOnlinePaid ? 'paid-demo' : 'pending-cod'

    const statusHistory = isOnlinePaid
      ? [
          { status: 'order-placed' as const, timestamp: nowIso, note: 'Order submitted via Customer App' },
          {
            status: 'payment-confirmed' as const,
            timestamp: nowIso,
            note: `Simulated ${paymentMethod.toUpperCase()} payment recorded`,
          },
        ]
      : [{ status: 'order-placed' as const, timestamp: nowIso, note: 'Cash on Delivery (Demo) selected' }]

    const newOrder: DemoOrder = {
      id: generateDemoOrderId(),
      createdAt: nowIso,
      outletId: selectedOutlet.id,
      outletName: selectedOutlet.name,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress:
        fulfillmentType === 'pickup'
          ? `Pickup at ${selectedOutlet.name}`
          : deliveryAddress.trim(),
      fulfillmentType,
      paymentMethod,
      paymentStatus,
      status: initialStatus,
      statusHistory,
      estimatedDeliveryMinutes: 25,
      deliveryPersonId: null,
      routeProgress: 0,
      subtotal: hasAnyPriceConfirmed ? subtotal : null,
      discountAmount,
      deliveryCharge,
      totalAmount,
      appliedOfferCode: appliedOffer?.code,
      notes: notes.trim() || undefined,
      isSampleDemo: false,
      items: lines.map(({ product, quantity, unitPrice }) => ({
        productId: product.id,
        productName: product.name,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        dietary: product.dietary,
        quantity,
        unitPrice,
      })),
    }

    placeDemoOrder(newOrder)
    clearCart()
    toast(`Demo order ${newOrder.id} placed!`)
    navigate(`/order-confirmation/${newOrder.id}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
      <div>
        <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
          Simulated Checkout
        </p>
        <h1 className="font-display-title text-cocoa-950">Checkout &amp; Payment</h1>
      </div>

      <DemoBanner title="Simulated Checkout & Payment" tone="berry">
        This demonstration simulates UPI, Card and Cash on Delivery checkout. No real payment gateway transaction occurs.
      </DemoBanner>

      <form onSubmit={submitDemoOrder} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          {/* Outlet Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
              <div>
                <p className="text-xs font-bold text-berry-600 uppercase">
                  {fulfillmentType === 'pickup' ? 'Outlet Pickup' : 'Delivering From'}
                </p>
                <p className="text-sm font-extrabold text-cocoa-950">{selectedOutlet?.name}</p>
                <p className="text-xs text-cocoa-600">
                  {selectedOutlet?.address ?? selectedOutlet?.addressNote}
                </p>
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

          {/* Customer & Address Details */}
          <div className="space-y-4 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="text-base font-extrabold text-cocoa-950">
              Customer &amp; Delivery Address
            </h2>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-berry-50 px-3.5 py-2.5 text-xs font-bold text-berry-700">
                <ShieldAlert className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-cocoa-800">
                Customer Name *
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Rahul Sharma"
                  className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-berry-500"
                />
              </label>

              <label className="block text-xs font-bold text-cocoa-800">
                Mobile Number *
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g., 98765 43210"
                  className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-berry-500"
                />
              </label>
            </div>

            {fulfillmentType === 'delivery' && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-cocoa-800">Quick Pick Demo Address:</p>
                <div className="flex flex-wrap gap-1.5">
                  {sampleAddresses.map((addr) => (
                    <button
                      key={addr}
                      type="button"
                      onClick={() => setDeliveryAddress(addr)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        deliveryAddress === addr
                          ? 'bg-cocoa-950 text-white'
                          : 'bg-ivory-200 text-cocoa-800 hover:bg-saffron-100'
                      }`}
                    >
                      {addr.split(',')[1]?.trim() ?? addr}
                    </button>
                  ))}
                </div>
                <label className="block text-xs font-bold text-cocoa-800">
                  Delivery Address (Hyderabad) *
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Flat / House no., street, landmark in Hyderabad..."
                    className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-berry-500"
                  />
                </label>
              </div>
            )}

            <label className="block text-xs font-bold text-cocoa-800">
              Cooking / Packing Note (Optional)
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Extra spoons, dry-ice cold pack..."
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-ivory-100 px-3.5 py-2.5 text-sm font-medium outline-none focus:border-berry-500"
              />
            </label>
          </div>

          {/* Payment Method Simulation */}
          <div className="space-y-3 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-cocoa-950">
                Select Payment Method
              </h2>
              <span className="rounded-full bg-saffron-100 px-2.5 py-0.5 text-[10px] font-extrabold text-cocoa-950">
                Configurable in Admin
              </span>
            </div>

            {enabledMethods.length === 0 ? (
              <p className="rounded-2xl bg-berry-50 p-3 text-xs font-bold text-berry-700">
                All payment options are currently turned off in Admin Settings.
              </p>
            ) : (
              <div className="space-y-2.5">
                {enabledMethods.map((opt) => {
                  const Icon = opt.icon
                  const active = opt.id === paymentMethod
                  return (
                    <div
                      key={opt.id}
                      className={`rounded-2xl border p-3.5 transition ${
                        active
                          ? 'border-berry-500 bg-berry-50/70'
                          : 'border-cocoa-200 bg-ivory-100/60 hover:border-cocoa-400'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className="flex w-full items-center gap-3 text-left"
                      >
                        <span
                          className={`grid size-10 place-items-center rounded-xl ${
                            active ? 'bg-berry-500 text-white' : 'bg-white text-cocoa-800'
                          }`}
                        >
                          <Icon className="size-5" />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-extrabold text-cocoa-950">{opt.label}</p>
                          <p className="text-xs text-cocoa-600">{opt.subtitle}</p>
                        </div>
                      </button>

                      {active && opt.id === 'upi' && (
                        <div className="mt-3 border-t border-berry-500/15 pt-3">
                          <label className="block text-[11px] font-bold text-cocoa-800">
                            Simulated UPI ID (Demo)
                            <input
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-xs font-bold outline-none"
                            />
                          </label>
                        </div>
                      )}

                      {active && opt.id === 'card' && (
                        <div className="mt-3 border-t border-berry-500/15 pt-3">
                          <label className="block text-[11px] font-bold text-cocoa-800">
                            Simulated Card Last 4 Digits (Demo)
                            <input
                              maxLength={4}
                              value={cardLast4}
                              onChange={(e) => setCardLast4(e.target.value)}
                              className="mt-1 w-32 rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-xs font-bold outline-none"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Column */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <h2 className="text-base font-extrabold text-cocoa-950">Order Summary ({itemCount} items)</h2>
            <ul className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1 text-xs">
              {lines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-cocoa-800">
                    {quantity} × {product.name}
                  </span>
                  <span className="shrink-0 font-bold text-cocoa-950">
                    {lineTotal !== null ? formatCurrency(lineTotal) : 'TBC'}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-dashed border-cocoa-200 pt-3 text-sm">
              <div className="flex justify-between text-xs">
                <span className="text-cocoa-600">Item subtotal</span>
                <span className="font-bold">
                  {hasAnyPriceConfirmed ? formatCurrency(subtotal) : 'Price TBC'}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-xs font-bold text-pistachio-600">
                  <span>Offer ({appliedOffer?.code})</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-cocoa-600">Delivery fee</span>
                <span className="font-bold">
                  {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-cocoa-950/10 pt-2 text-base font-extrabold">
                <span>Total Payable</span>
                <span>{totalAmount !== null ? formatCurrency(totalAmount) : 'Price TBC'}</span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-2xl bg-berry-500 py-4 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
            >
              {paymentMethod === 'cod' ? 'Place Demo Order (COD)' : 'Pay & Place Demo Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
