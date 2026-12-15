import type { ReactNode } from 'react'
import { createBrowserRouter } from 'react-router'
import AdminLayout from '@/components/AdminLayout'
import RequireAuth from '@/components/RequireAuth'
import DashboardPage from '@/features/dashboard/DashboardPage'
import FamiliesPage from '@/features/families/FamiliesPage'
import InquiriesPage from '@/features/inquiries/InquiriesPage'
import LogsPage from '@/features/adminLogs/LogsPage'
import NoticesPage from '@/features/notices/NoticesPage'
import ReportsPage from '@/features/reports/ReportsPage'
import UserDetailPage from '@/features/users/UserDetailPage'
import UsersPage from '@/features/users/UsersPage'
import LoginPage from '@/pages/LoginPage'
import PlaceholderPage from '@/pages/PlaceholderPage'
import { menus } from '@/app/menus'

/** 메뉴 경로별 화면. 없는 메뉴는 PlaceholderPage를 보여 준다. */
const screens: Record<string, ReactNode> = {
  '/': <DashboardPage />,
  '/users': <UsersPage />,
  '/families': <FamiliesPage />,
  '/reports': <ReportsPage />,
  '/inquiries': <InquiriesPage />,
  '/notices': <NoticesPage />,
  '/logs': <LogsPage />,
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      ...menus.map((menu) => ({
        path: menu.path,
        element: screens[menu.path] ?? <PlaceholderPage title={menu.label} />,
      })),
      { path: '/users/:userId', element: <UserDetailPage /> },
    ],
  },
])
