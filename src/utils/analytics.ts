import type { DemoOrder, OrderStatus } from '@/types'
import { DEMO_TODAY_DATE } from './format'

export type DateFilterPreset = 'today' | 'week' | 'this-month' | 'last-month' | 'custom'

export interface DateRangeFilter {
  preset: DateFilterPreset
  customStart?: string
  customEnd?: string
}

export function getOrderLocalDateStr(iso: string): string {
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getTodayDateStr(): string {
  // Include real today or demo today (2026-12-07) so both pre-loaded sample orders
  // and freshly placed interactive orders count cleanly under "Today".
  return DEMO_TODAY_DATE
}

export function isOrderInToday(order: DemoOrder): boolean {
  const orderDay = getOrderLocalDateStr(order.createdAt)
  const realToday = getOrderLocalDateStr(new Date().toISOString())
  return orderDay === getTodayDateStr() || orderDay === realToday
}

export function filterOrdersByRange(orders: DemoOrder[], filter: DateRangeFilter): DemoOrder[] {
  const realToday = getOrderLocalDateStr(new Date().toISOString())
  return orders.filter((o) => {
    const day = getOrderLocalDateStr(o.createdAt)
    switch (filter.preset) {
      case 'today':
        return day === DEMO_TODAY_DATE || day === realToday
      case 'week':
        return (day >= '2026-12-01' && day <= '2026-12-07') || day === realToday
      case 'this-month':
        return day.startsWith('2026-12') || day.slice(0, 7) === realToday.slice(0, 7)
      case 'last-month':
        return day.startsWith('2026-11')
      case 'custom': {
        const start = filter.customStart || '1970-01-01'
        const end = filter.customEnd || '2099-12-31'
        return day >= start && day <= end
      }
    }
  })
}

export function getOrderRevenue(order: DemoOrder): number {
  if (order.status === 'cancelled') return 0
  return order.totalAmount ?? 0
}

export const PENDING_STATUSES: OrderStatus[] = ['order-placed', 'payment-confirmed']
export const PREPARING_STATUSES: OrderStatus[] = ['order-accepted', 'preparing', 'packed']
export const ACTIVE_DELIVERY_STATUSES: OrderStatus[] = ['out-for-delivery']

export function computeOrderStats(orders: DemoOrder[]) {
  const nonCancelled = orders.filter((o) => o.status !== 'cancelled')
  const totalSales = nonCancelled.reduce((sum, o) => sum + (o.totalAmount ?? 0), 0)
  const completedOrders = orders.filter((o) => o.status === 'delivered')
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled')
  const pendingOrders = orders.filter((o) => PENDING_STATUSES.includes(o.status))
  const preparingOrders = orders.filter((o) => PREPARING_STATUSES.includes(o.status))
  const outForDeliveryOrders = orders.filter((o) => o.status === 'out-for-delivery')

  const avgOrderValue = nonCancelled.length > 0 ? totalSales / nonCancelled.length : 0

  return {
    totalOrders: orders.length,
    nonCancelledCount: nonCancelled.length,
    totalSales,
    avgOrderValue,
    completedCount: completedOrders.length,
    cancelledCount: cancelledOrders.length,
    pendingCount: pendingOrders.length,
    preparingCount: preparingOrders.length,
    outForDeliveryCount: outForDeliveryOrders.length,
  }
}
