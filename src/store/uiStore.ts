import { create } from 'zustand'

interface ToastItem {
  id: number
  message: string
}

interface UIState {
  cartDrawerOpen: boolean
  outletModalOpen: boolean
  toasts: ToastItem[]
  setCartDrawerOpen: (open: boolean) => void
  setOutletModalOpen: (open: boolean) => void
  toast: (message: string) => void
  dismissToast: (id: number) => void
}

let seq = 0

export const useUIStore = create<UIState>((set, get) => ({
  cartDrawerOpen: false,
  outletModalOpen: false,
  toasts: [],

  setCartDrawerOpen: (cartDrawerOpen) => set({ cartDrawerOpen }),
  setOutletModalOpen: (outletModalOpen) => set({ outletModalOpen }),

  toast: (message) => {
    const id = ++seq
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message }] }))
    setTimeout(() => get().dismissToast(id), 2800)
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
