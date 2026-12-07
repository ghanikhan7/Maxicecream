import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FulfillmentType } from '@/types'

interface CartState {
  items: Record<string, number>
  selectedOutletId: string
  selectedAreaId: string
  fulfillmentType: FulfillmentType
  appliedOfferCode: string | null
  addItem: (productId: string) => void
  decrementItem: (productId: string) => void
  setQuantity: (productId: string, qty: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  setOutlet: (outletId: string) => void
  setArea: (areaId: string, primaryOutletId?: string) => void
  setFulfillmentType: (type: FulfillmentType) => void
  applyOffer: (code: string) => void
  removeOffer: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      selectedOutletId: 'stone-concept-narayanguda',
      selectedAreaId: 'area-narayanguda',
      fulfillmentType: 'delivery',
      appliedOfferCode: null,

      addItem: (productId) =>
        set((s) => ({
          items: { ...s.items, [productId]: Math.min((s.items[productId] ?? 0) + 1, 25) },
        })),

      decrementItem: (productId) =>
        set((s) => {
          const next = { ...s.items }
          const q = (next[productId] ?? 0) - 1
          if (q <= 0) delete next[productId]
          else next[productId] = q
          return { items: next }
        }),

      setQuantity: (productId, qty) =>
        set((s) => {
          const next = { ...s.items }
          if (qty <= 0) delete next[productId]
          else next[productId] = Math.min(qty, 25)
          return { items: next }
        }),

      removeItem: (productId) =>
        set((s) => {
          const next = { ...s.items }
          delete next[productId]
          return { items: next }
        }),

      clearCart: () => set({ items: {}, appliedOfferCode: null }),

      setOutlet: (selectedOutletId) => set({ selectedOutletId }),

      setArea: (selectedAreaId, primaryOutletId) =>
        set((s) => ({
          selectedAreaId,
          selectedOutletId: primaryOutletId ?? s.selectedOutletId,
        })),

      setFulfillmentType: (fulfillmentType) => set({ fulfillmentType }),

      applyOffer: (code) => set({ appliedOfferCode: code.toUpperCase() }),

      removeOffer: () => set({ appliedOfferCode: null }),
    }),
    { name: 'max-v3-cart' },
  ),
)
