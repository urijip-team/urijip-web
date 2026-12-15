import { createBrowserRouter } from 'react-router'
import AdminLayout from '@/components/AdminLayout'
import PlaceholderPage from '@/pages/PlaceholderPage'
import { menus } from '@/app/menus'

export const router = createBrowserRouter([
  {
    element: <AdminLayout />,
    children: menus.map((menu) => ({
      path: menu.path,
      element: <PlaceholderPage title={menu.label} />,
    })),
  },
])
