import { adminRoles } from '../data/adminPermissions.js'

// Frontend preview only. A real staff session must be verified by the backend.
export const STAFF_SESSION_KEY = 'instea.mockStaffSession.v1'

export function readStaffSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(STAFF_SESSION_KEY))
    return session?.version === 1 && adminRoles.some(({ id }) => id === session.role)
      ? session
      : null
  } catch {
    return null
  }
}

export function saveStaffSession(role = 'administrator') {
  if (!adminRoles.some(({ id }) => id === role)) return false
  try {
    sessionStorage.setItem(STAFF_SESSION_KEY, JSON.stringify({ version: 1, role }))
    return true
  } catch {
    return false
  }
}

export function clearStaffSession() {
  sessionStorage.removeItem(STAFF_SESSION_KEY)
}
