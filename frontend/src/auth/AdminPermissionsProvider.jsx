import { useState } from 'react'
import { AdminPermissionsContext } from './AdminPermissionsContext.js'
import { readStaffSession, saveStaffSession } from '../services/staffSessionService.js'
import { adminRoles } from '../data/adminPermissions.js'
import { hasAdminPermission, readAdminPermissions, saveAdminPermissions } from '../services/adminPermissionService.js'

export default function AdminPermissionsProvider({ children }) {
  const [settings, setSettings] = useState(readAdminPermissions)
  // Keep the preview role across refreshes; customer login is independent.
  const [role, setRole] = useState(() => readStaffSession()?.role ?? 'administrator')

  function can(permission) {
    return hasAdminPermission(settings.permissions, role, permission)
  }

  function savePermissions(draft) {
    if (!can('roles.manage')) return { success: false, error: 'Your preview role cannot manage permissions.' }
    const result = saveAdminPermissions(draft)
    if (result.success) setSettings({ permissions: result.permissions, warning: '' })
    return result
  }

  function changeRole(nextRole) {
    if (adminRoles.some((entry) => entry.id === nextRole) && saveStaffSession(nextRole)) setRole(nextRole)
  }

  return (
    <AdminPermissionsContext.Provider value={{
      permissions: settings.permissions,
      storageWarning: settings.warning,
      role,
      changeRole,
      can,
      savePermissions,
    }}>
      {children}
    </AdminPermissionsContext.Provider>
  )
}
