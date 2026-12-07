import type { DeliveryArea } from '@/types'

/**
 * Hyderabad service areas mapped to the eight Max Ice Cream outlet listings.
 * Exact delivery radii and fees are not invented and remain marked as "To be confirmed".
 */
export const deliveryAreas: DeliveryArea[] = [
  {
    id: 'area-narayanguda',
    name: 'Narayanguda & Himayatnagar',
    zone: 'Central Hyderabad',
    primaryOutletId: 'stone-concept-narayanguda',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Narayanguda outlet.',
  },
  {
    id: 'area-nampally',
    name: 'Bazar Ghat & Nampally',
    zone: 'Central Hyderabad',
    primaryOutletId: 'bazar-ghat-nampally',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Nampally outlet.',
  },
  {
    id: 'area-musheerabad',
    name: 'Musheerabad, Bakaram & Zamistanpur',
    zone: 'North-Central Hyderabad',
    primaryOutletId: 'musheerabad',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Musheerabad outlet.',
  },
  {
    id: 'area-shah-ali-banda',
    name: 'Shah Ali Banda & Charminar',
    zone: 'Old City, Hyderabad',
    primaryOutletId: 'shah-ali-banda',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Shah Ali Banda outlet.',
  },
  {
    id: 'area-yakuthpura',
    name: 'Yakuthpura & Rein Bazar',
    zone: 'South-East Hyderabad',
    primaryOutletId: 'yakuthpura-rein-bazar',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Rein Bazar outlet.',
  },
  {
    id: 'area-saidabad',
    name: 'Saidabad & Champapet',
    zone: 'South-East Hyderabad',
    primaryOutletId: 'saidabad',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Saidabad outlet.',
  },
  {
    id: 'area-kanchanbagh',
    name: 'Phisalbanda & Kanchanbagh',
    zone: 'South Hyderabad',
    primaryOutletId: 'phisalbanda-kanchanbagh',
    coverageStatus: 'to-be-confirmed',
    note: 'Delivery radius & timings to be confirmed with the Kanchanbagh outlet.',
  },
  {
    id: 'area-falaknuma',
    name: 'Kanchanbagh Extension & Falaknuma',
    zone: 'South Hyderabad',
    primaryOutletId: 'max-extension',
    coverageStatus: 'to-be-confirmed',
    note: 'Address and delivery coverage to be confirmed with Max Extension.',
  },
]
