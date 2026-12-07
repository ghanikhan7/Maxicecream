import { useMemo } from 'react'
import { useCatalogStore } from '@/store/catalogStore'
import type { DietaryType } from '@/types'

interface FilterOptions {
  categoryId?: string
  query?: string
  dietary?: 'all' | DietaryType
  onlyAvailable?: boolean
}

export function useFilteredProducts({
  categoryId = 'all',
  query = '',
  dietary = 'all',
  onlyAvailable = false,
}: FilterOptions) {
  const products = useCatalogStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)

  return useMemo(() => {
    const visibleCategoryIds = new Set(categories.filter((c) => c.visible).map((c) => c.id))
    const q = query.trim().toLowerCase()
    const categoryNameById = new Map(categories.map((c) => [c.id, c.name.toLowerCase()]))

    return products.filter((p) => {
      if (!visibleCategoryIds.has(p.categoryId)) return false
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false
      if (dietary !== 'all' && p.dietary !== dietary) return false
      if (onlyAvailable && !p.available) return false
      if (q) {
        const catName = categoryNameById.get(p.categoryId) ?? ''
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          catName.includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [products, categories, categoryId, query, dietary, onlyAvailable])
}
