# Max Ice Cream — Quick-Commerce Ordering & Business Dashboard Demo

Complete frontend demonstration of a quick-commerce ordering platform for **Max Ice Cream (Hyderabad)**, featuring a mobile-first customer ordering flow, **7-stage live order tracking with interactive Leaflet map**, and a plain-language **Owner Admin Dashboard** powered by shared Zustand state.

## Run Locally

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # TypeScript check + production build
npm run lint     # Oxlint check
```

## Tech Stack
- **React 19** + **Vite** + **TypeScript**
- **Tailwind CSS v4**
- **React Router**
- **Zustand** (persisted + cross-tab synchronized via `storage` events)
- **Leaflet** (via `src/services/mapProvider.ts` abstraction for future Google Maps / Mapbox integration)
- **Recharts** (Daily Trends, Monthly Comparisons, Payment Breakdown, Outlet Performance)
- **Framer Motion** + **Lucide React**

## 7-Stage Order Journey (Synchronized Customer ↔ Admin)
1. **Order Placed**
2. **Payment Confirmed** (UPI / Card simulated)
3. **Order Accepted** (Admin accepts order)
4. **Preparing Your Order** (Admin starts kitchen prep)
5. **Order Packed** (Admin marks packed)
6. **Out for Delivery** (Admin assigns demo rider & dispatches; Leaflet map animates rider along Hyderabad demo route)
7. **Delivered** (Admin completes delivery; Monthly Reports & Customer History update automatically)

## Demo Walkthrough (14-Step Acceptance Flow)
1. Select any of the 8 Hyderabad outlets on `/` or `/outlets`.
2. Add ice creams, sundaes or café items to cart; optionally apply `MAX50` or `PARTY10`.
3. Checkout at `/checkout`, select UPI / Card / Cash on Delivery (Demo) and place order.
4. View confirmation at `/order-confirmation/:orderId` and open `/track/:orderId`.
5. Open `/admin/orders` (or keep `/admin` open in a second tab — state syncs automatically).
6. Progress the order: **Accept Order** → **Start Preparing** → **Mark Packed**.
7. Open `/admin/deliveries`, assign a demo rider and click **Assign & Dispatch**.
8. Watch the rider appear and move along the route on `/track/:orderId`.
9. Click **Complete Delivery** in Admin and verify both `/track/:orderId` and `/admin/reports` update live.

## Important Demo Disclaimers
- **Frontend Demo Only:** No real customer authentication, real payment gateway, real GPS tracking, SMS/WhatsApp notifications, or backend server processing occurs.
- **Editable Business Values:** Product prices, delivery fees, offers and payment methods are editable sample demo values in `/admin/settings` and `/admin/menu` (and can be switched to `"Price to be confirmed"` mode anytime).
- **Outlets & Imagery:** All 8 Hyderabad outlets preserve verified addresses where available and mark missing hours, phones, coordinates and delivery coverage as `"To be confirmed"`. Product photos are illustrative Unsplash stock photographs (`public/images/CREDITS.md`).
