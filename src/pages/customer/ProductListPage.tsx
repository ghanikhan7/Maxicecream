import { MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'
import { useFilteredProducts } from '@/hooks/useFilteredProducts'
import { ProductCard } from '@/components/catalog/ProductCard'
import type { DietaryType } from '@/types'

export default function ProductListPage() {
  const { slug = 'all' } = useParams()
  const categories = useCatalogStore((s) => s.categories).filter((c) => c.visible)
  const outlets = useCatalogStore((s) => s.outlets)
  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)

  const [query, setQuery] = useState('')
  const [dietary, setDietary] = useState<'all' | DietaryType>('all')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const currentCategory = categories.find((c) => c.slug === slug)
  const categoryId = currentCategory ? currentCategory.id : 'all'

  const filtered = useFilteredProducts({
    categoryId,
    query,
    dietary,
    onlyAvailable,
  })

  const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0]

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5">
      {/* Breadcrumb & Active Outlet */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="text-xs font-semibold text-cocoa-600" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-berry-600">
            Home
          </Link>{' '}
          /{' '}
          <Link to="/categories" className="hover:text-berry-600">
            Categories
          </Link>{' '}
          /{' '}
          <span className="text-cocoa-950">{currentCategory?.name ?? 'All Products'}</span>
        </nav>

        <button
          type="button"
          onClick={() => setOutletModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-cocoa-800 shadow-soft ring-1 ring-cocoa-950/10 hover:border-berry-500"
        >
          <MapPin className="size-3.5 text-berry-500" />
          {selectedOutlet?.locality} · Change
        </button>
      </div>

      {/* Mobile horizontal category strip */}
      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 lg:hidden">
        <Link
          to="/products"
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
            categoryId === 'all'
              ? 'bg-cocoa-950 text-ivory-100'
              : 'bg-white text-cocoa-800 ring-1 ring-cocoa-950/10'
          }`}
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.slug}`}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition ${
              cat.id === categoryId
                ? 'bg-cocoa-950 text-ivory-100'
                : 'bg-white text-cocoa-800 ring-1 ring-cocoa-950/10'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Desktop Zepto-style left category sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 overflow-hidden rounded-3xl bg-white p-2 shadow-soft ring-1 ring-cocoa-950/5">
            <p className="px-3 py-2 text-[11px] font-extrabold tracking-wider text-cocoa-400 uppercase">
              Categories ({categories.length})
            </p>
            <ul className="space-y-1">
              <li>
                <Link
                  to="/products"
                  className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-xs font-bold transition ${
                    categoryId === 'all'
                      ? 'bg-berry-50 text-berry-600'
                      : 'text-cocoa-800 hover:bg-ivory-100'
                  }`}
                >
                  <span>All Menu Items</span>
                </Link>
              </li>
              {categories.map((cat) => {
                const active = cat.id === categoryId
                return (
                  <li key={cat.id}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className={`flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-xs font-bold transition ${
                        active
                          ? 'bg-berry-50 font-extrabold text-berry-600'
                          : 'text-cocoa-800 hover:bg-ivory-100'
                      }`}
                    >
                      <img
                        src={cat.imageUrl}
                        alt=""
                        className="size-8 shrink-0 rounded-lg object-cover"
                      />
                      <span className="line-clamp-2 leading-tight">{cat.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>

        {/* Main product listing */}
        <div>
          <div className="mb-5 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display-title text-cocoa-950">
                  {currentCategory?.name ?? 'All Menu Items'}
                </h1>
                <p className="mt-1 text-sm text-cocoa-600">
                  {currentCategory?.description ??
                    'Complete researched Max Ice Cream parlour, bakery and café selection.'}
                </p>
              </div>
              <span className="rounded-full bg-ivory-200 px-3 py-1 text-xs font-extrabold text-cocoa-800">
                {filtered.length} item{filtered.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Filter controls */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-cocoa-950/5 pt-4">
              <div className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2">
                <Search className="size-4 text-cocoa-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter within this list..."
                  className="w-full bg-transparent text-xs font-medium outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-xl bg-ivory-100 p-1">
                {(['all', 'veg', 'non-veg'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDietary(d)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                      dietary === d
                        ? 'bg-cocoa-950 text-white'
                        : 'text-cocoa-600 hover:text-cocoa-950'
                    }`}
                  >
                    {d === 'all' ? 'All' : d === 'veg' ? 'Veg' : 'Non-Veg'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  onlyAvailable
                    ? 'border-berry-500 bg-berry-50 text-berry-600'
                    : 'border-cocoa-200 bg-white text-cocoa-600'
                }`}
              >
                <SlidersHorizontal className="size-3.5" />
                Available Only
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white py-16 text-center shadow-soft">
              <p className="text-base font-extrabold text-cocoa-950">No matching products</p>
              <p className="mt-1 text-xs text-cocoa-600">
                Try clearing your dietary or search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setDietary('all')
                  setOnlyAvailable(false)
                }}
                className="mt-4 rounded-xl bg-cocoa-950 px-4 py-2 text-xs font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
