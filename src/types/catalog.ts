export type DietaryType = 'veg' | 'non-veg'

export type CategoryGroup = 'ice-creams' | 'desserts-drinks' | 'cafe-bakery'

export interface Category {
  id: string
  slug: string
  name: string
  group: CategoryGroup
  description: string
  imageUrl: string
  visible: boolean
  sortOrder: number
}

export interface Product {
  id: string
  slug: string
  name: string
  categoryId: string
  description: string
  servingInfo: string | null
  dietary: DietaryType
  /** Configurable INR price. `null` until confirmed by client. */
  price: number | null
  available: boolean
  featured: boolean
  imageUrl: string
  availabilityNote: string
}
