import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Category, Outlet, Product } from '@/types'
import { initialOutlets } from '@/data/outlets'
import { initialCategories } from '@/data/categories'
import { initialProducts } from '@/data/products'

interface CatalogState {
  outlets: Outlet[]
  categories: Category[]
  products: Product[]
  updateOutlet: (id: string, patch: Partial<Outlet>) => void
  toggleOutletStatus: (id: string) => void
  updateProduct: (id: string, patch: Partial<Product>) => void
  addProduct: (product: Product) => void
  removeProduct: (id: string) => void
  toggleProductAvailability: (id: string) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  addCategory: (category: Category) => void
  toggleCategoryVisibility: (id: string) => void
  resetDemoCatalog: () => void
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      outlets: initialOutlets,
      categories: initialCategories,
      products: initialProducts,

      updateOutlet: (id, patch) =>
        set((s) => ({
          outlets: s.outlets.map((o) => (o.id === id ? { ...o, ...patch } : o)),
        })),

      toggleOutletStatus: (id) =>
        set((s) => ({
          outlets: s.outlets.map((o) =>
            o.id === id ? { ...o, status: o.status === 'active' ? 'paused' : 'active' } : o,
          ),
        })),

      updateProduct: (id, patch) =>
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      addProduct: (product) =>
        set((s) => ({
          products: [product, ...s.products],
        })),

      removeProduct: (id) =>
        set((s) => ({
          products: s.products.filter((p) => p.id !== id),
        })),

      toggleProductAvailability: (id) =>
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, available: !p.available } : p)),
        })),

      updateCategory: (id, patch) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      addCategory: (category) =>
        set((s) => ({
          categories: [...s.categories, category],
        })),

      toggleCategoryVisibility: (id) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c)),
        })),

      resetDemoCatalog: () =>
        set({
          outlets: initialOutlets,
          categories: initialCategories,
          products: initialProducts,
        }),
    }),
    { name: 'max-v3-catalog' },
  ),
)
