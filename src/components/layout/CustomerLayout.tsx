import { Outlet, ScrollRestoration } from 'react-router-dom'
import { CustomerHeader } from './CustomerHeader'
import { CustomerFooter } from './CustomerFooter'
import { MobileBottomNav } from './MobileBottomNav'
import { CartDrawer } from '@/components/overlays/CartDrawer'
import { OutletSelectorModal } from '@/components/overlays/OutletSelectorModal'
import { Toaster } from '@/components/ui/Toaster'

export function CustomerLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <CustomerHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <CustomerFooter />
      <MobileBottomNav />
      <CartDrawer />
      <OutletSelectorModal />
      <Toaster />
      <ScrollRestoration />
    </div>
  )
}
