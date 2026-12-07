import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useOrderStore } from '@/store/orderStore'
import { useCatalogStore } from '@/store/catalogStore'
import { DemoBanner } from '@/components/ui/DemoBanner'
import {
  computeOrderStats,
  filterOrdersByRange,
  getOrderLocalDateStr,
  type DateFilterPreset,
} from '@/utils/analytics'
import { downloadCsv } from '@/utils/exportCsv'
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, formatCurrency } from '@/utils/format'
import type { PaymentMethod } from '@/types'

const periodOptions: { id: DateFilterPreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'this-month', label: 'This Month' },
  { id: 'last-month', label: 'Last Month' },
  { id: 'custom', label: 'Custom Range' },
]

const PAYMENT_COLORS: Record<PaymentMethod, string> = {
  upi: '#C83254',
  card: '#1B110E',
  cod: '#E9A825',
}

export default function AdminReportsPage() {
  const orders = useOrderStore((s) => s.orders)
  const outlets = useCatalogStore((s) => s.outlets)

  const [preset, setPreset] = useState<DateFilterPreset>('this-month')
  const [customStart, setCustomStart] = useState('2026-11-01')
  const [customEnd, setCustomEnd] = useState('2026-12-07')
  const [outletId, setOutletId] = useState('all')

  const filteredOrders = useMemo(() => {
    const ranged = filterOrdersByRange(orders, { preset, customStart, customEnd })
    return outletId === 'all' ? ranged : ranged.filter((o) => o.outletId === outletId)
  }, [orders, preset, customStart, customEnd, outletId])

  const stats = useMemo(() => computeOrderStats(filteredOrders), [filteredOrders])

  // Month-over-Month stats (This Month vs Last Month)
  const thisMonthStats = useMemo(() => {
    const base = filterOrdersByRange(orders, { preset: 'this-month' })
    return computeOrderStats(outletId === 'all' ? base : base.filter((o) => o.outletId === outletId))
  }, [orders, outletId])

  const lastMonthStats = useMemo(() => {
    const base = filterOrdersByRange(orders, { preset: 'last-month' })
    return computeOrderStats(outletId === 'all' ? base : base.filter((o) => o.outletId === outletId))
  }, [orders, outletId])

  const momComparisonData = [
    {
      month: 'Last Month (Nov)',
      orders: lastMonthStats.totalOrders,
      revenue: lastMonthStats.totalSales,
    },
    {
      month: 'This Month (Dec)',
      orders: thisMonthStats.totalOrders,
      revenue: thisMonthStats.totalSales,
    },
  ]

  const revenueChangePct =
    lastMonthStats.totalSales > 0
      ? Math.round(((thisMonthStats.totalSales - lastMonthStats.totalSales) / lastMonthStats.totalSales) * 100)
      : 0

  // Daily orders & sales trend
  const dailyTrend = useMemo(() => {
    const map = new Map<string, { date: string; orders: number; sales: number }>()
    for (const o of filteredOrders) {
      const date = getOrderLocalDateStr(o.createdAt)
      const curr = map.get(date) ?? { date, orders: 0, sales: 0 }
      curr.orders += 1
      if (o.status !== 'cancelled') curr.sales += o.totalAmount ?? 0
      map.set(date, curr)
    }
    return [...map.values()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({ day: d.date.slice(5), orders: d.orders, sales: d.sales }))
  }, [filteredOrders])

  // Payment breakdown
  const paymentBreakdown = useMemo(() => {
    const methods: PaymentMethod[] = ['upi', 'card', 'cod']
    return methods
      .map((m) => {
        const matching = filteredOrders.filter((o) => o.paymentMethod === m && o.status !== 'cancelled')
        return {
          method: m,
          name: PAYMENT_METHOD_LABEL[m],
          count: matching.length,
          sales: matching.reduce((s, o) => s + (o.totalAmount ?? 0), 0),
        }
      })
      .filter((d) => d.count > 0)
  }, [filteredOrders])

  // Outlet-wise performance
  const outletPerformance = useMemo(() => {
    return outlets
      .map((o) => {
        const list = filteredOrders.filter((ord) => ord.outletId === o.id && ord.status !== 'cancelled')
        return {
          id: o.id,
          name: o.locality.split('/')[0].trim(),
          fullName: o.name,
          orders: list.length,
          sales: list.reduce((s, ord) => s + (ord.totalAmount ?? 0), 0),
        }
      })
      .sort((a, b) => b.sales - a.sales)
  }, [outlets, filteredOrders])

  // Best-selling products
  const bestProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; sales: number }>()
    for (const o of filteredOrders) {
      if (o.status === 'cancelled') continue
      for (const item of o.items) {
        const curr = map.get(item.productId) ?? { name: item.productName, qty: 0, sales: 0 }
        curr.qty += item.quantity
        curr.sales += (item.unitPrice ?? 0) * item.quantity
        map.set(item.productId, curr)
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 8)
  }, [filteredOrders])

  const cancelledList = filteredOrders.filter((o) => o.status === 'cancelled')

  const handleExportCsv = () => {
    downloadCsv(
      `max-ice-cream-demo-report-${preset}.csv`,
      ['Order ID', 'Date', 'Customer', 'Outlet', 'Payment Method', 'Status', 'Total (INR)'],
      filteredOrders.map((o) => [
        o.id,
        o.createdAt,
        o.customerName,
        o.outletName,
        PAYMENT_METHOD_LABEL[o.paymentMethod],
        ORDER_STATUS_LABEL[o.status],
        o.totalAmount ?? 'Price TBC',
      ]),
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">
            Sales &amp; Monthly Reports
          </p>
          <h1 className="font-display-title text-cocoa-950">Business Reports &amp; Insights</h1>
          <p className="mt-1 text-sm text-cocoa-600">
            Plain-language sales, monthly comparisons, outlet performance and top-selling items.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-2xl bg-cocoa-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-berry-600"
        >
          <Download className="size-4" /> Export CSV Report
        </button>
      </div>

      <DemoBanner title="Sample Demonstration Reports" tone="saffron">
        All sales and order figures are computed live from the shared demo dataset (including orders you place during this presentation).
      </DemoBanner>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
        {periodOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setPreset(opt.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              preset === opt.id
                ? 'bg-berry-500 text-white'
                : 'bg-ivory-100 text-cocoa-800 hover:bg-ivory-200'
            }`}
          >
            {opt.label}
          </button>
        ))}

        {preset === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-1.5 font-bold"
            />
            <span>to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-xl border border-cocoa-200 bg-ivory-100 px-2.5 py-1.5 font-bold"
            />
          </div>
        )}

        <select
          value={outletId}
          onChange={(e) => setOutletId(e.target.value)}
          aria-label="Filter report by outlet"
          className="ml-auto rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold text-cocoa-800 outline-none"
        >
          <option value="all">All 8 Outlets</option>
          {outlets.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>

      {/* Plain-English Metrics with Simple Explanations */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Selected Period Sales</p>
          <p className="mt-1 font-display text-2xl font-bold text-cocoa-950">
            {formatCurrency(stats.totalSales)}
          </p>
          <p className="mt-1 text-[11px] text-cocoa-600">
            Total value of non-cancelled orders in this period.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Order Volume</p>
          <p className="mt-1 font-display text-2xl font-bold text-cocoa-950">
            {stats.totalOrders} orders
          </p>
          <p className="mt-1 text-[11px] text-cocoa-600">
            Completed: {stats.completedCount} · Pending/Active: {stats.pendingCount + stats.preparingCount + stats.outForDeliveryCount} · Cancelled: {stats.cancelledCount}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Average Order Value</p>
          <p className="mt-1 font-display text-2xl font-bold text-cocoa-950">
            {formatCurrency(stats.avgOrderValue)}
          </p>
          <p className="mt-1 text-[11px] text-cocoa-600">
            Typical amount spent per customer order.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
          <p className="text-xs font-bold text-cocoa-600">Month-over-Month Growth</p>
          <p className="mt-1 font-display text-2xl font-bold text-pistachio-600">
            {revenueChangePct >= 0 ? `+${revenueChangePct}%` : `${revenueChangePct}%`}
          </p>
          <p className="mt-1 text-[11px] text-cocoa-600">
            This month ({formatCurrency(thisMonthStats.totalSales)}) vs last month ({formatCurrency(lastMonthStats.totalSales)}).
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Daily Sales Trend (₹)</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Shows daily online sales across the selected dates
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id="reportSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C83254" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C83254" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCD0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B5046' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6B5046' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Sales (₹)"
                  stroke="#C83254"
                  strokeWidth={2.5}
                  fill="url(#reportSales)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Month-over-Month Comparison</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Compares Last Month (Nov) against This Month (Dec)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={momComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCD0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6B5046' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6B5046' }} />
                <Tooltip />
                <Bar dataKey="revenue" name="Online Revenue (₹)" fill="#1B110E" radius={[8, 8, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Payment Method Breakdown</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            How customers chose to pay (UPI, Card, or Cash on Delivery)
          </p>
          <div className="grid h-64 items-center gap-4 sm:grid-cols-[1fr_190px]">
            <div className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentBreakdown}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                    isAnimationActive={false}
                  >
                    {paymentBreakdown.map((entry) => (
                      <Cell key={entry.method} fill={PAYMENT_COLORS[entry.method]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2 text-xs">
              {paymentBreakdown.map((p) => (
                <li key={p.method} className="space-y-0.5">
                  <div className="flex items-center justify-between font-bold text-cocoa-950">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: PAYMENT_COLORS[p.method] }}
                      />
                      {p.name}
                    </span>
                    <span>{p.count} orders</span>
                  </div>
                  <p className="pl-4 text-[11px] text-cocoa-600">{formatCurrency(p.sales)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="min-w-0 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Outlet-Wise Sales Performance</h2>
          <p className="mb-4 text-xs text-cocoa-600">
            Revenue comparison across all 8 Hyderabad outlets
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outletPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E8DCD0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6B5046' }} />
                <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 10, fill: '#6B5046' }} />
                <Tooltip />
                <Bar dataKey="sales" name="Sales (₹)" fill="#E9A825" radius={[0, 6, 6, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Best Selling Products & Cancellation Trends */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Best-Selling Products</h2>
          <p className="mb-3 text-xs text-cocoa-600">Ranked by total quantity sold in selected period</p>
          {bestProducts.length === 0 ? (
            <p className="text-xs text-cocoa-600">No item sales in this range.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory-100 text-[10px] font-bold text-cocoa-600 uppercase">
                <tr>
                  <th className="px-3 py-2">Product</th>
                  <th className="px-3 py-2">Units Sold</th>
                  <th className="px-3 py-2 text-right">Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-950/5">
                {bestProducts.map((p) => (
                  <tr key={p.name}>
                    <td className="px-3 py-2.5 font-bold text-cocoa-950">{p.name}</td>
                    <td className="px-3 py-2.5">{p.qty}</td>
                    <td className="px-3 py-2.5 text-right font-extrabold">{formatCurrency(p.sales)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-cocoa-950/5">
          <h2 className="text-base font-extrabold text-cocoa-950">Order Cancellation Summary</h2>
          <p className="mb-3 text-xs text-cocoa-600">
            Cancellation rate:{' '}
            <strong>
              {stats.totalOrders > 0
                ? `${Math.round((stats.cancelledCount / stats.totalOrders) * 100)}%`
                : '0%'}
            </strong>{' '}
            ({stats.cancelledCount} of {stats.totalOrders} orders)
          </p>
          {cancelledList.length === 0 ? (
            <p className="rounded-2xl bg-pistachio-50 p-4 text-xs font-bold text-pistachio-600">
              Zero cancelled orders in this selected period.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {cancelledList.map((o) => (
                <li key={o.id} className="rounded-2xl bg-ivory-100 p-3">
                  <div className="flex justify-between font-extrabold text-cocoa-950">
                    <span>{o.id}</span>
                    <span>{o.outletName}</span>
                  </div>
                  <p className="mt-0.5 text-cocoa-600">
                    Reason: {o.cancellationReason ?? 'Cancelled in demo'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
