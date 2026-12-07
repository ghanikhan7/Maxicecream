import { createBrowserRouter } from 'react-router-dom'
import { CustomerLayout } from '@/components/layout/CustomerLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'

import HomePage from '@/pages/customer/HomePage'
import OutletsPage from '@/pages/customer/OutletsPage'
import CategoriesPage from '@/pages/customer/CategoriesPage'
import ProductListPage from '@/pages/customer/ProductListPage'
import SearchPage from '@/pages/customer/SearchPage'
import ProductDetailPage from '@/pages/customer/ProductDetailPage'
import CartPage from '@/pages/customer/CartPage'
import CheckoutPage from '@/pages/customer/CheckoutPage'
import OrderConfirmationPage from '@/pages/customer/OrderConfirmationPage'
import OrderTrackingPage from '@/pages/customer/OrderTrackingPage'
import AccountPage from '@/pages/customer/AccountPage'
import NotFoundPage from '@/pages/customer/NotFoundPage'

import AdminOverviewPage from '@/pages/admin/AdminOverviewPage'
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage'
import AdminDeliveriesPage from '@/pages/admin/AdminDeliveriesPage'
import AdminReportsPage from '@/pages/admin/AdminReportsPage'
import AdminMenuPage from '@/pages/admin/AdminMenuPage'
import AdminOutletsPage from '@/pages/admin/AdminOutletsPage'
import AdminCustomersPage from '@/pages/admin/AdminCustomersPage'
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'outlets', element: <OutletsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'products', element: <ProductListPage /> },
      { path: 'category/:slug', element: <ProductListPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'product/:id', element: <ProductDetailPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order-confirmation/:orderId', element: <OrderConfirmationPage /> },
      { path: 'track/:orderId', element: <OrderTrackingPage /> },
      { path: 'account', element: <AccountPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminOverviewPage /> },
      { path: 'orders', element: <AdminOrdersPage /> },
      { path: 'deliveries', element: <AdminDeliveriesPage /> },
      { path: 'reports', element: <AdminReportsPage /> },
      { path: 'menu', element: <AdminMenuPage /> },
      { path: 'products', element: <AdminMenuPage /> },
      { path: 'categories', element: <AdminMenuPage /> },
      { path: 'outlets', element: <AdminOutletsPage /> },
      { path: 'customers', element: <AdminCustomersPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  },
])
