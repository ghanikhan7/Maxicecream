export type OutletStatus = 'active' | 'paused'

export interface Outlet {
  id: string
  name: string
  locality: string
  city: string
  address: string | null
  addressNote?: string
  operatingHours: string | null
  phone: string | null
  coordinates: { lat: number; lng: number } | null
  deliveryCoverage: string | null
  status: OutletStatus
  notes?: string
}

export interface DeliveryArea {
  id: string
  name: string
  zone: string
  primaryOutletId: string
  coverageStatus: 'to-be-confirmed' | 'confirmed'
  note: string
}
