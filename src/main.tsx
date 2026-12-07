import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/fraunces'
import 'leaflet/dist/leaflet.css'
import './index.css'
import { router } from '@/app/router'
import { initCrossTabSync } from '@/utils/crossTabSync'

initCrossTabSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
