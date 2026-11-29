import { describe, expect, it } from 'vitest'
import {
  canManageEmployee,
  employeeRoles,
  employeeStatuses,
  findMockEmployeeByCredentials,
  mockEmployees,
} from './employees.js'

describe('employee mock data', () => {
  it('contains every required employee role', () => {
    employeeRoles.forEach((role) => {
      expect(
        mockEmployees.some((employee) => employee.role === role.id),
      ).toBe(true)
    })
  })

  it('uses valid employee statuses', () => {
    const allowedStatuses = employeeStatuses.map((status) => status.id)

    mockEmployees.forEach((employee) => {
      expect(allowedStatuses).toContain(employee.status)
    })
  })

  it('contains both active and deactivated accounts', () => {
    expect(
      mockEmployees.some((employee) => employee.status === 'active'),
    ).toBe(true)

    expect(
      mockEmployees.some((employee) => employee.status === 'deactivated'),
    ).toBe(true)
  })

  it('uses unique account IDs and usernames', () => {
    const accountIds = mockEmployees.map((employee) => employee.id)
    const usernames = mockEmployees.map((employee) =>
      employee.username.toLowerCase(),
    )

    expect(new Set(accountIds).size).toBe(accountIds.length)
    expect(new Set(usernames).size).toBe(usernames.length)
  })

  it('includes every required account property', () => {
    mockEmployees.forEach((employee) => {
      expect(employee).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          firstName: expect.any(String),
          lastName: expect.any(String),
          username: expect.any(String),
          mockPassword: expect.any(String),
          role: expect.any(String),
          status: expect.any(String),
        }),
      )
    })
  })

  it('can find a mock employee using demo credentials', () => {
    const employee = mockEmployees[0]

    expect(
      findMockEmployeeByCredentials(
        employee.username,
        employee.mockPassword,
      ),
    ).toEqual(employee)

    expect(
      findMockEmployeeByCredentials(employee.username, 'wrong-password'),
    ).toBeNull()
  })
})

describe('employee role hierarchy', () => {
  it('allows an owner to manage lower roles', () => {
    expect(canManageEmployee('owner', 'admin')).toBe(true)
    expect(canManageEmployee('owner', 'manager')).toBe(true)
    expect(canManageEmployee('owner', 'staff')).toBe(true)
  })

  it('allows an admin to manage managers and staff only', () => {
    expect(canManageEmployee('admin', 'owner')).toBe(false)
    expect(canManageEmployee('admin', 'admin')).toBe(false)
    expect(canManageEmployee('admin', 'manager')).toBe(true)
    expect(canManageEmployee('admin', 'staff')).toBe(true)
  })

  it('allows a manager to manage staff only', () => {
    expect(canManageEmployee('manager', 'admin')).toBe(false)
    expect(canManageEmployee('manager', 'manager')).toBe(false)
    expect(canManageEmployee('manager', 'staff')).toBe(true)
  })

  it('does not allow staff to manage employee accounts', () => {
    expect(canManageEmployee('staff', 'owner')).toBe(false)
    expect(canManageEmployee('staff', 'admin')).toBe(false)
    expect(canManageEmployee('staff', 'manager')).toBe(false)
    expect(canManageEmployee('staff', 'staff')).toBe(false)
  })

  it('treats the existing administrator preview as admin', () => {
    expect(canManageEmployee('administrator', 'manager')).toBe(true)
    expect(canManageEmployee('administrator', 'admin')).toBe(false)
  })
})