import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { OfferConfig, PaymentMethod } from '@/types'

export type PricingMode = 'demo-editable' | 'tbc-only'

interface SettingsState {
  deliveryCharge: number
  freeDeliveryAbove: number
  pricingMode: PricingMode
  paymentConfig: Record<PaymentMethod, boolean>
  offers: OfferConfig[]
  updateDeliveryConfig: (deliveryCharge: number, freeDeliveryAbove: number) => void
  setPricingMode: (mode: PricingMode) => void
  togglePaymentMethod: (method: PaymentMethod) => void
  toggleOffer: (id: string) => void
  addOffer: (offer: OfferConfig) => void
  removeOffer: (id: string) => void
  resetSettings: () => void
}

const defaultOffers: OfferConfig[] = [
  {
    id: 'offer-max50',
    code: 'MAX50',
    title: 'Flat ₹50 off',
    description: 'On demo orders of ₹249 or more',
    discountType: 'flat',
    value: 50,
    minOrder: 249,
    active: true,
  },
  {
    id: 'offer-party10',
    code: 'PARTY10',
    title: '10% off party packs',
    description: 'Save up to ₹100 on orders of ₹499+',
    discountType: 'percent',
    value: 10,
    minOrder: 499,
    maxDiscount: 100,
    active: true,
  },
]

const defaultState = {
  deliveryCharge: 25,
  freeDeliveryAbove: 299,
  pricingMode: 'demo-editable' as PricingMode,
  paymentConfig: {
    upi: true,
    card: true,
    cod: true,
  },
  offers: defaultOffers,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultState,

      updateDeliveryConfig: (deliveryCharge, freeDeliveryAbove) =>
        set({
          deliveryCharge: Math.max(0, Math.round(deliveryCharge)),
          freeDeliveryAbove: Math.max(0, Math.round(freeDeliveryAbove)),
        }),

      setPricingMode: (pricingMode) => set({ pricingMode }),

      togglePaymentMethod: (method) =>
        set((s) => ({
          paymentConfig: {
            ...s.paymentConfig,
            [method]: !s.paymentConfig[method],
          },
        })),

      toggleOffer: (id) =>
        set((s) => ({
          offers: s.offers.map((o) => (o.id === id ? { ...o, active: !o.active } : o)),
        })),

      addOffer: (offer) =>
        set((s) => ({
          offers: [offer, ...s.offers],
        })),

      removeOffer: (id) =>
        set((s) => ({
          offers: s.offers.filter((o) => o.id !== id),
        })),

      resetSettings: () => set(defaultState),
    }),
    { name: 'max-v3-settings' },
  ),
)
