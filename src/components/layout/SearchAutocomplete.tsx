import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { formatShortPrice } from '@/utils/format'

const quickTerms = ['Vanilla', 'Mithai', 'Kulfi', 'Sundae', 'Milkshake', 'Pizza', 'Chicken']

export function SearchAutocomplete({ className = '' }: { className?: string }) {
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const products = useCatalogStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const term = q.trim().toLowerCase()
  const matchedProducts = term
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term),
        )
        .slice(0, 5)
    : []

  const matchedCategories = term
    ? categories
        .filter((c) => c.visible && c.name.toLowerCase().includes(term))
        .slice(0, 3)
    : []

  const submitSearch = (target = q) => {
    const clean = target.trim()
    if (!clean) {
      inputRef.current?.focus()
      return
    }
    setQ(clean)
    setOpen(false)
    navigate(`/search?q=${encodeURIComponent(clean)}`)
  }

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submitSearch()
        }}
        className={`flex h-11 items-center gap-2 rounded-2xl border bg-white px-3.5 transition-all ${
          open ? 'border-berry-500 shadow-card' : 'border-cocoa-200 shadow-soft'
        }`}
      >
        <button type="submit" aria-label="Search menu" className="text-cocoa-400 hover:text-berry-600">
          <Search className="size-4" />
        </button>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Search ice creams, kulfi, milkshakes, pizza..."
          aria-label="Search Max Ice Cream menu"
          className="w-full bg-transparent text-sm font-medium text-cocoa-950 placeholder:text-cocoa-400 outline-none"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ('')
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
            className="grid size-6 shrink-0 place-items-center rounded-full bg-ivory-200 text-cocoa-600 hover:bg-cocoa-950 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        )}
      </form>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute inset-x-0 top-12 z-40 overflow-hidden rounded-2xl bg-white p-2.5 shadow-card ring-1 ring-cocoa-950/10"
          >
            {!term ? (
              <div className="p-1.5">
                <p className="mb-2 text-[11px] font-bold tracking-wider text-cocoa-400 uppercase">
                  Quick search suggestions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickTerms.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => submitSearch(item)}
                      className="rounded-full bg-ivory-200 px-3 py-1 text-xs font-bold text-cocoa-800 transition hover:bg-saffron-400 hover:text-cocoa-950"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : matchedProducts.length === 0 && matchedCategories.length === 0 ? (
              <p className="p-3 text-xs text-cocoa-600">
                No instant matches for &ldquo;{q}&rdquo;. Press Enter to view search page.
              </p>
            ) : (
              <div className="space-y-1">
                {matchedCategories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      navigate(`/category/${c.slug}`)
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-ivory-100 px-3 py-2 text-left text-xs font-bold text-cocoa-800 hover:bg-saffron-100"
                  >
                    <span>Category: {c.name}</span>
                    <ArrowUpRight className="size-3.5 text-cocoa-400" />
                  </button>
                ))}
                {matchedProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      navigate(`/product/${p.id}`)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-ivory-100"
                  >
                    <img src={p.imageUrl} alt="" className="size-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-cocoa-950">{p.name}</p>
                      <p className="text-[11px] text-cocoa-600">{formatShortPrice(p.price)}</p>
                    </div>
                    <ArrowUpRight className="size-4 text-cocoa-400" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => submitSearch()}
                  className="mt-1 w-full rounded-xl bg-berry-50 py-2 text-xs font-extrabold text-berry-600 hover:bg-berry-100"
                >
                  View all results for &ldquo;{q}&rdquo;
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
