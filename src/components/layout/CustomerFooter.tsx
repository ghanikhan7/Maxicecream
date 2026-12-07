import { Link } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { IMAGE_DISCLAIMER } from '@/data/images'
import { useCatalogStore } from '@/store/catalogStore'

export function CustomerFooter() {
  const categories = useCatalogStore((s) => s.categories).filter((c) => c.visible)
  const outlets = useCatalogStore((s) => s.outlets)

  return (
    <footer className="mt-16 bg-cocoa-950 pb-28 text-ivory-100 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_1.5fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory-200/75">
            Client presentation demo for a modern Max Ice Cream online ordering platform across Hyderabad outlets, featuring ice creams, sundaes, milkshakes and café favourites.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/outlets"
              className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-ivory-100 transition hover:bg-white/20"
            >
              View All 8 Outlets
            </Link>
            <Link
              to="/admin"
              className="rounded-xl bg-saffron-400 px-3.5 py-2 text-xs font-extrabold text-cocoa-950 transition hover:bg-saffron-500"
            >
              Management Dashboard →
            </Link>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold tracking-widest text-saffron-400 uppercase">
            Menu Categories
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.slug}`} className="text-ivory-200/80 hover:text-saffron-400">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold tracking-widest text-saffron-400 uppercase">
            Hyderabad Outlets
          </p>
          <ul className="space-y-1.5 text-xs text-ivory-200/80">
            {outlets.map((o) => (
              <li key={o.id}>
                <Link to="/outlets" className="hover:text-saffron-400">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl border-t border-white/10 px-4 pt-6 text-xs leading-relaxed text-ivory-200/55">
        <p>
          Presentation Demo Only — Prices, delivery charges and offers are sample demo values editable by the client. Simulated checkout, payment, and route tracking do not process real orders or live GPS.
        </p>
        <p className="mt-1">{IMAGE_DISCLAIMER}</p>
      </div>
    </footer>
  )
}
