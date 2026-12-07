import { ArrowRight, Check, MapPin, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCatalogStore } from '@/store/catalogStore'
import { useCartStore } from '@/store/cartStore'
import { useUIStore } from '@/store/uiStore'
import { catalogImages } from '@/data/images'
import { CategoryCard } from '@/components/catalog/CategoryCard'
import { ProductCard } from '@/components/catalog/ProductCard'
import { DemoBanner } from '@/components/ui/DemoBanner'

export default function HomePage() {
  const outlets = useCatalogStore((s) => s.outlets)
  const categories = useCatalogStore((s) => s.categories).filter((c) => c.visible)
  const products = useCatalogStore((s) => s.products)

  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const setOutlet = useCartStore((s) => s.setOutlet)
  const setOutletModalOpen = useUIStore((s) => s.setOutletModalOpen)
  const toast = useUIStore((s) => s.toast)

  const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0]

  const countByCategory = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.categoryId] = (acc[p.categoryId] ?? 0) + 1
    return acc
  }, {})

  const iceCreamFeatured = products
    .filter((p) =>
      ['regular-ice-creams', 'premium-ice-creams', 'natural-fruit-ice-creams', 'sundaes', 'special-ice-cream-treats', 'sticks-and-kulfi', 'cornetto-king-cone'].includes(
        p.categoryId,
      ) && p.featured,
    )
    .slice(0, 8)

  const cafeFeatured = products
    .filter((p) =>
      ['milkshakes', 'sandwiches', 'burgers', 'pizza', 'pastries', 'chicken-snacks'].includes(
        p.categoryId,
      ) && p.featured,
    )
    .slice(0, 8)

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pt-4 md:space-y-16 md:pt-6">
      {/* Hero Section */}
      <section className="grid gap-4 lg:grid-cols-[1.85fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative isolate overflow-hidden rounded-[2rem] bg-cocoa-950 p-6 text-ivory-100 sm:p-9 md:p-11"
        >
          <div className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-berry-500/30 blur-3xl" />
          <div className="absolute -bottom-24 left-10 -z-10 size-72 rounded-full bg-saffron-400/20 blur-3xl" />

          <div className="grid items-center gap-7 md:grid-cols-[1.15fr_0.95fr]">
            <div>
              <button
                type="button"
                onClick={() => setOutletModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-saffron-400 ring-1 ring-white/15 transition hover:bg-white/15"
              >
                <MapPin className="size-3.5" />
                <span>Outlet: {selectedOutlet?.locality}</span>
                <span className="text-ivory-200/70">· Change</span>
              </button>

              <h1 className="font-display-hero mt-4">
                Hyderabad’s favourite scoops, sundaes &amp; café bites.
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ivory-200/80 sm:text-base">
                Browse Max Ice Cream’s full parlour and bakery menu across 8 Hyderabad outlets — from Classic &amp; Premium scoops to Sundaes, Milkshakes, Pizzas and Chicken Snacks.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-2xl bg-berry-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-float transition hover:bg-berry-600"
                >
                  Explore Full Menu <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/outlets"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3.5 text-sm font-bold text-ivory-100 ring-1 ring-white/20 transition hover:bg-white/15"
                >
                  8 Hyderabad Outlets
                </Link>
              </div>
            </div>

            <div className="relative">
              <img
                src={catalogImages.heroDesserts}
                alt="Assorted ice cream cones and desserts (illustrative stock image)"
                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl ring-2 ring-white/10 md:aspect-square"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-cocoa-950/85 px-3 py-1 text-[11px] font-semibold text-ivory-100 backdrop-blur-sm">
                Illustrative demo imagery
              </span>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Link
            to="/category/premium-ice-creams"
            className="group relative flex min-h-44 overflow-hidden rounded-[1.75rem] bg-saffron-100 p-6 ring-1 ring-cocoa-950/5 transition hover:shadow-card"
          >
            <div className="relative z-10 flex max-w-[60%] flex-col">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold tracking-wider text-berry-600 uppercase">
                <Sparkles className="size-3.5" /> Signature Range
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-cocoa-950">
                Premium &amp; Mithai Flavours
              </h2>
              <p className="mt-1 text-xs text-cocoa-600">
                Malai Kulfi, Arabian Mithai Made, Dry Fruits Dhamaka &amp; more.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-extrabold text-cocoa-950">
                View collection <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src={catalogImages.premiumIceCream}
              alt=""
              className="absolute -bottom-3 -right-4 size-36 rotate-6 rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:rotate-0 group-hover:scale-105"
            />
          </Link>

          <Link
            to="/category/sundaes"
            className="group relative flex min-h-44 overflow-hidden rounded-[1.75rem] bg-berry-50 p-6 ring-1 ring-berry-500/15 transition hover:shadow-card"
          >
            <div className="relative z-10 flex max-w-[60%] flex-col">
              <span className="text-[11px] font-extrabold tracking-wider text-berry-600 uppercase">
                Parlour &amp; Café
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-cocoa-950">
                Sundaes, Shakes &amp; Grill
              </h2>
              <p className="mt-1 text-xs text-cocoa-600">
                Hot Brownie Fudge Sundae, thick milkshakes, burgers &amp; pizzas.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-extrabold text-berry-600">
                Browse café menu <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src={catalogImages.sundae}
              alt=""
              className="absolute -bottom-3 -right-4 size-36 -rotate-6 rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:rotate-0 group-hover:scale-105"
            />
          </Link>
        </div>
      </section>

      <DemoBanner title="Client Presentation Demo" tone="ivory">
        Sample demo prices, delivery charges &amp; offers are editable in the{' '}
        <Link to="/admin/menu" className="font-bold text-berry-600 underline">
          Admin Menu &amp; Settings
        </Link>
        , or you can switch to &ldquo;Price to be confirmed&rdquo; mode anytime.
      </DemoBanner>

      {/* Shop by Category — All 14 Categories */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
              Complete Menu
            </p>
            <h2 className="font-display-title mt-0.5 text-cocoa-950">Shop by Category</h2>
          </div>
          <Link to="/categories" className="text-sm font-extrabold text-berry-600 hover:underline">
            All {categories.length} categories →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} itemCount={countByCategory[cat.id] ?? 0} />
          ))}
        </div>
      </section>

      {/* Featured Ice Creams & Sundaes */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
              Frozen Selection
            </p>
            <h2 className="font-display-title mt-0.5 text-cocoa-950">
              Popular Scoops, Kulfis &amp; Sundaes
            </h2>
          </div>
          <Link to="/products" className="text-sm font-extrabold text-berry-600 hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {iceCreamFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Café, Bakery & Snacks */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
              Shakes, Bakery &amp; Fast Food
            </p>
            <h2 className="font-display-title mt-0.5 text-cocoa-950">
              Milkshakes, Burgers, Pizza &amp; Pastries
            </h2>
          </div>
          <Link to="/category/milkshakes" className="text-sm font-extrabold text-berry-600 hover:underline">
            Explore café →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {cafeFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8 Hyderabad Outlets */}
      <section className="rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-cocoa-950/5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
              Hyderabad Locations
            </p>
            <h2 className="font-display-title mt-0.5 text-cocoa-950">
              Choose from {outlets.length} Max Ice Cream Outlets
            </h2>
          </div>
          <Link
            to="/outlets"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ivory-200 px-4 py-2 text-xs font-extrabold text-cocoa-950 transition hover:bg-cocoa-950 hover:text-white"
          >
            Full Outlet Directory →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {outlets.map((o) => {
            const active = o.id === selectedOutletId
            const paused = o.status === 'paused'
            return (
              <div
                key={o.id}
                className={`flex flex-col rounded-2xl border p-4 transition ${
                  active
                    ? 'border-berry-500 bg-berry-50/50'
                    : 'border-cocoa-950/10 bg-ivory-100/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-extrabold text-berry-600">{o.locality}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      paused
                        ? 'bg-ivory-200 text-cocoa-600'
                        : 'bg-pistachio-50 text-pistachio-600'
                    }`}
                  >
                    {paused ? 'Paused' : 'Active'}
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-extrabold leading-snug text-cocoa-950">{o.name}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-cocoa-600">
                  {o.address ?? o.addressNote ?? 'Address to be confirmed'}
                </p>
                <button
                  type="button"
                  disabled={paused}
                  onClick={() => {
                    setOutlet(o.id)
                    toast(`Active outlet switched to ${o.locality}`)
                  }}
                  className={`mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    active
                      ? 'bg-berry-500 text-white'
                      : 'bg-white text-cocoa-950 ring-1 ring-cocoa-200 hover:bg-cocoa-950 hover:text-white'
                  } ${paused ? 'cursor-not-allowed opacity-50' : ''}`}
                >
                  {active ? (
                    <>
                      <Check className="size-3.5" /> Selected Outlet
                    </>
                  ) : (
                    'Select Outlet'
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Presentation Switch Callout */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-cocoa-950 p-6 text-ivory-100 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold tracking-widest text-saffron-400 uppercase">
            Management &amp; Configuration
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            Configure prices, outlet status &amp; track demo orders
          </h2>
          <p className="mt-1 max-w-xl text-sm text-ivory-200/75">
            Switch to the Management Dashboard to update product prices, toggle availability, or manage sample orders in real time.
          </p>
        </div>
        <Link
          to="/admin"
          className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-saffron-400 px-5 py-3 text-sm font-extrabold text-cocoa-950 transition hover:bg-saffron-500"
        >
          <SlidersHorizontal className="size-4" /> Open Management Dashboard
        </Link>
      </section>
    </div>
  )
}
