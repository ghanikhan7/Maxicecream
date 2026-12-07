import { Link } from 'react-router-dom'
import { useCatalogStore } from '@/store/catalogStore'
import { CategoryCard } from '@/components/catalog/CategoryCard'
import type { CategoryGroup } from '@/types'

const groupMeta: { key: CategoryGroup; title: string; subtitle: string }[] = [
  {
    key: 'ice-creams',
    title: 'Ice Creams, Cones & Kulfi',
    subtitle: 'Regular scoops, premium 1L blends, natural fruits, sandwiches, sticks and cones.',
  },
  {
    key: 'desserts-drinks',
    title: 'Sundaes, Special Treats & Milkshakes',
    subtitle: 'Signature parlour sundaes, matka specials, brownie desserts and chilled milkshakes.',
  },
  {
    key: 'cafe-bakery',
    title: 'Bakery, Pastries & Café Kitchen',
    subtitle: 'Celebration cakes, pastries, grilled sandwiches, burgers, pizzas and chicken snacks.',
  },
]

export default function CategoriesPage() {
  const categories = useCatalogStore((s) => s.categories).filter((c) => c.visible)
  const products = useCatalogStore((s) => s.products)

  const countByCategory = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.categoryId] = (acc[p.categoryId] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
            Menu Directory
          </p>
          <h1 className="font-display-title mt-1 text-cocoa-950">
            All {categories.length} Categories
          </h1>
          <p className="mt-1 text-sm text-cocoa-600">
            Organized across ice creams, parlour desserts, milkshakes, bakery &amp; fast food.
          </p>
        </div>
        <Link
          to="/products"
          className="rounded-2xl bg-cocoa-950 px-5 py-3 text-xs font-extrabold text-ivory-100 transition hover:bg-berry-600"
        >
          Browse All {products.length} Items →
        </Link>
      </div>

      {groupMeta.map((grp) => {
        const list = categories
          .filter((c) => c.group === grp.key)
          .sort((a, b) => a.sortOrder - b.sortOrder)

        if (list.length === 0) return null

        return (
          <section key={grp.key}>
            <div className="mb-4">
              <h2 className="font-display text-2xl font-bold text-cocoa-950">{grp.title}</h2>
              <p className="mt-0.5 text-sm text-cocoa-600">{grp.subtitle}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {list.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  itemCount={countByCategory[cat.id] ?? 0}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
