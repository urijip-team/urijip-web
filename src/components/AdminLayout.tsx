import { NavLink, Outlet } from 'react-router'
import { menus } from '@/app/menus'
import './AdminLayout.css'

export default function AdminLayout() {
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
      </aside>
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}
