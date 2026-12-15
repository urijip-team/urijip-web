import { createBrowserRouter } from 'react-router'
import AdminLayout from '@/components/AdminLayout'
import LoginPage from '@/pages/LoginPage'
import PlaceholderPage from '@/pages/PlaceholderPage'
import { menus } from '@/app/menus'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <AdminLayout />,
    children: menus.map((menu) => ({
      path: menu.path,
      element: <PlaceholderPage title={menu.label} />,
    })),
  },
])
