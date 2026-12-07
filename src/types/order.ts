import type { DietaryType } from './catalog'

export type OrderStatus =
  | 'order-placed'
  | 'payment-confirmed'
  | 'order-accepted'
  | 'preparing'
  | 'packed'
  | 'out-for-delivery'
  | 'delivered'
  | 'cancelled'

export type FulfillmentType = 'delivery' | 'pickup'

export type PaymentMethod = 'upi' | 'card' | 'cod'

export type PaymentStatus = 'paid-demo' | 'pending-cod' | 'refunded-demo'

export interface DeliveryPerson {
  id: string
  name: string
  phone: string
  vehicle: string
  zone: string
  available: boolean
}

export interface OfferConfig {
  id: string
  code: string
  title: string
  description: string
  discountType: 'flat' | 'percent'
  value: number
  minOrder: number
  maxDiscount?: number
  active: boolean
}

export interface StatusHistoryEntry {
  status: OrderStatus
  timestamp: string
  note?: string
}

export interface OrderItem {
  productId: string
  productName: string
  categoryId: string
  imageUrl: string
  dietary: DietaryType
  quantity: number
  unitPrice: number | null
}

export interface DemoOrder {
  id: string
  createdAt: string
  outletId: string
  outletName: string
  customerName: string
  customerPhone: string
  deliveryAddress: string
  fulfillmentType: FulfillmentType
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  status: OrderStatus
  statusHistory: StatusHistoryEntry[]
  estimatedDeliveryMinutes: number
  deliveryPersonId: string | null
  routeProgress: number
  items: OrderItem[]
  subtotal: number | null
  discountAmount: number
  deliveryCharge: number
  totalAmount: number | null
  appliedOfferCode?: string
  cancellationReason?: string
  notes?: string
  /** True for pre-populated sample orders; false for orders placed interactively during demo. */
  isSampleDemo: boolean
}
