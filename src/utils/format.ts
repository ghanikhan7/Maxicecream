import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types'

export const formatPrice = (price: number | null): string =>
  price === null ? 'Price to be confirmed' : `₹${price.toLocaleString('en-IN')}`

export const formatShortPrice = (price: number | null): string =>
  price === null ? 'Price TBC' : `₹${price.toLocaleString('en-IN')}`

export const formatCurrency = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`

export const formatDateTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export const formatTimeOnly = (iso: string): string => {
  try {
    return new Date(iso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export const generateDemoOrderId = (): string => {
  const num = Math.floor(2000 + Math.random() * 7999)
  return `MAX-2026-${num}`
}

/**
 * Exact 7-stage customer & admin synchronized order journey.
 */
export const ORDER_STATUS_STEPS: {
  status: Exclude<OrderStatus, 'cancelled'>
  label: string
  description: string
}[] = [
  {
    status: 'order-placed',
    label: 'Order Placed',
    description: 'Order received from storefront',
  },
  {
    status: 'payment-confirmed',
    label: 'Payment Confirmed',
    description: 'Demo payment or COD selection recorded',
  },
  {
    status: 'order-accepted',
    label: 'Order Accepted',
    description: 'Outlet staff accepted your order',
  },
  {
    status: 'preparing',
    label: 'Preparing Your Order',
    description: 'Scoops, sundaes & café items being prepared',
  },
  {
    status: 'packed',
    label: 'Order Packed',
    description: 'Packed cold & sealed for dispatch',
  },
  {
    status: 'out-for-delivery',
    label: 'Out for Delivery',
    description: 'Delivery partner on the way',
  },
  {
    status: 'delivered',
    label: 'Delivered',
    description: 'Order delivered successfully',
  },
]

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  'order-placed': 'Order Placed',
  'payment-confirmed': 'Payment Confirmed',
  'order-accepted': 'Order Accepted',
  preparing: 'Preparing Your Order',
  packed: 'Order Packed',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  'order-placed': 'bg-saffron-100 text-cocoa-950',
  'payment-confirmed': 'bg-saffron-100 text-cocoa-950',
  'order-accepted': 'bg-ivory-200 text-cocoa-950',
  preparing: 'bg-berry-50 text-berry-700',
  packed: 'bg-berry-100 text-berry-700',
  'out-for-delivery': 'bg-cocoa-950 text-saffron-400',
  delivered: 'bg-pistachio-50 text-pistachio-600',
  cancelled: 'bg-ivory-200 text-cocoa-600',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  upi: 'UPI (Demo)',
  card: 'Credit / Debit Card (Demo)',
  cod: 'Cash on Delivery (Demo)',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  'paid-demo': 'Paid (Demo)',
  'pending-cod': 'Pay on Delivery (Demo)',
  'refunded-demo': 'Refunded (Demo)',
}

/** Reference "today" date aligned with demoOrders.ts so demo KPIs stay accurate. */
export const DEMO_TODAY_DATE = '2026-12-07'
