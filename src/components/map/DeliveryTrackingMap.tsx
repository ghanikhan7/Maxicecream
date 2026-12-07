import L from 'leaflet'
import { useEffect, useRef } from 'react'
import {
  MAP_PROVIDER_CONFIG,
  getDemoRoute,
  interpolateRoutePosition,
} from '@/services/mapProvider'
import type { DemoOrder } from '@/types'

interface SingleOrderMapProps {
  mode: 'single'
  order: DemoOrder
  progress: number
  heightClass?: string
}

interface FleetMapProps {
  mode: 'fleet'
  orders: DemoOrder[]
  selectedOrderId?: string | null
  onSelectOrder?: (orderId: string) => void
  heightClass?: string
}

type DeliveryTrackingMapProps = SingleOrderMapProps | FleetMapProps

function makePinHtml(bg: string, label: string, pulse = false) {
  return `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%)">
      ${pulse ? `<span style="position:absolute;width:38px;height:38px;border-radius:9999px;background:${bg};opacity:0.28;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite"></span>` : ''}
      <div style="position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:9999px;background:${bg};color:#fff;font-weight:800;font-size:12px;border:2.5px solid #fff;box-shadow:0 4px 12px rgba(27,17,14,0.35)">
        ${label}
      </div>
    </div>
  `
}

export function DeliveryTrackingMap(props: DeliveryTrackingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)
  const riderMarkerRef = useRef<L.Marker | null>(null)
  const trailLineRef = useRef<L.Polyline | null>(null)

  const mode = props.mode
  const heightClass = props.heightClass ?? 'h-72 sm:h-80'

  const singleOrderId = mode === 'single' ? props.order.id : null
  const singleOutletId = mode === 'single' ? props.order.outletId : null
  const singleOutletName = mode === 'single' ? props.order.outletName : null
  const singleAddress = mode === 'single' ? props.order.deliveryAddress : null
  const singleStatus = mode === 'single' ? props.order.status : null
  const singleProgress = mode === 'single' ? props.progress : 0

  const fleetOrders = mode === 'fleet' ? props.orders : null
  const fleetSelectedId = mode === 'fleet' ? (props.selectedOrderId ?? null) : null
  const fleetOnSelect = mode === 'fleet' ? props.onSelectOrder : undefined
  const onSelectOrderRef = useRef(fleetOnSelect)
  const initialProgressRef = useRef(singleProgress)

  useEffect(() => {
    onSelectOrderRef.current = fleetOnSelect
    initialProgressRef.current = singleProgress
  }, [fleetOnSelect, singleProgress])

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [MAP_PROVIDER_CONFIG.defaultCenter.lat, MAP_PROVIDER_CONFIG.defaultCenter.lng],
      zoom: MAP_PROVIDER_CONFIG.defaultZoom,
      zoomControl: true,
      scrollWheelZoom: false,
    })

    L.tileLayer(MAP_PROVIDER_CONFIG.tileUrl, {
      attribution: MAP_PROVIDER_CONFIG.attribution,
      maxZoom: 18,
    }).addTo(map)

    const group = L.layerGroup().addTo(map)
    mapRef.current = map
    layerGroupRef.current = group

    return () => {
      map.remove()
      mapRef.current = null
      layerGroupRef.current = null
      riderMarkerRef.current = null
      trailLineRef.current = null
    }
  }, [])

  // Render Single Order route & static markers
  useEffect(() => {
    const map = mapRef.current
    const group = layerGroupRef.current
    if (!map || !group || mode !== 'single' || !singleOrderId || !singleOutletId) return

    group.clearLayers()
    riderMarkerRef.current = null
    trailLineRef.current = null

    const route = getDemoRoute(singleOutletId)
    const latLngs = route.waypoints.map((w) => [w.lat, w.lng] as [number, number])
    const start = latLngs[0]
    const end = latLngs[latLngs.length - 1]

    L.polyline(latLngs, {
      color: '#6B5046',
      weight: 4,
      opacity: 0.45,
      dashArray: '8 8',
    }).addTo(group)

    const trail = L.polyline([start], {
      color: '#C83254',
      weight: 5,
      opacity: 0.9,
    }).addTo(group)
    trailLineRef.current = trail

    const outletIcon = L.divIcon({
      className: '',
      html: makePinHtml('#1B110E', 'M'),
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })
    L.marker(start, { icon: outletIcon })
      .bindPopup(`<strong>${singleOutletName ?? ''}</strong><br/><small>${route.outletLabel}</small>`)
      .addTo(group)

    const homeIcon = L.divIcon({
      className: '',
      html: makePinHtml('#1D8A5A', 'H'),
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })
    L.marker(end, { icon: homeIcon })
      .bindPopup(`<strong>Customer Delivery Address (Demo)</strong><br/><small>${singleAddress ?? ''}</small>`)
      .addTo(group)

    const showRider = singleStatus === 'out-for-delivery' || singleStatus === 'delivered'
    if (showRider) {
      const pos = interpolateRoutePosition(
        route.waypoints,
        singleStatus === 'delivered' ? 1 : initialProgressRef.current,
      )
      const riderIcon = L.divIcon({
        className: '',
        html: makePinHtml('#C83254', '🛵', singleStatus === 'out-for-delivery'),
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      })
      const rider = L.marker([pos.lat, pos.lng], { icon: riderIcon, zIndexOffset: 500 })
        .bindPopup('<strong>Demo Delivery Partner</strong><br/><small>Simulated movement along route</small>')
        .addTo(group)
      riderMarkerRef.current = rider
    }

    const bounds = L.latLngBounds(latLngs)
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 })
  }, [mode, singleOrderId, singleOutletId, singleOutletName, singleAddress, singleStatus])

  // Smoothly update single rider marker position & completed trail on progress change
  useEffect(() => {
    if (mode !== 'single' || !singleOutletId) return
    const rider = riderMarkerRef.current
    const trail = trailLineRef.current
    if (!trail) return

    const route = getDemoRoute(singleOutletId)
    const effectiveProgress = singleStatus === 'delivered' ? 1 : singleProgress
    const pos = interpolateRoutePosition(route.waypoints, effectiveProgress)

    if (rider) {
      rider.setLatLng([pos.lat, pos.lng])
    }

    const totalSegments = route.waypoints.length - 1
    const passedCount = Math.floor(effectiveProgress * totalSegments) + 1
    const trailPoints = [
      ...route.waypoints.slice(0, passedCount).map((w) => [w.lat, w.lng] as [number, number]),
      [pos.lat, pos.lng] as [number, number],
    ]
    trail.setLatLngs(trailPoints)
  }, [mode, singleOutletId, singleStatus, singleProgress])

  // Render Fleet Map for Admin Deliveries
  useEffect(() => {
    const map = mapRef.current
    const group = layerGroupRef.current
    if (!map || !group || mode !== 'fleet' || !fleetOrders) return

    group.clearLayers()

    if (fleetOrders.length === 0) {
      map.setView([MAP_PROVIDER_CONFIG.defaultCenter.lat, MAP_PROVIDER_CONFIG.defaultCenter.lng], 12)
      return
    }

    const allBounds: [number, number][] = []
    fleetOrders.forEach((order) => {
      const route = getDemoRoute(order.outletId)
      const latLngs = route.waypoints.map((w) => [w.lat, w.lng] as [number, number])
      allBounds.push(...latLngs)

      const isSelected = fleetSelectedId === order.id
      const isDispatched = order.status === 'out-for-delivery'

      L.polyline(latLngs, {
        color: isSelected ? '#C83254' : isDispatched ? '#E9A825' : '#6B5046',
        weight: isSelected ? 4 : 2.5,
        opacity: isSelected ? 0.9 : 0.45,
        dashArray: isDispatched ? undefined : '6 6',
      }).addTo(group)

      const pos = interpolateRoutePosition(route.waypoints, isDispatched ? order.routeProgress : 0)
      const markerIcon = L.divIcon({
        className: '',
        html: makePinHtml(
          isDispatched ? '#C83254' : '#1B110E',
          isDispatched ? '🛵' : 'P',
          isDispatched,
        ),
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      })

      const marker = L.marker([pos.lat, pos.lng], { icon: markerIcon }).addTo(group)
      marker.bindPopup(
        `<strong>${order.id}</strong><br/>${order.customerName}<br/><small>${order.outletName}</small>`,
      )
      marker.on('click', () => {
        onSelectOrderRef.current?.(order.id)
      })
    })

    if (allBounds.length > 0) {
      map.fitBounds(L.latLngBounds(allBounds), { padding: [36, 36], maxZoom: 13 })
    }
  }, [mode, fleetOrders, fleetSelectedId])

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cocoa-200 bg-ivory-200 shadow-soft">
      <div
        ref={containerRef}
        className={`w-full bg-[radial-gradient(#DED3CC_1px,transparent_1px)] [background-size:20px_20px] ${heightClass}`}
      />
      <div className="pointer-events-none absolute right-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-cocoa-950/90 px-3 py-1 text-[11px] font-bold text-ivory-100 shadow backdrop-blur-sm">
          Simulated Demo Route · Not Real Live GPS
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] hidden flex-wrap gap-2 sm:flex">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-cocoa-950 shadow">
          <span className="size-2.5 rounded-full bg-cocoa-950" /> Outlet (Approx.)
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-cocoa-950 shadow">
          <span className="size-2.5 rounded-full bg-berry-500" /> Demo Rider
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-cocoa-950 shadow">
          <span className="size-2.5 rounded-full bg-pistachio-600" /> Delivery Address
        </span>
      </div>
    </div>
  )
}
