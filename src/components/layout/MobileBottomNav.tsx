import { ChevronRight, Home, LayoutGrid, Search, ShoppingCart, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useCartSummary } from '@/hooks/useCartSummary'
import { useUIStore } from '@/store/uiStore'
import { formatShortPrice } from '@/utils/format'

export function MobileBottomNav() {
  const { itemCount, subtotal, hasAnyPriceConfirmed } = useCartSummary()
  const setCartDrawerOpen = useUIStore((s) => s.setCartDrawerOpen)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${
      isActive ? 'text-berry-600' : 'text-cocoa-600'
    }`

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 md:hidden">
      {itemCount > 0 && (
        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          className="mx-3 mb-2 flex w-[calc(100%-1.5rem)] items-center justify-between rounded-2xl bg-berry-500 px-4 py-3 text-white shadow-float"
        >
          <span className="flex items-center gap-2 text-xs font-bold">
            <ShoppingCart className="size-4" />
            {itemCount} item{itemCount > 1 ? 's' : ''} ·{' '}
            {hasAnyPriceConfirmed ? formatShortPrice(subtotal) : 'Price TBC'}
          </span>
          <span className="inline-flex items-center text-xs font-extrabold">
            View Cart <ChevronRight className="size-4" />
          </span>
        </button>
      )}
      <nav
        aria-label="Mobile navigation"
        className="flex border-t border-cocoa-950/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <NavLink to="/" end className={linkClass}>
          <Home className="size-5" /> Home
        </NavLink>
        <NavLink to="/categories" className={linkClass}>
          <LayoutGrid className="size-5" /> Categories
        </NavLink>
        <NavLink to="/search" className={linkClass}>
          <Search className="size-5" /> Search
        </NavLink>
        <NavLink to="/cart" className={linkClass}>
          <ShoppingCart className="size-5" /> Cart
        </NavLink>
        <NavLink to="/account" className={linkClass}>
          <UserRound className="size-5" /> Account
        </NavLink>
      </nav>
    </div>
  )
}
