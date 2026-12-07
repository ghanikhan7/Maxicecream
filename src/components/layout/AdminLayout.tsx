import {
  ArrowLeft,
  BarChart3,
  Bike,
  ClipboardList,
  IceCreamCone,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Settings,
  Store,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { Toaster } from '@/components/ui/Toaster'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useCatalogStore } from '@/store/catalogStore'
import { useOrderStore } from '@/store/orderStore'
import { useSettingsStore } from '@/store/settingsStore'
import { useUIStore } from '@/store/uiStore'
import { PENDING_STATUSES } from '@/utils/analytics'

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)

  const orders = useOrderStore((s) => s.orders)
  const resetDemoCatalog = useCatalogStore((s) => s.resetDemoCatalog)
  const resetDemoOrders = useOrderStore((s) => s.resetDemoOrders)
  const resetSettings = useSettingsStore((s) => s.resetSettings)
  const toast = useUIStore((s) => s.toast)

  const pendingCount = orders.filter((o) => PENDING_STATUSES.includes(o.status)).length
  const activeDeliveryCount = orders.filter((o) => o.status === 'out-for-delivery').length

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, badge: 0 },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList, end: false, badge: pendingCount },
    { to: '/admin/deliveries', label: 'Deliveries & Map', icon: Bike, end: false, badge: activeDeliveryCount },
    { to: '/admin/reports', label: 'Sales & Reports', icon: BarChart3, end: false, badge: 0 },
    { to: '/admin/menu', label: 'Menu & Categories', icon: IceCreamCone, end: false, badge: 0 },
    { to: '/admin/outlets', label: 'Outlets', icon: Store, end: false, badge: 0 },
    { to: '/admin/customers', label: 'Customers', icon: Users, end: false, badge: 0 },
    { to: '/admin/settings', label: 'Settings', icon: Settings, end: false, badge: 0 },
  ]

  const handleReset = () => {
    resetDemoCatalog()
    resetDemoOrders()
    resetSettings()
    toast('All demo orders, menu prices, outlets and settings restored')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
      isActive
        ? 'bg-berry-500 text-white shadow-soft'
        : 'text-ivory-200/80 hover:bg-white/10 hover:text-white'
    }`

  const sidebarContent = (
    <div className="flex h-full flex-col bg-cocoa-950 p-4 text-ivory-100">
      <div className="flex items-center justify-between pb-5">
        <Logo light to="/admin" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="grid size-8 place-items-center rounded-lg bg-white/10 lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="mb-4 rounded-2xl bg-white/5 px-3.5 py-2.5 ring-1 ring-white/10">
        <p className="text-[10px] font-extrabold tracking-widest text-saffron-400 uppercase">
          Owner Control Center
        </p>
        <p className="mt-0.5 text-xs text-ivory-200/75">
          Simple store &amp; order management
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {navItems.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={navLinkClass}
          >
            <span className="flex items-center gap-3">
              <Icon className="size-4 shrink-0" />
              <span>{label}</span>
            </span>
            {badge > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-saffron-400 px-1.5 py-0.5 text-[10px] font-extrabold text-cocoa-950">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-bold text-ivory-100 transition hover:bg-white/20"
        >
          <RotateCcw className="size-3.5" /> Reset Demo Data
        </button>
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-400 px-3 py-2.5 text-xs font-extrabold text-cocoa-950 transition hover:bg-saffron-500"
        >
          <ArrowLeft className="size-3.5" /> Customer Storefront
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-dvh bg-ivory-100">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-dvh">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-cocoa-950/60 backdrop-blur-[2px]"
          />
          <div className="relative h-full w-64">{sidebarContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-cocoa-950/10 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open management menu"
              className="grid size-9 place-items-center rounded-xl bg-ivory-200 text-cocoa-950 lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <p className="text-xs font-extrabold text-cocoa-950 sm:text-sm">
                Max Ice Cream — Business Dashboard
              </p>
              <p className="text-[11px] text-cocoa-600">
                Synced live with Customer Storefront &amp; Order Tracking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-saffron-100 px-3 py-1 text-[11px] font-extrabold text-cocoa-950">
              Sample Demo Data
            </span>
            <Link
              to="/"
              className="hidden rounded-xl bg-cocoa-950 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-berry-600 sm:inline-flex"
            >
              Storefront →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All Demo Data?"
        message="This will restore the original 18 sample orders, 77 menu items, 8 outlets, and default delivery/payment settings. Any demo orders you placed will be cleared."
        confirmLabel="Yes, Reset Demo"
        onConfirm={handleReset}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <Toaster />
    </div>
  )
}
