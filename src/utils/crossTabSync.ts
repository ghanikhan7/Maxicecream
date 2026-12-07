import { useCartStore } from '@/store/cartStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useCustomerStore } from '@/store/customerStore'
import { useOrderStore } from '@/store/orderStore'
import { useSettingsStore } from '@/store/settingsStore'

/**
 * Synchronizes Zustand persisted stores across browser tabs/windows via `storage` events
 * so opening Customer Tracking in one tab and Admin Dashboard in another updates live.
 */
export function initCrossTabSync() {
  if (typeof window === 'undefined') return
  window.addEventListener('storage', (event) => {
    if (event.key === 'max-v3-orders') void useOrderStore.persist.rehydrate()
    if (event.key === 'max-v3-catalog') void useCatalogStore.persist.rehydrate()
    if (event.key === 'max-v3-settings') void useSettingsStore.persist.rehydrate()
    if (event.key === 'max-v3-cart') void useCartStore.persist.rehydrate()
    if (event.key === 'max-v3-customer') void useCustomerStore.persist.rehydrate()
  })
}
