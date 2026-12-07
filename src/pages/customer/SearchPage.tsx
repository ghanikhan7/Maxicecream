import { Search, SearchX, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { useFilteredProducts } from '@/hooks/useFilteredProducts'
import { ProductCard } from '@/components/catalog/ProductCard'
import type { DietaryType } from '@/types'

const suggestions = ['Vanilla', 'Mithai', 'Kulfi', 'Sundae', 'Milkshake', 'Pizza', 'Burger', 'Lollipop']

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [categoryId, setCategoryId] = useState('all')
  const [dietary, setDietary] = useState<'all' | DietaryType>('all')

  const categories = useCatalogStore((s) => s.categories).filter((c) => c.visible)
  const results = useFilteredProducts({ query: q, categoryId, dietary })

  const updateQuery = (next: string) => {
    if (next) setParams({ q: next })
    else setParams({})
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6">
      <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
        <div className="flex items-center gap-3 rounded-2xl border border-cocoa-200 bg-ivory-100 px-4 py-3">
          <Search className="size-5 text-cocoa-400" />
          <input
            value={q}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search Max Ice Cream flavours, sundaes, milkshakes, pizzas..."
            className="w-full bg-transparent text-sm font-medium outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="Clear search"
              className="grid size-7 place-items-center rounded-full bg-ivory-200 text-cocoa-600 hover:bg-cocoa-950 hover:text-white"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                categoryId === 'all'
                  ? 'bg-cocoa-950 text-white'
                  : 'bg-ivory-200 text-cocoa-800'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  categoryId === cat.id
                    ? 'bg-cocoa-950 text-white'
                    : 'bg-ivory-200 text-cocoa-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-ivory-100 p-1">
            {(['all', 'veg', 'non-veg'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDietary(d)}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  dietary === d ? 'bg-cocoa-950 text-white' : 'text-cocoa-600'
                }`}
              >
                {d === 'all' ? 'All' : d === 'veg' ? 'Veg' : 'Non-Veg'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-cocoa-950">
          {q.trim() ? (
            <>
              {results.length} result{results.length === 1 ? '' : 's'} for{' '}
              <span className="text-berry-600">&ldquo;{q}&rdquo;</span>
            </>
          ) : (
            `Showing ${results.length} menu items`
          )}
        </h1>
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-16 text-center shadow-soft">
          <SearchX className="mb-3 size-10 text-cocoa-400" />
          <h2 className="text-base font-extrabold text-cocoa-950">No matching items found</h2>
          <p className="mt-1 text-sm text-cocoa-600">
            Try one of these popular terms from the Max Ice Cream catalogue:
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {suggestions.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => updateQuery(term)}
                className="rounded-full bg-ivory-200 px-3.5 py-1.5 text-xs font-bold text-cocoa-800 hover:bg-saffron-400"
              >
                {term}
              </button>
            ))}
          </div>
          <Link
            to="/products"
            className="mt-6 rounded-xl bg-cocoa-950 px-5 py-2.5 text-xs font-bold text-white"
          >
            Browse Full Menu
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
