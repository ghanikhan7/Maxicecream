/**
 * Map Provider & Demo Route Abstraction.
 *
 * Keeps tile provider configuration separate so production map providers
 * (Google Maps / Mapbox / custom tile servers) can be swapped in cleanly.
 *
 * IMPORTANT: All coordinates and waypoints below are approximate Hyderabad
 * locality simulation routes for demonstration ONLY — NOT verified exact store
 * GPS coordinates and NOT real live GPS tracking.
 */

export interface LatLngPoint {
  lat: number
  lng: number
}

export interface DemoRoute {
  outletId: string
  outletLabel: string
  destinationLabel: string
  waypoints: LatLngPoint[]
}

export const MAP_PROVIDER_CONFIG = {
  providerName: 'OpenStreetMap Standard Tiles (Demo)',
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; OpenStreetMap contributors (Demo Map)',
  defaultCenter: { lat: 17.385, lng: 78.4867 } as LatLngPoint,
  defaultZoom: 13,
}

export const DEMO_OUTLET_ROUTES: Record<string, DemoRoute> = {
  'shah-ali-banda': {
    outletId: 'shah-ali-banda',
    outletLabel: 'Shah Ali Banda Outlet (Approx.)',
    destinationLabel: 'Charminar / Shalibanda Demo Drop',
    waypoints: [
      { lat: 17.3563, lng: 78.4728 },
      { lat: 17.3592, lng: 78.4742 },
      { lat: 17.3616, lng: 78.4747 },
      { lat: 17.3645, lng: 78.4775 },
      { lat: 17.3672, lng: 78.4801 },
    ],
  },
  'yakuthpura-rein-bazar': {
    outletId: 'yakuthpura-rein-bazar',
    outletLabel: 'Yakuthpura / Rein Bazar Outlet (Approx.)',
    destinationLabel: 'Yakuthpura Demo Drop',
    waypoints: [
      { lat: 17.3595, lng: 78.4882 },
      { lat: 17.3615, lng: 78.4904 },
      { lat: 17.3638, lng: 78.4926 },
      { lat: 17.3662, lng: 78.4945 },
      { lat: 17.3688, lng: 78.4968 },
    ],
  },
  saidabad: {
    outletId: 'saidabad',
    outletLabel: 'Saidabad Outlet (Approx.)',
    destinationLabel: 'Saidabad / Champapet Demo Drop',
    waypoints: [
      { lat: 17.3586, lng: 78.5082 },
      { lat: 17.3568, lng: 78.5105 },
      { lat: 17.3545, lng: 78.5132 },
      { lat: 17.3522, lng: 78.5158 },
      { lat: 17.3498, lng: 78.5182 },
    ],
  },
  'phisalbanda-kanchanbagh': {
    outletId: 'phisalbanda-kanchanbagh',
    outletLabel: 'Phisalbanda / Kanchanbagh Outlet (Approx.)',
    destinationLabel: 'Kanchanbagh Demo Drop',
    waypoints: [
      { lat: 17.3408, lng: 78.5002 },
      { lat: 17.3385, lng: 78.5021 },
      { lat: 17.3364, lng: 78.5048 },
      { lat: 17.3342, lng: 78.5071 },
      { lat: 17.3321, lng: 78.5096 },
    ],
  },
  'max-extension': {
    outletId: 'max-extension',
    outletLabel: 'Max Extension (Approx. Kanchanbagh Belt)',
    destinationLabel: 'Falaknuma Belt Demo Drop',
    waypoints: [
      { lat: 17.3315, lng: 78.4822 },
      { lat: 17.3338, lng: 78.4848 },
      { lat: 17.3362, lng: 78.4875 },
      { lat: 17.3386, lng: 78.4896 },
      { lat: 17.3412, lng: 78.4922 },
    ],
  },
  'stone-concept-narayanguda': {
    outletId: 'stone-concept-narayanguda',
    outletLabel: 'Narayanguda Outlet (Approx.)',
    destinationLabel: 'Himayatnagar / Narayanguda Demo Drop',
    waypoints: [
      { lat: 17.3976, lng: 78.4888 },
      { lat: 17.3998, lng: 78.4864 },
      { lat: 17.4018, lng: 78.4838 },
      { lat: 17.4036, lng: 78.4812 },
      { lat: 17.4054, lng: 78.4789 },
    ],
  },
  'bazar-ghat-nampally': {
    outletId: 'bazar-ghat-nampally',
    outletLabel: 'Bazar Ghat / Nampally Outlet (Approx.)',
    destinationLabel: 'Nampally / Red Hills Demo Drop',
    waypoints: [
      { lat: 17.3912, lng: 78.4648 },
      { lat: 17.3934, lng: 78.4628 },
      { lat: 17.3958, lng: 78.4606 },
      { lat: 17.3982, lng: 78.4588 },
      { lat: 17.4004, lng: 78.4565 },
    ],
  },
  musheerabad: {
    outletId: 'musheerabad',
    outletLabel: 'Musheerabad Outlet (Approx.)',
    destinationLabel: 'Bakaram / Musheerabad Demo Drop',
    waypoints: [
      { lat: 17.4165, lng: 78.4998 },
      { lat: 17.4148, lng: 78.5022 },
      { lat: 17.4126, lng: 78.5045 },
      { lat: 17.4105, lng: 78.5068 },
      { lat: 17.4084, lng: 78.5092 },
    ],
  },
}

export function getDemoRoute(outletId: string): DemoRoute {
  return DEMO_OUTLET_ROUTES[outletId] ?? DEMO_OUTLET_ROUTES['stone-concept-narayanguda']
}

/**
 * Smoothly interpolates a LatLng coordinate along a polyline for progress in [0, 1].
 */
export function interpolateRoutePosition(waypoints: LatLngPoint[], progress: number): LatLngPoint {
  if (waypoints.length === 0) return MAP_PROVIDER_CONFIG.defaultCenter
  if (waypoints.length === 1 || progress <= 0) return waypoints[0]
  if (progress >= 1) return waypoints[waypoints.length - 1]

  const totalSegments = waypoints.length - 1
  const scaled = progress * totalSegments
  const segIndex = Math.min(Math.floor(scaled), totalSegments - 1)
  const localT = scaled - segIndex

  const a = waypoints[segIndex]
  const b = waypoints[segIndex + 1]
  return {
    lat: a.lat + (b.lat - a.lat) * localT,
    lng: a.lng + (b.lng - a.lng) * localT,
  }
}

export function estimateRemainingMinutes(progress: number, baseMinutes = 22): number {
  const clamped = Math.max(0, Math.min(1, progress))
  return Math.max(1, Math.round(baseMinutes * (1 - clamped)))
}
