import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CustomerProfile {
  name: string
  phone: string
  savedAddress: string
}

interface CustomerState {
  profile: CustomerProfile
  wishlist: string[]
  updateProfile: (patch: Partial<CustomerProfile>) => void
  toggleWishlist: (productId: string) => boolean
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      profile: {
        name: 'Guest Customer (Demo)',
        phone: '',
        savedAddress: '',
      },
      wishlist: ['prem-arabian-mithai-made', 'sun-hot-brownie-fudge'],

      updateProfile: (patch) =>
        set((s) => ({
          profile: { ...s.profile, ...patch },
        })),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId)
        set((s) => ({
          wishlist: exists ? s.wishlist.filter((id) => id !== productId) : [...s.wishlist, productId],
        }))
        return !exists
      },
    }),
    { name: 'max-v2-customer' },
  ),
)
