import { useEffect, useRef, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import AdminSidebar from '../components/admin/AdminSidebar.jsx'
import AdminFormField from '../components/admin/AdminFormField.jsx'
import AdminPermissionsProvider from '../auth/AdminPermissionsProvider.jsx'
import useAdminPermissions from '../auth/useAdminPermissions.js'
import { adminRoles, adminRoutePermissions } from '../data/adminPermissions.js'
import { readStaffSession } from '../services/staffSessionService.js'
import './AdminLayout.css'

export default function AdminLayout() {
  const location = useLocation()
  if (!readStaffSession()) {
    return <Navigate to="/staff-portal" replace state={{ from: location.pathname, signInRequired: true }} />
  }
  return <AdminPermissionsProvider><AdminShell /></AdminPermissionsProvider>
}

function AdminShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const { role, changeRole, can } = useAdminPermissions()
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current !== pathname) mainRef.current?.focus()
    previousPath.current = pathname
  }, [pathname])
  const route = Object.keys(adminRoutePermissions).find((path) =>
    pathname === path || (path !== '/admin' && pathname.startsWith(`${path}/`)),
  )
  const permitted = route ? can(adminRoutePermissions[route]) : false
  const roleLabel = adminRoles.find((entry) => entry.id === role)?.label

  return (
    <div
      className={`admin-shell${sidebarCollapsed ? ' admin-shell--collapsed' : ''}`}
    >
      <a className="admin-shell__skip-link" href="#admin-main-content" onClick={() => mainRef.current?.focus()}>
        Skip to main content
      </a>
      {/* Shared navigation for all administrator pages. */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((previous) => !previous)}
      />

      <div className="admin-shell__workspace">
        <header className="admin-shell__header">
          <div>
            <p className="admin-shell__store">Store name</p>
            <p className="admin-shell__welcome">Welcome, Staff Member</p>
          </div>

          <div className="admin-shell__profile">
            <AdminFormField as="select" label="Preview role" compact value={role} onChange={(event) => changeRole(event.target.value)}>
              {adminRoles.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
            </AdminFormField>
            <div>
              <p>Staff Member</p>
              <span>{roleLabel}</span>
            </div>

            <div className="admin-shell__avatar" aria-hidden="true">
              ST
            </div>
          </div>
        </header>

        <main id="admin-main-content" ref={mainRef} tabIndex={-1} className="admin-shell__content">
          <p className="admin-shell__preview-note">Mock role preview. Switch roles above to check access; your selection stays for this tab until sign-out.</p>
          {permitted ? <Outlet /> : (
            <section className="admin-shell__restricted" aria-labelledby="admin-restricted-heading">
              <h1 id="admin-restricted-heading">Access restricted</h1>
              <p>Your preview role does not have permission to access this page.</p>
              <a href="/">Return to customer site</a>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}
