import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DeliveryPerson, DemoOrder, OrderStatus } from '@/types'
import { initialDemoOrders } from '@/data/demoOrders'
import { initialDeliveryPersons } from '@/data/deliveryPersons'

interface OrderState {
  orders: DemoOrder[]
  deliveryPersons: DeliveryPerson[]
  placeDemoOrder: (order: DemoOrder) => void
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void
  acceptOrder: (orderId: string) => void
  rejectOrder: (orderId: string, reason?: string) => void
  markPreparing: (orderId: string) => void
  markPacked: (orderId: string) => void
  assignDeliveryPerson: (orderId: string, riderId: string) => void
  dispatchOrder: (orderId: string, riderId?: string) => void
  markDelivered: (orderId: string) => void
  setRouteProgress: (orderId: string, progress: number) => void
  toggleRiderAvailability: (riderId: string) => void
  resetDemoOrders: () => void
}

function appendHistory(order: DemoOrder, status: OrderStatus, note?: string) {
  const existing = order.statusHistory.filter((h) => h.status !== status)
  return [...existing, { status, timestamp: new Date().toISOString(), note }]
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: initialDemoOrders,
      deliveryPersons: initialDeliveryPersons,

      placeDemoOrder: (order) =>
        set((s) => ({
          orders: [order, ...s.orders],
        })),

      updateOrderStatus: (orderId, status, note) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o
            const paymentStatus =
              status === 'delivered' && o.paymentMethod === 'cod'
                ? 'paid-demo'
                : status === 'cancelled' && o.paymentStatus === 'paid-demo'
                ? 'refunded-demo'
                : o.paymentStatus
            return {
              ...o,
              status,
              paymentStatus,
              routeProgress: status === 'delivered' ? 1 : status === 'out-for-delivery' ? Math.max(o.routeProgress, 0.12) : o.routeProgress,
              statusHistory: appendHistory(o, status, note),
            }
          }),
        })),

      acceptOrder: (orderId) => get().updateOrderStatus(orderId, 'order-accepted', 'Accepted by outlet staff'),

      rejectOrder: (orderId, reason) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: 'cancelled',
                  cancellationReason: reason?.trim() || 'Rejected by outlet staff (Demo)',
                  paymentStatus: o.paymentStatus === 'paid-demo' ? 'refunded-demo' : o.paymentStatus,
                  statusHistory: appendHistory(o, 'cancelled', reason),
                }
              : o,
          ),
        })),

      markPreparing: (orderId) => get().updateOrderStatus(orderId, 'preparing', 'Preparing order in kitchen'),

      markPacked: (orderId) => get().updateOrderStatus(orderId, 'packed', 'Packed & sealed for dispatch'),

      assignDeliveryPerson: (orderId, riderId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? { ...o, deliveryPersonId: riderId } : o,
          ),
        })),

      dispatchOrder: (orderId, riderId) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o
            const assigned = riderId ?? o.deliveryPersonId ?? s.deliveryPersons[0]?.id ?? null
            return {
              ...o,
              deliveryPersonId: assigned,
              status: 'out-for-delivery',
              routeProgress: Math.max(o.routeProgress, 0.08),
              statusHistory: appendHistory(o, 'out-for-delivery', 'Dispatched with delivery partner'),
            }
          }),
        })),

      markDelivered: (orderId) =>
        get().updateOrderStatus(orderId, 'delivered', 'Delivered to customer (Demo)'),

      setRouteProgress: (orderId, progress) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, routeProgress: Math.max(0, Math.min(1, progress)) }
              : o,
          ),
        })),

      toggleRiderAvailability: (riderId) =>
        set((s) => ({
          deliveryPersons: s.deliveryPersons.map((r) =>
            r.id === riderId ? { ...r, available: !r.available } : r,
          ),
        })),

      resetDemoOrders: () =>
        set({
          orders: initialDemoOrders,
          deliveryPersons: initialDeliveryPersons,
        }),
    }),
    { name: 'max-v3-orders' },
  ),
)
