/*
 * FRONTEND DEMO DATA ONLY.
 *
 * The passwords below are temporary mock values for the CSC 190 prototype.
 * They are not real credentials and must be removed when backend
 * authentication is implemented.
 */

export const employeeRoles = Object.freeze([
  { id: 'owner', label: 'Owner' },
  { id: 'admin', label: 'Admin' },
  { id: 'manager', label: 'Manager' },
  { id: 'staff', label: 'Staff' },
])

export const employeeStatuses = Object.freeze([
  { id: 'active', label: 'Active' },
  { id: 'deactivated', label: 'Deactivated' },
])

const roleRank = Object.freeze({
  owner: 4,
  admin: 3,
  manager: 2,
  staff: 1,
})

export const mockEmployees = Object.freeze([
  Object.freeze({
    id: 'EMP-1001',
    firstName: 'Camille',
    lastName: 'Laurent',
    username: 'camille.owner',
    mockPassword: 'DemoOwner!2026',
    role: 'owner',
    status: 'active',
  }),
  Object.freeze({
    id: 'EMP-1002',
    firstName: 'Jordan',
    lastName: 'Lee',
    username: 'jordan.admin',
    mockPassword: 'DemoAdmin!2026',
    role: 'admin',
    status: 'active',
  }),
  Object.freeze({
    id: 'EMP-1003',
    firstName: 'Priya',
    lastName: 'Shah',
    username: 'priya.manager',
    mockPassword: 'DemoManager!2026',
    role: 'manager',
    status: 'active',
  }),
  Object.freeze({
    id: 'EMP-1004',
    firstName: 'Elias',
    lastName: 'Brooks',
    username: 'elias.staff',
    mockPassword: 'DemoStaff!2026',
    role: 'staff',
    status: 'active',
  }),
  Object.freeze({
    id: 'EMP-1005',
    firstName: 'Noelle',
    lastName: 'Martin',
    username: 'noelle.staff',
    mockPassword: 'DemoStaff2!2026',
    role: 'staff',
    status: 'deactivated',
  }),
])

export function normalizeEmployeeRole(role) {
  if (role === 'administrator') return 'admin'
  return role
}

export function getEmployeeRoleLabel(role) {
  const normalizedRole = normalizeEmployeeRole(role)

  return employeeRoles.find((entry) => entry.id === normalizedRole)?.label
    ?? 'Unknown role'
}

export function canManageEmployee(actorRole, targetRole) {
  const normalizedActor = normalizeEmployeeRole(actorRole)
  const normalizedTarget = normalizeEmployeeRole(targetRole)

  if (!roleRank[normalizedActor] || !roleRank[normalizedTarget]) return false

  return roleRank[normalizedActor] > roleRank[normalizedTarget]
}

export function findMockEmployeeByCredentials(username, password) {
  const normalizedUsername = username.trim().toLowerCase()

  return mockEmployees.find(
    (employee) =>
      employee.username.toLowerCase() === normalizedUsername
      && employee.mockPassword === password,
  ) ?? null
}