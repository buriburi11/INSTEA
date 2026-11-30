import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import {
  LayoutDashboard,
  ClipboardList,
  Coffee,
  Users,
  ContactRound,
  Award,
  MessagesSquare,
  ShieldCheck,
  ExternalLink,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
  Menu as MenuIcon,
} from 'lucide-react'
import './AdminSidebar.css'
import insteaLogo from '../../assets/instea-logo.svg'
import useAdminPermissions from '../../auth/useAdminPermissions.js'
import { clearStaffSession } from '../../services/staffSessionService.js'
import { adminRoutePermissions } from '../../data/adminPermissions.js'

const navigation = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { label: 'Menu', path: '/admin/products', icon: Coffee },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Loyalty', path: '/admin/loyalty', icon: Award },
  { label: 'Community', path: '/admin/community', icon: MessagesSquare },
  { label: 'Roles & access', path: '/admin/roles', icon: ShieldCheck },
  { label: 'Employee Management', path: '/admin/employees', icon: ContactRound },
]

export default function AdminSidebar({ collapsed, onToggle }) {
  const { can } = useAdminPermissions()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <aside className={`admin-sidebar${mobileOpen ? ' admin-sidebar--mobile-open' : ''}`}>
      <div className="admin-sidebar__brand">
        {collapsed ? (
          <span className="admin-sidebar__brand-mark" aria-label="INSTEA">
            <Coffee size={25} aria-hidden="true" />
          </span>
        ) : (
          <div className="admin-sidebar__brand-text">
            <img
              src={insteaLogo}
              alt="INSTEA"
              className="admin-sidebar__logo"
            />
            <span className="admin-sidebar__subtitle">Staff console</span>
          </div>
        )}
        <button
          type="button"
          className="admin-sidebar__mobile-toggle"
          aria-expanded={mobileOpen}
          aria-controls="admin-sidebar-navigation admin-sidebar-actions"
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          <MenuIcon size={20} aria-hidden="true" /> Menu
        </button>
      </div>

      <nav
        id="admin-sidebar-navigation"
        className="admin-sidebar__navigation"
        aria-label="Administrator navigation"
      >
        {navigation.filter(({ path }) => can(adminRoutePermissions[path])).map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            title={collapsed ? label : undefined}
            aria-label={label}
            onClick={() => {
              // The selected link is hidden when the mobile menu closes.
              if (mobileOpen) document.getElementById('admin-main-content')?.focus()
              setMobileOpen(false)
            }}
            className={({ isActive }) =>
              `admin-sidebar__link${isActive ? ' admin-sidebar__link--active' : ''}`
            }
          >
            <Icon size={22} aria-hidden="true" />
            <span className="admin-sidebar__label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar__bottom" id="admin-sidebar-actions">
        <Link
          to="/"
          className="admin-sidebar__control"
          aria-label="View customer site"
          title={collapsed ? 'View customer site' : undefined}
        >
          <ExternalLink size={21} aria-hidden="true" />
          <span className="admin-sidebar__label">View customer site</span>
        </Link>

        <button
          type="button"
          className="admin-sidebar__control"
          aria-label="Sign out"
          onClick={() => {
            clearStaffSession()
            navigate('/staff-portal', { replace: true })
          }}
        >
          <LogOut size={21} aria-hidden="true" />
          <span className="admin-sidebar__label">Sign out</span>
        </button>

        <button
          type="button"
          className="admin-sidebar__control admin-sidebar__collapse"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : undefined}
        >
          {collapsed ? (
            <ChevronsRight size={22} aria-hidden="true" />
          ) : (
            <ChevronsLeft size={22} aria-hidden="true" />
          )}

          <span className="admin-sidebar__label">Collapse</span>
        </button>
      </div>
    </aside>
  )
}
