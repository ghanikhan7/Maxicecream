import { ArrowRight, MapPin, ShoppingBag, Tag, Trash2, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Drawer } from '@/components/ui/Drawer'
import { DietaryBadge } from '@/components/ui/DietaryBadge'
import { QuantityControl } from '@/components/catalog/QuantityControl'
import { useCartSummary } from '@/hooks/useCartSummary'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'
import { formatCurrency, formatPrice } from '@/utils/format'

export function CartDrawer() {
  const open = useUIStore((s) => s.cartDrawerOpen)
  const setOpen = useUIStore((s) => s.setCartDrawerOpen)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const removeItem = useCartStore((s) => s.removeItem)
  const clearCart = useCartStore((s) => s.clearCart)
  const applyOffer = useCartStore((s) => s.applyOffer)
  const removeOffer = useCartStore((s) => s.removeOffer)
  const navigate = useNavigate()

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
    hasAnyPriceConfirmed,
    selectedOutlet,
  } = useCartSummary()

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title={itemCount > 0 ? `Your Cart (${itemCount})` : 'Your Cart'}
      subtitle={selectedOutlet ? `Outlet: ${selectedOutlet.locality}` : undefined}
      footer={
        itemCount > 0 && (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => go('/checkout')}
              className="flex w-full items-center justify-between rounded-2xl bg-berry-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
            >
              <span>
                {totalAmount !== null ? formatCurrency(totalAmount) : 'Price TBC'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                Proceed to Checkout <ArrowRight className="size-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => go('/cart')}
              className="w-full rounded-xl border border-cocoa-200 bg-ivory-100 py-2.5 text-xs font-bold text-cocoa-800 transition hover:bg-ivory-200"
            >
              View Full Cart &amp; Offers
            </button>
          </div>
        )
      }
    >
      {itemCount === 0 ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="mb-4 grid size-20 place-items-center rounded-full bg-saffron-100 text-cocoa-800">
            <ShoppingBag className="size-9" />
          </div>
          <h3 className="text-lg font-extrabold text-cocoa-950">Your cart is empty</h3>
          <p className="mt-1 max-w-xs text-sm text-cocoa-600">
            Explore ice creams, sundaes, milkshakes, bakery pastries and snacks from our Hyderabad outlets.
          </p>
          <button
            type="button"
            onClick={() => go('/products')}
            className="mt-6 rounded-2xl bg-cocoa-950 px-6 py-3 text-sm font-bold text-ivory-100 transition hover:bg-cocoa-800"
          >
            Browse Full Menu
          </button>
        </div>
      ) : (
        <div className="space-y-4 p-4">
          {/* Free delivery progress */}
          {hasAnyPriceConfirmed && (
            <div className="rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-cocoa-950/5">
              <div className="flex items-center gap-2 text-xs font-bold text-cocoa-950">
                <Zap className="size-4 shrink-0 fill-saffron-400 text-saffron-500" />
                {deliveryCharge === 0
                  ? 'Free demo delivery unlocked!'
                  : `Add ${formatCurrency(freeDeliveryAbove - subtotal)} more for free delivery`}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory-200">
                <div
                  className="h-full rounded-full bg-berry-500 transition-all"
                  style={{ width: `${Math.min(100, (subtotal / freeDeliveryAbove) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {selectedOutlet && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-cocoa-950/5">
              <div className="flex min-w-0 items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-berry-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-cocoa-950">
                    {selectedOutlet.name}
                  </p>
                  <p className="truncate text-[11px] text-cocoa-600">
                    {selectedOutlet.address ?? selectedOutlet.addressNote}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setOutletModalOpen(true)
                }}
                className="shrink-0 text-xs font-bold text-berry-600 hover:underline"
              >
                Change
              </button>
            </div>
          )}

          <ul className="divide-y divide-cocoa-950/5 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-cocoa-950/5">
            {lines.map(({ product, lineTotal }) => (
              <li key={product.id} className="flex items-center gap-3 p-3">
                <img
                  src={product.imageUrl}
                  alt=""
                  className="size-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge dietary={product.dietary} />
                    <p className="truncate text-sm font-bold text-cocoa-950">{product.name}</p>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-cocoa-600">
                    {lineTotal !== null ? formatPrice(lineTotal) : 'Price to be confirmed'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <QuantityControl productId={product.id} productName={product.name} />
                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-cocoa-400 hover:text-berry-600"
                  >
                    <Trash2 className="size-3" /> Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Quick Offer Pills */}
          {activeOffers.length > 0 && hasAnyPriceConfirmed && (
            <div className="rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-cocoa-950/5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-cocoa-950">
                <Tag className="size-3.5 text-berry-500" /> Available Demo Offers
              </p>
              <div className="space-y-2">
                {activeOffers.map((offer) => {
                  const isApplied = appliedOffer?.code === offer.code
                  const eligible = subtotal >= offer.minOrder
                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-ivory-100 px-3 py-2 text-xs"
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
                          className="shrink-0 rounded-lg bg-cocoa-950 px-2.5 py-1 text-[11px] font-bold text-white"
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
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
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

          <div className="space-y-2 rounded-2xl bg-white p-4 text-sm shadow-soft ring-1 ring-cocoa-950/5">
            <p className="font-extrabold text-cocoa-950">Bill Summary (Demo)</p>
            <div className="flex justify-between text-xs">
              <span className="text-cocoa-600">Item Subtotal</span>
              <span className="font-bold">
                {hasAnyPriceConfirmed ? formatCurrency(subtotal) : 'Price TBC'}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs font-bold text-pistachio-600">
                <span>Offer Discount ({appliedOffer?.code})</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-cocoa-600">Delivery Charge (Editable in Admin)</span>
              <span className="font-bold">
                {deliveryCharge === 0 ? (
                  <span className="text-pistachio-600">FREE</span>
                ) : (
                  formatCurrency(deliveryCharge)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-dashed border-cocoa-200 pt-2 text-sm font-extrabold">
              <span>Total</span>
              <span>{totalAmount !== null ? formatCurrency(totalAmount) : 'Price TBC'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              clearCart()
              toast('Cart cleared')
            }}
            className="w-full py-1 text-center text-xs font-bold text-cocoa-400 hover:text-berry-600"
          >
            Clear Cart
          </button>
        </div>
      )}
    </Drawer>
  )
}
