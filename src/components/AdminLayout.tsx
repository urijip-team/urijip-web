import { NavLink, Outlet } from 'react-router'
import { menus } from '@/app/menus'
import { useAuth } from '@/auth/useAuth'
import './AdminLayout.css'

export default function AdminLayout() {
  const { admin, logout } = useAuth()

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h1 className="admin-logo">우리집 관리자</h1>
        <nav>
          {menus.map((menu) => (
            <NavLink key={menu.path} to={menu.path} end={menu.path === '/'}>
              {menu.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-account">
          <span>{admin?.name}</span>
          <button type="button" onClick={() => void logout()}>
            로그아웃
          </button>
        </div>
      </aside>
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}
