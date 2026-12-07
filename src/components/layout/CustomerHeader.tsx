import { ChevronDown, LayoutDashboard, MapPin, ShoppingCart, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { SearchAutocomplete } from './SearchAutocomplete'
import { useCartSummary } from '@/hooks/useCartSummary'
import { useUIStore } from '@/store/uiStore'
import { formatShortPrice } from '@/utils/format'

export function CustomerHeader() {
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const setCartDrawerOpen = useUIStore((s) => s.setCartDrawerOpen)
  const { itemCount, subtotal, hasAnyPriceConfirmed, selectedOutlet } = useCartSummary()

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa-950/10 bg-ivory-100/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 md:gap-5">
        <Logo />

        <button
          type="button"
          onClick={() => setOutletModalOpen(true)}
          className="group min-w-0 flex-1 rounded-xl px-2 py-1 text-left transition hover:bg-ivory-200 md:max-w-64 md:flex-none"
          aria-label="Select Hyderabad outlet"
        >
          <span className="flex items-center gap-1 text-xs font-extrabold text-cocoa-950">
            <MapPin className="size-3.5 shrink-0 text-berry-500" />
            <span className="truncate">{selectedOutlet?.locality ?? 'Select Outlet'}</span>
            <ChevronDown className="size-3.5 shrink-0 text-cocoa-400" />
          </span>
          <span className="block truncate text-[11px] font-medium text-cocoa-600">
            {selectedOutlet?.name ?? 'Choose Hyderabad outlet'}
          </span>
        </button>

        <SearchAutocomplete className="hidden flex-1 md:block" />

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="hidden items-center gap-1.5 rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-xs font-bold text-cocoa-800 transition hover:border-cocoa-950 hover:bg-cocoa-950 hover:text-white lg:inline-flex"
          >
            <LayoutDashboard className="size-3.5" />
            Dashboard
          </Link>

          <Link
            to="/account"
            aria-label="Customer Account"
            className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-cocoa-800 transition hover:bg-ivory-200"
          >
            <span className="grid size-8 place-items-center rounded-full bg-white shadow-soft ring-1 ring-cocoa-950/10">
              <UserRound className="size-4" />
            </span>
            <span className="hidden xl:inline">Account</span>
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label={`Open cart, ${itemCount} items`}
            className="hidden h-11 items-center gap-2.5 rounded-2xl bg-berry-500 px-4 text-xs font-extrabold text-white shadow-float transition hover:bg-berry-600 md:flex"
          >
            <ShoppingCart className="size-4" />
            {itemCount > 0 ? (
              <span className="text-left leading-tight">
                {itemCount} item{itemCount > 1 ? 's' : ''}
                <br />
                <span>{hasAnyPriceConfirmed ? formatShortPrice(subtotal) : 'Price TBC'}</span>
              </span>
            ) : (
              <span>My Cart</span>
            )}
          </button>
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <SearchAutocomplete />
      </div>
    </header>
  )
}
