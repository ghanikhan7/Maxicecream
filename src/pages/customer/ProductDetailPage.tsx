import { ArrowLeft, Heart, MapPin, ShoppingCart } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useCustomerStore } from '@/store/customerStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useUIStore } from '@/store/uiStore'
import { DietaryBadge } from '@/components/ui/DietaryBadge'
import { QuantityControl } from '@/components/catalog/QuantityControl'
import { ProductCard } from '@/components/catalog/ProductCard'
import { formatPrice } from '@/utils/format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const products = useCatalogStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)
  const outlets = useCatalogStore((s) => s.outlets)
  const pricingMode = useSettingsStore((s) => s.pricingMode)

  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const itemQty = useCartStore((s) => (id ? s.items[id] ?? 0 : 0))
  const setCartDrawerOpen = useUIStore((s) => s.setCartDrawerOpen)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const liked = useCustomerStore((s) => (id ? s.wishlist.includes(id) : false))
  const toggleWishlist = useCustomerStore((s) => s.toggleWishlist)

  const product = products.find((p) => p.id === id)
  if (!product) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-950">Product not found</h1>
        <p className="mt-2 text-sm text-cocoa-600">
          This menu item may have been removed or the URL is incorrect.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-2xl bg-cocoa-950 px-5 py-3 text-sm font-bold text-white"
        >
          Back to Menu
        </Link>
      </div>
    )
  }

  const effectivePrice = pricingMode === 'tbc-only' ? null : product.price
  const category = categories.find((c) => c.id === product.categoryId)
  const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0]
  const related = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pt-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-cocoa-600 hover:text-berry-600"
        >
          <ArrowLeft className="size-4" /> Back
        </button>

        <div className="grid gap-8 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5 md:grid-cols-2 md:p-8">
          <div className="relative overflow-hidden rounded-2xl bg-ivory-200">
            <img
              src={product.imageUrl}
              alt={`${product.name} (illustrative image)`}
              className="aspect-[4/3] size-full object-cover"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-cocoa-800 backdrop-blur-sm">
              Illustrative stock photograph
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <DietaryBadge dietary={product.dietary} showLabel />
              {category && (
                <Link
                  to={`/category/${category.slug}`}
                  className="rounded-full bg-ivory-200 px-3 py-1 text-xs font-bold text-cocoa-800 hover:bg-saffron-100"
                >
                  {category.name}
                </Link>
              )}
              {!product.available && (
                <span className="rounded-full bg-ivory-200 px-3 py-1 text-xs font-bold text-cocoa-600">
                  Marked Unavailable in Demo
                </span>
              )}
            </div>

            <h1 className="font-display-title mt-3 text-cocoa-950">{product.name}</h1>

            {product.servingInfo && (
              <p className="mt-1 text-sm font-semibold text-cocoa-400">
                Serving / Pack: {product.servingInfo}
              </p>
            )}

            <p className="mt-4 text-sm leading-relaxed text-cocoa-600 sm:text-base">
              {product.description}
            </p>

            <div className="mt-6 rounded-2xl bg-ivory-100 p-4">
              <p className="text-xs font-bold tracking-wider text-cocoa-400 uppercase">
                {effectivePrice !== null ? 'Demo Price (Editable in Admin)' : 'Price Status'}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-cocoa-950">
                {formatPrice(effectivePrice)}
              </p>
              <p className="mt-1 text-xs text-cocoa-600">
                Sample demo price — final client menu pricing can be updated anytime in Admin → Menu &amp; Categories.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-cocoa-200 p-3.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-berry-500" />
                <div>
                  <p className="font-extrabold text-cocoa-950">{selectedOutlet?.name}</p>
                  <p className="text-cocoa-600">{product.availabilityNote}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOutletModalOpen(true)}
                className="shrink-0 font-bold text-berry-600 hover:underline"
              >
                Switch
              </button>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
              <QuantityControl
                productId={product.id}
                productName={product.name}
                disabled={!product.available}
                size="lg"
              />

              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id)
                  toast(added ? 'Saved to favourites' : 'Removed from favourites')
                }}
                aria-pressed={liked}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-cocoa-200 bg-white px-4 text-sm font-bold text-cocoa-800 transition hover:border-berry-500"
              >
                <Heart className={`size-4 ${liked ? 'fill-berry-500 text-berry-500' : ''}`} />
                {liked ? 'Saved' : 'Save'}
              </button>

              {itemQty > 0 && (
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-cocoa-950 px-5 text-sm font-extrabold text-ivory-100 transition hover:bg-cocoa-800"
                >
                  <ShoppingCart className="size-4" /> View Cart
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-cocoa-950">
            More from {category?.name}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
