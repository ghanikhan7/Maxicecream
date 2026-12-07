import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Check, ClipboardList, Eye } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrderStore } from '@/store/orderStore'
import { useCatalogStore } from '@/store/catalogStore'
import { useUIStore } from '@/store/uiStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import {
  PENDING_STATUSES,
  computeOrderStats,
  filterOrdersByRange,
  getOrderLocalDateStr,
  type DateFilterPreset,
} from '@/utils/analytics'
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_STYLE,
  formatCurrency,
  formatDateTime,
} from '@/utils/format'
import type { OrderStatus } from '@/types'

const presets: { id: DateFilterPreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'this-month', label: 'This Month' },
  { id: 'last-month', label: 'Last Month' },
  { id: 'custom', label: 'Custom Dates' },
]

const PIE_COLORS: Record<string, string> = {
  Pending: '#E9A825',
  Preparing: '#C83254',
  'Out for Delivery': '#1B110E',
  Delivered: '#1D8A5A',
  Cancelled: '#9C8379',
}

export default function AdminOverviewPage() {
  const orders = useOrderStore((s) => s.orders)
  const acceptOrder = useOrderStore((s) => s.acceptOrder)
  const outlets = useCatalogStore((s) => s.outlets)
  const toast = useUIStore((s) => s.toast)

  const [preset, setPreset] = useState<DateFilterPreset>('this-month')
  const [customStart, setCustomStart] = useState('2026-12-01')
  const [customEnd, setCustomEnd] = useState('2026-12-07')

  const todayStats = useMemo(
    () => computeOrderStats(filterOrdersByRange(orders, { preset: 'today' })),
    [orders],
  )
  const monthStats = useMemo(
    () => computeOrderStats(filterOrdersByRange(orders, { preset: 'this-month' })),
    [orders],
  )
  const rangedOrders = useMemo(
    () => filterOrdersByRange(orders, { preset, customStart, customEnd }),
    [orders, preset, customStart, customEnd],
  )
  const rangedStats = useMemo(() => computeOrderStats(rangedOrders), [rangedOrders])

  // Daily trend from filtered orders
  const dailyTrend = useMemo(() => {
    const map = new Map<string, { date: string; orders: number; sales: number }>()
    for (const o of rangedOrders) {
      const date = getOrderLocalDateStr(o.createdAt)
      const curr = map.get(date) ?? { date, orders: 0, sales: 0 }
      curr.orders += 1
      if (o.status !== 'cancelled') curr.sales += o.totalAmount ?? 0
      map.set(date, curr)
    }
    return [...map.values()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        day: d.date.slice(5),
        orders: d.orders,
        sales: d.sales,
      }))
  }, [rangedOrders])

  // Status split for pie chart
  const statusPie = useMemo(() => {
    const groups = [
      { name: 'Pending', value: rangedStats.pendingCount },
      { name: 'Preparing', value: rangedStats.preparingCount },
      { name: 'Out for Delivery', value: rangedStats.outForDeliveryCount },
      { name: 'Delivered', value: rangedStats.completedCount },
      { name: 'Cancelled', value: rangedStats.cancelledCount },
    ]
    return groups.filter((g) => g.value > 0)
  }, [rangedStats])

  // Top selling products in selected period
  const topProducts = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; revenue: number }>()
    for (const o of rangedOrders) {
      if (o.status === 'cancelled') continue
      for (const item of o.items) {
        const curr = counts.get(item.productId) ?? { name: item.productName, qty: 0, revenue: 0 }
        curr.qty += item.quantity
        curr.revenue += (item.unitPrice ?? 0) * item.quantity
        counts.set(item.productId, curr)
      }
    }
    return [...counts.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
  }, [rangedOrders])

  // Top outlets in selected period
  const topOutlets = useMemo(() => {
    return outlets
      .map((o) => {
        const list = rangedOrders.filter((ord) => ord.outletId === o.id && ord.status !== 'cancelled')
        return {
          id: o.id,
          name: o.locality,
          orders: list.length,
          revenue: list.reduce((s, ord) => s + (ord.totalAmount ?? 0), 0),
        }
      })
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 5)
  }, [outlets, rangedOrders])

  const pendingActionOrders = orders.filter((o) => PENDING_STATUSES.includes(o.status))

  const summaryCards = [
    { label: "Today's Orders", value: String(todayStats.totalOrders), sub: 'All statuses today' },
    { label: "Today's Online Sales", value: formatCurrency(todayStats.totalSales), sub: 'Demo orders today' },
    { label: 'Monthly Online Revenue', value: formatCurrency(monthStats.totalSales), sub: 'This month (Dec)' },
    { label: 'Monthly Order Count', value: String(monthStats.totalOrders), sub: 'This month total' },
    { label: 'Pending Orders', value: String(rangedStats.pendingCount), sub: 'Need acceptance', highlight: rangedStats.pendingCount > 0 },
    { label: 'Being Prepared', value: String(rangedStats.preparingCount), sub: 'Accepted / Kitchen / Packed' },
    { label: 'Out for Delivery', value: String(rangedStats.outForDeliveryCount), sub: 'On the road now' },
    { label: 'Completed Orders', value: String(rangedStats.completedCount), sub: 'Successfully delivered' },
    { label: 'Cancelled Orders', value: String(rangedStats.cancelledCount), sub: 'In selected period' },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
            Business At a Glance
          </p>
          <h1 className="font-display-title text-cocoa-950">Store Overview</h1>
        </div>

        <Link
          to="/admin/reports"
          className="rounded-2xl bg-cocoa-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-berry-600"
        >
          Open Monthly Sales Reports →
        </Link>
      </div>

      {/* Date Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-white p-3.5 shadow-soft ring-1 ring-cocoa-950/5">
        <span className="px-2 text-xs font-extrabold text-cocoa-600">Date Filter:</span>
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              preset === p.id
                ? 'bg-berry-500 text-white shadow-soft'
                : 'bg-ivory-100 text-cocoa-800 hover:bg-ivory-200'
            }`}
          >
            {p.label}
          </button>
        ))}

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 pl-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-1.5 font-bold"
            />
            <span className="font-bold text-cocoa-400">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-1.5 font-bold"
            />
          </div>
        )}
      </div>

      <DemoBanner title="Demonstration Dataset" tone="ivory">
        Figures below come directly from the shared demo order store. Placing a customer order or updating an order status updates every number and chart immediately.
      </DemoBanner>

      {/* 9 At-a-Glance Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-3xl p-4 shadow-soft ring-1 ${
              card.highlight
                ? 'bg-saffron-100 ring-saffron-400'
                : 'bg-white ring-cocoa-950/5'
            }`}
          >
            <p className="text-xs font-bold text-cocoa-600">{card.label}</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-cocoa-950">{card.value}</p>
            <p className="mt-0.5 text-[11px] font-medium text-cocoa-600">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Pending Orders Action Queue */}
      {pendingActionOrders.length > 0 && (
        <section className="rounded-3xl border-2 border-saffron-400 bg-saffron-100/50 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-cocoa-950">
                New Orders Waiting for Acceptance ({pendingActionOrders.length})
              </h2>
              <p className="text-xs text-cocoa-600">
                Accept an incoming order with one click to move it into preparation.
              </p>
            </div>
            <Link to="/admin/orders" className="text-xs font-extrabold text-berry-600 hover:underline">
              Open Order Queue →
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {pendingActionOrders.slice(0, 4).map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-soft"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-cocoa-950">{o.id}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        ORDER_STATUS_STYLE[o.status as OrderStatus]
                      }`}
                    >
                      {ORDER_STATUS_LABEL[o.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-cocoa-800">
                    {o.customerName} · {o.outletName}
                  </p>
                  <p className="text-[11px] text-cocoa-600">
                    {o.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                    <strong>{o.totalAmount !== null ? formatCurrency(o.totalAmount) : 'Price TBC'}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      acceptOrder(o.id)
                      toast(`Accepted order ${o.id}`)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-pistachio-600 px-3.5 py-2 text-xs font-extrabold text-white hover:opacity-90"
                  >
                    <Check className="size-3.5" /> Accept Order
                  </button>
                  <Link
                    to={`/track/${o.id}`}
                    aria-label={`View tracking for ${o.id}`}
                    className="grid size-8 place-items-center rounded-xl bg-ivory-200 text-cocoa-800 hover:bg-cocoa-950 hover:text-white"
                  >
                    <Eye className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Simple Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Daily Order Trend (Demo)</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            How many orders arrived each day in the selected filter
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C83254" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#C83254" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCD0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B5046' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B5046' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#C83254"
                  strokeWidth={2.5}
                  fill="url(#overviewArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Order Status Breakdown</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Pending, preparing, out for delivery, delivered &amp; cancelled
          </p>
          <div className="grid h-60 items-center gap-4 sm:grid-cols-[1fr_170px]">
            <div className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPie}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {statusPie.map((entry) => (
                      <Cell key={entry.name} fill={PIE_COLORS[entry.name] ?? '#6B5046'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2 text-xs">
              {statusPie.map((s) => (
                <li key={s.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-cocoa-800">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[s.name] }}
                    />
                    {s.name}
                  </span>
                  <span className="font-extrabold text-cocoa-950">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Top Selling Products & Most Active Outlets */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-cocoa-950">Best-Selling Products</h2>
            <Link to="/admin/reports" className="text-xs font-bold text-berry-600 hover:underline">
              Full report →
            </Link>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-xs text-cocoa-600">No completed/active product orders in this date range.</p>
          ) : (
            <ul className="divide-y divide-cocoa-950/5 text-xs">
              {topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center justify-between py-2.5">
                  <span className="font-bold text-cocoa-950">
                    {i + 1}. {p.name}
                  </span>
                  <span className="font-extrabold text-cocoa-800">
                    {p.qty} sold · {formatCurrency(p.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-cocoa-950">Top Outlets by Orders</h2>
            <Link to="/admin/outlets" className="text-xs font-bold text-berry-600 hover:underline">
              All 8 outlets →
            </Link>
          </div>
          <ul className="divide-y divide-cocoa-950/5 text-xs">
            {topOutlets.map((o, i) => (
              <li key={o.id} className="flex items-center justify-between py-2.5">
                <span className="font-bold text-cocoa-950">
                  {i + 1}. {o.name}
                </span>
                <span className="font-extrabold text-cocoa-800">
                  {o.orders} order{o.orders === 1 ? '' : 's'} · {formatCurrency(o.revenue)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Quick Recent Orders */}
      <section className="overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-cocoa-950/5">
        <div className="flex items-center justify-between border-b border-cocoa-950/5 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-cocoa-950">
            <ClipboardList className="size-4 text-berry-500" /> Latest Orders
          </h2>
          <Link to="/admin/orders" className="text-xs font-extrabold text-berry-600 hover:underline">
            Manage All Orders →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory-100 text-[11px] font-bold text-cocoa-600 uppercase">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Outlet</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-950/5">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-ivory-100/60">
                  <td className="px-4 py-3 font-extrabold text-cocoa-950">{o.id}</td>
                  <td className="px-4 py-3 font-semibold text-cocoa-800">{o.customerName}</td>
                  <td className="px-4 py-3 text-cocoa-600">{o.outletName}</td>
                  <td className="px-4 py-3 font-extrabold">
                    {o.totalAmount !== null ? formatCurrency(o.totalAmount) : 'Price TBC'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ORDER_STATUS_STYLE[o.status]
                      }`}
                    >
                      {ORDER_STATUS_LABEL[o.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-cocoa-400">{formatDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
