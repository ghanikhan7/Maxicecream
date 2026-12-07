import { useMemo } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useSettingsStore } from '@/store/settingsStore'
import type { OfferConfig, Product } from '@/types'

export interface CartLine {
  product: Product
  quantity: number
  unitPrice: number | null
  lineTotal: number | null
}

export function useCartSummary() {
  const items = useCartStore((s) => s.items)
  const selectedOutletId = useCartStore((s) => s.selectedOutletId)
  const fulfillmentType = useCartStore((s) => s.fulfillmentType)
  const appliedOfferCode = useCartStore((s) => s.appliedOfferCode)

  const products = useCatalogStore((s) => s.products)
  const outlets = useCatalogStore((s) => s.outlets)

  const pricingMode = useSettingsStore((s) => s.pricingMode)
  const baseDeliveryCharge = useSettingsStore((s) => s.deliveryCharge)
  const freeDeliveryAbove = useSettingsStore((s) => s.freeDeliveryAbove)
  const offers = useSettingsStore((s) => s.offers)

  return useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]))
    const lines: CartLine[] = []
    let itemCount = 0
    let subtotal = 0
    let tbcItemCount = 0
    let hasAnyPriceConfirmed = false

    for (const [productId, quantity] of Object.entries(items)) {
      const product = productMap.get(productId)
      if (!product || quantity <= 0) continue

      const unitPrice = pricingMode === 'tbc-only' ? null : product.price
      const lineTotal = unitPrice !== null ? unitPrice * quantity : null

      lines.push({ product, quantity, unitPrice, lineTotal })
      itemCount += quantity

      if (lineTotal !== null) {
        subtotal += lineTotal
        hasAnyPriceConfirmed = true
      } else {
        tbcItemCount += quantity
      }
    }

    // Evaluate applied offer if eligible
    let appliedOffer: OfferConfig | null = null
    let discountAmount = 0
    if (appliedOfferCode && hasAnyPriceConfirmed) {
      const found = offers.find(
        (o) => o.active && o.code.toUpperCase() === appliedOfferCode.toUpperCase(),
      )
      if (found && subtotal >= found.minOrder) {
        appliedOffer = found
        if (found.discountType === 'flat') {
          discountAmount = Math.min(found.value, subtotal)
        } else {
          const raw = Math.round((subtotal * found.value) / 100)
          discountAmount = found.maxDiscount ? Math.min(raw, found.maxDiscount) : raw
        }
      }
    }

    const deliveryCharge =
      itemCount === 0 || fulfillmentType === 'pickup'
        ? 0
        : hasAnyPriceConfirmed && subtotal >= freeDeliveryAbove
        ? 0
        : baseDeliveryCharge

    const totalAmount = hasAnyPriceConfirmed
      ? Math.max(0, subtotal - discountAmount + deliveryCharge)
      : null

    const selectedOutlet = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0]
    const activeOffers = offers.filter((o) => o.active)

    return {
      lines,
      itemCount,
      subtotal,
      discountAmount,
      deliveryCharge,
      freeDeliveryAbove,
      totalAmount,
      appliedOffer,
      activeOffers,
      tbcItemCount,
      hasAnyPriceConfirmed,
      pricingMode,
      selectedOutlet,
      fulfillmentType,
    }
  }, [
    items,
    products,
    outlets,
    selectedOutletId,
    fulfillmentType,
    appliedOfferCode,
    pricingMode,
    baseDeliveryCharge,
    freeDeliveryAbove,
    offers,
  ])
}
