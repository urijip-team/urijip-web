import { createBrowserRouter } from 'react-router'
import AdminLayout from '@/components/AdminLayout'
import RequireAuth from '@/components/RequireAuth'
import LogsPage from '@/features/adminLogs/LogsPage'
import DashboardPage from '@/features/dashboard/DashboardPage'
import FamiliesPage from '@/features/families/FamiliesPage'
import InquiriesPage from '@/features/inquiries/InquiriesPage'
import NoticesPage from '@/features/notices/NoticesPage'
import ReportsPage from '@/features/reports/ReportsPage'
import UserDetailPage from '@/features/users/UserDetailPage'
import UsersPage from '@/features/users/UsersPage'
import LoginPage from '@/pages/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'

// 메뉴 경로는 app/menus.ts와 같다.
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/users', element: <UsersPage /> },
      { path: '/users/:userId', element: <UserDetailPage /> },
      { path: '/families', element: <FamiliesPage /> },
      { path: '/reports', element: <ReportsPage /> },
      { path: '/inquiries', element: <InquiriesPage /> },
      { path: '/notices', element: <NoticesPage /> },
      { path: '/logs', element: <LogsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
