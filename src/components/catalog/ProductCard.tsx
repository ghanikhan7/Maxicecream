import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Product } from '@/types'
import { DietaryBadge } from '@/components/ui/DietaryBadge'
import { QuantityControl } from './QuantityControl'
import { formatPrice } from '@/utils/format'
import { useCustomerStore } from '@/store/customerStore'
import { useUIStore } from '@/store/uiStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useSettingsStore } from '@/store/settingsStore'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const liked = useCustomerStore((s) => s.wishlist.includes(product.id))
  const toggleWishlist = useCustomerStore((s) => s.toggleWishlist)
  const toast = useUIStore((s) => s.toast)
  const categories = useCatalogStore((s) => s.categories)
  const pricingMode = useSettingsStore((s) => s.pricingMode)

  const categoryName = categories.find((c) => c.id === product.categoryId)?.name
  const effectivePrice = pricingMode === 'tbc-only' ? null : product.price

  const onWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const added = toggleWishlist(product.id)
    toast(added ? `${product.name} saved to favourites` : `Removed from favourites`)
  }

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-white p-2.5 shadow-soft ring-1 ring-cocoa-950/5 transition-shadow hover:shadow-card ${
        !product.available ? 'opacity-70' : ''
      }`}
    >
      <Link to={`/product/${product.id}`} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-ivory-200">
        <img
          src={product.imageUrl}
          alt={`${product.name} (illustrative image)`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-cocoa-800 backdrop-blur-sm">
          Illustrative
        </span>
        <button
          type="button"
          onClick={onWishlist}
          aria-label={liked ? 'Remove from favourites' : 'Save to favourites'}
          aria-pressed={liked}
          className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition hover:scale-105"
        >
          <Heart className={`size-4 ${liked ? 'fill-berry-500 text-berry-500' : 'text-cocoa-600'}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-2.5">
        <div className="mb-1 flex items-center justify-between gap-2">
          <DietaryBadge dietary={product.dietary} />
          {categoryName && (
            <span className="truncate text-[11px] font-semibold text-cocoa-400">{categoryName}</span>
          )}
        </div>

        <Link to={`/product/${product.id}`} className="block">
          <h3 className="line-clamp-2 min-h-[2.4rem] text-sm font-bold leading-snug text-cocoa-950 transition-colors group-hover:text-berry-600">
            {product.name}
          </h3>
        </Link>

        {product.servingInfo && (
          <p className="mt-0.5 text-xs text-cocoa-400">{product.servingInfo}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {effectivePrice !== null ? (
              <div>
                <p className="text-[15px] font-extrabold text-cocoa-950">{formatPrice(effectivePrice)}</p>
                <p className="text-[10px] font-medium text-cocoa-400">Sample price</p>
              </div>
            ) : (
              <p className="text-[11px] font-bold leading-tight text-cocoa-600">
                Price to be confirmed
              </p>
            )}
          </div>
          <QuantityControl
            productId={product.id}
            productName={product.name}
            disabled={!product.available}
          />
        </div>
      </div>
    </motion.article>
  )
}
