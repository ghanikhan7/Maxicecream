import type { DeliveryPerson } from '@/types'

/**
 * Sample delivery rider roster for the frontend demonstration.
 * In production, this will connect to the live rider management service.
 */
export const initialDeliveryPersons: DeliveryPerson[] = [
  {
    id: 'rider-1',
    name: 'Ravi Kumar (Demo)',
    phone: '90001 11220',
    vehicle: 'Scooter · TS-09 Demo',
    zone: 'Narayanguda & Musheerabad',
    available: true,
  },
  {
    id: 'rider-2',
    name: 'Salman Ahmed (Demo)',
    phone: '90001 11221',
    vehicle: 'E-Bike · TS-11 Demo',
    zone: 'Shah Ali Banda & Rein Bazar',
    available: true,
  },
  {
    id: 'rider-3',
    name: 'Vikram Naik (Demo)',
    phone: '90001 11222',
    vehicle: 'Scooter · TS-12 Demo',
    zone: 'Saidabad & Kanchanbagh',
    available: true,
  },
  {
    id: 'rider-4',
    name: 'Arjun Rao (Demo)',
    phone: '90001 11223',
    vehicle: 'Scooter · TS-10 Demo',
    zone: 'Nampally & Bazar Ghat',
    available: true,
  },
  {
    id: 'rider-5',
    name: 'Imran Shaik (Demo)',
    phone: '90001 11224',
    vehicle: 'E-Bike · TS-13 Demo',
    zone: 'Kanchanbagh & Falaknuma Belt',
    available: true,
  },
]
