import { ArrowRight, MapPin, ShoppingBag, Store, Tag, Trash2, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartSummary } from '@/hooks/useCartSummary'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'
import { DietaryBadge } from '@/components/ui/DietaryBadge'
import { QuantityControl } from '@/components/catalog/QuantityControl'
import { DemoBanner } from '@/components/ui/DemoBanner'
import { formatCurrency, formatPrice } from '@/utils/format'

export default function CartPage() {
  const navigate = useNavigate()
  const removeItem = useCartStore((s) => s.removeItem)
  const clearCart = useCartStore((s) => s.clearCart)
  const setFulfillmentType = useCartStore((s) => s.setFulfillmentType)
  const applyOffer = useCartStore((s) => s.applyOffer)
  const removeOffer = useCartStore((s) => s.removeOffer)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const [promoInput, setPromoInput] = useState('')

  const {
    lines,
    itemCount,
    subtotal,
    discountAmount,
    deliveryCharge,
    freeDeliveryAbove,
    totalAmount,
    appliedOffer,
    activeOffers,
    tbcItemCount,
    hasAnyPriceConfirmed,
    selectedOutlet,
    fulfillmentType,
  } = useCartSummary()

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault()
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    const found = activeOffers.find((o) => o.code.toUpperCase() === code)
    if (!found) {
      toast(`Offer code "${code}" not found or inactive`)
      return
    }
    if (subtotal < found.minOrder) {
      toast(`Minimum order of ₹${found.minOrder} required for ${found.code}`)
      return
    }
    applyOffer(found.code)
    setPromoInput('')
    toast(`Offer ${found.code} applied!`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">Shopping Cart</p>
          <h1 className="font-display-title text-cocoa-950">
            {itemCount > 0 ? `Review Your Order (${itemCount} item${itemCount > 1 ? 's' : ''})` : 'Your Cart'}
          </h1>
        </div>
        {itemCount > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart()
              toast('Cart cleared')
            }}
            className="text-xs font-bold text-cocoa-400 hover:text-berry-600"
          >
            Clear Cart
          </button>
        )}
      </div>

      {itemCount === 0 ? (
        <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-20 text-center shadow-soft ring-1 ring-cocoa-950/5">
          <div className="mb-4 grid size-20 place-items-center rounded-full bg-saffron-100 text-cocoa-800">
            <ShoppingBag className="size-9" />
          </div>
          <h2 className="font-display text-2xl font-bold text-cocoa-950">Your cart is currently empty</h2>
          <p className="mt-2 max-w-md text-sm text-cocoa-600">
            Add ice creams, kulfis, sundaes, milkshakes, bakery pastries or café snacks to test the complete quick-commerce ordering &amp; tracking flow.
          </p>
          <Link
            to="/products"
            className="mt-6 rounded-2xl bg-berry-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
          >
            Browse Full Menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-4">
            {/* Fulfillment & Outlet Card */}
            <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cocoa-950/5 pb-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
                  <div>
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
                  Change Outlet
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfillmentType('delivery')}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-extrabold transition ${
                    fulfillmentType === 'delivery'
                      ? 'border-berry-500 bg-berry-50 text-berry-600'
                      : 'border-cocoa-200 bg-ivory-100 text-cocoa-600'
                  }`}
                >
                  <Truck className="size-4" /> Home Delivery (Demo)
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType('pickup')}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-extrabold transition ${
                    fulfillmentType === 'pickup'
                      ? 'border-berry-500 bg-berry-50 text-berry-600'
                      : 'border-cocoa-200 bg-ivory-100 text-cocoa-600'
                  }`}
                >
                  <Store className="size-4" /> Outlet Pickup (Demo)
                </button>
              </div>
            </div>

            {/* Cart Items */}
            <ul className="divide-y divide-cocoa-950/5 overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-cocoa-950/5">
              {lines.map(({ product, lineTotal }) => (
                <li key={product.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
                  <Link to={`/product/${product.id}`} className="shrink-0">
                    <img
                      src={product.imageUrl}
                      alt=""
                      className="size-20 rounded-2xl object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <DietaryBadge dietary={product.dietary} />
                      <Link
                        to={`/product/${product.id}`}
                        className="truncate text-sm font-extrabold text-cocoa-950 hover:text-berry-600"
                      >
                        {product.name}
                      </Link>
                    </div>
                    {product.servingInfo && (
                      <p className="mt-0.5 text-xs text-cocoa-400">{product.servingInfo}</p>
                    )}
                    <p className="mt-1.5 text-sm font-extrabold text-cocoa-950">
                      {lineTotal !== null ? formatPrice(lineTotal) : 'Price to be confirmed'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <QuantityControl productId={product.id} productName={product.name} />
                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-cocoa-400 hover:text-berry-600"
                    >
                      <Trash2 className="size-3.5" /> Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Offers & Summary Sidebar */}
          <div className="space-y-4">
            {activeOffers.length > 0 && hasAnyPriceConfirmed && (
              <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-cocoa-950">
                  <Tag className="size-4 text-berry-500" /> Apply Offer (Configurable)
                </h2>
                <form onSubmit={handleApplyCode} className="mt-3 flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code (e.g., MAX50)"
                    className="flex-1 rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold uppercase outline-none focus:border-berry-500"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-cocoa-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
                  >
                    Apply
                  </button>
                </form>
                <div className="mt-3 space-y-2">
                  {activeOffers.map((offer) => {
                    const isApplied = appliedOffer?.code === offer.code
                    const eligible = subtotal >= offer.minOrder
                    return (
                      <div
                        key={offer.id}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-ivory-100 px-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-extrabold text-cocoa-950">
                            {offer.code} · {offer.title}
                          </p>
                          <p className="text-[11px] text-cocoa-600">{offer.description}</p>
                        </div>
                        {isApplied ? (
                          <button
                            type="button"
                            onClick={() => removeOffer()}
                            className="rounded-lg bg-cocoa-950 px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!eligible}
                            onClick={() => {
                              applyOffer(offer.code)
                              toast(`Offer ${offer.code} applied`)
                            }}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                              eligible
                                ? 'bg-berry-500 text-white hover:bg-berry-600'
                                : 'cursor-not-allowed bg-ivory-200 text-cocoa-400'
                            }`}
                          >
                            {eligible ? 'Apply' : `Min ₹${offer.minOrder}`}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
              <h2 className="text-base font-extrabold text-cocoa-950">Bill Summary (Demo)</h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-cocoa-600">Items in cart</span>
                  <span className="font-bold">{itemCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cocoa-600">Item subtotal</span>
                  <span className="font-bold">
                    {hasAnyPriceConfirmed ? formatCurrency(subtotal) : 'Price to be confirmed'}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-bold text-pistachio-600">
                    <span>Offer discount ({appliedOffer?.code})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-cocoa-600">
                    Delivery charge{' '}
                    {fulfillmentType === 'delivery' && hasAnyPriceConfirmed && subtotal < freeDeliveryAbove
                      ? `(Free ≥ ₹${freeDeliveryAbove})`
                      : ''}
                  </span>
                  <span className="font-bold">
                    {deliveryCharge === 0 ? (
                      <span className="text-pistachio-600">FREE</span>
                    ) : (
                      formatCurrency(deliveryCharge)
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-dashed border-cocoa-200 pt-3 text-base font-extrabold">
                  <span>Total Payable</span>
                  <span>
                    {totalAmount !== null
                      ? `${formatCurrency(totalAmount)}${tbcItemCount > 0 ? ' + TBC' : ''}`
                      : 'Price to be confirmed'}
                  </span>
                </div>
              </div>

              {tbcItemCount > 0 && (
                <p className="mt-4 rounded-2xl bg-saffron-100 px-3.5 py-2.5 text-xs font-medium text-cocoa-800">
                  {tbcItemCount} item{tbcItemCount > 1 ? 's' : ''} currently have &ldquo;Price to be confirmed&rdquo;.
                </p>
              )}

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-berry-500 py-4 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
              >
                Proceed to Checkout <ArrowRight className="size-4" />
              </button>
              <Link
                to="/products"
                className="mt-2.5 block text-center text-xs font-bold text-cocoa-600 hover:text-berry-600"
              >
                + Add more items from menu
              </Link>
            </div>

            <DemoBanner title="Demo Notice" tone="ivory">
              Sample prices, delivery charges &amp; offers are editable in Admin → Settings &amp; Menu.
            </DemoBanner>
          </div>
        </div>
      )}
    </div>
  )
}
