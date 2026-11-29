import { useState } from 'react'
import { KeyRound, UserRoundCheck, UserRoundX } from 'lucide-react'
import AdminButton from '../../components/admin/AdminButton.jsx'
import AdminFormField from '../../components/admin/AdminFormField.jsx'
import AdminTable from '../../components/admin/AdminTable.jsx'
import useAdminPermissions from '../../auth/useAdminPermissions.js'
import {
  canManageEmployee,
  employeeRoles,
  employeeStatuses,
  getEmployeeRoleLabel,
  mockEmployees,
  normalizeEmployeeRole,
} from '../../data/employees.js'
import './AdminEmployees.css'

function employeeName(employee) {
  return `${employee.firstName} ${employee.lastName}`.trim()
}

function EmployeeRole({ role }) {
  return (
    <span className={`admin-employee-role admin-employee-role--${role}`}>
      {getEmployeeRoleLabel(role)}
    </span>
  )
}

function EmployeeStatus({ status }) {
  const label = status === 'active' ? 'Active' : 'Deactivated'

  return (
    <span className={`admin-employee-status admin-employee-status--${status}`}>
      {label}
    </span>
  )
}

export default function AdminEmployees() {
  const { role } = useAdminPermissions()
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const previewRole = normalizeEmployeeRole(role)

  const visibleEmployees = mockEmployees.filter((employee) => {
    const matchesRole =
      roleFilter === 'all' || employee.role === roleFilter
    const matchesStatus =
      statusFilter === 'all' || employee.status === statusFilter

    return matchesRole && matchesStatus
  })

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (employee) => (
        <div className="admin-employee-identity">
          <span className="admin-employee-avatar" aria-hidden="true">
            {employee.firstName[0]}
            {employee.lastName[0]}
          </span>

          <span>
            <strong>{employeeName(employee)}</strong>
            <small>{employee.id}</small>
          </span>
        </div>
      ),
    },
    {
      key: 'username',
      label: 'Username',
      render: (employee) => (
        <span className="admin-employee-username">
          {employee.username}
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (employee) => <EmployeeRole role={employee.role} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (employee) => <EmployeeStatus status={employee.status} />,
    },
    {
      key: 'actions',
      label: 'Available actions',
      render: (employee) => {
        const permitted = canManageEmployee(previewRole, employee.role)

        if (!permitted) {
          return (
            <span className="admin-employee-no-actions">
              Not permitted
            </span>
          )
        }

        return (
          <div
            className="admin-employee-actions"
            aria-describedby="employee-action-note"
          >
            <AdminButton
              variant="secondary"
              size="compact"
              disabled
              aria-label={`Reset password for ${employeeName(employee)}`}
            >
              <KeyRound size={15} aria-hidden="true" />
              Reset password
            </AdminButton>

            <AdminButton
              variant={
                employee.status === 'active' ? 'danger' : 'secondary'
              }
              size="compact"
              disabled
              aria-label={
                employee.status === 'active'
                  ? `Deactivate ${employeeName(employee)}`
                  : `Reactivate ${employeeName(employee)}`
              }
            >
              {employee.status === 'active' ? (
                <>
                  <UserRoundX size={15} aria-hidden="true" />
                  Deactivate
                </>
              ) : (
                <>
                  <UserRoundCheck size={15} aria-hidden="true" />
                  Reactivate
                </>
              )}
            </AdminButton>
          </div>
        )
      },
    },
  ]

  function clearFilters() {
    setRoleFilter('all')
    setStatusFilter('all')
  }

  const filtersActive =
    roleFilter !== 'all' || statusFilter !== 'all'

  return (
    <section
      className="admin-employees"
      aria-labelledby="admin-employees-title"
    >
      <header className="admin-employees-header">
        <div>
          <h1 id="admin-employees-title">Employee Management</h1>
          <p>
            View employee accounts, roles, account statuses, and permitted
            management actions.
          </p>
        </div>
      </header>

      <div className="admin-employees-toolbar">
        <AdminFormField
          as="select"
          label="Filter employees by role"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
        >
          <option value="all">All roles</option>
          {employeeRoles.map((employeeRole) => (
            <option key={employeeRole.id} value={employeeRole.id}>
              {employeeRole.label}
            </option>
          ))}
        </AdminFormField>

        <AdminFormField
          as="select"
          label="Filter employees by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All statuses</option>
          {employeeStatuses.map((status) => (
            <option key={status.id} value={status.id}>
              {status.label}
            </option>
          ))}
        </AdminFormField>

        {filtersActive && (
          <AdminButton
            variant="secondary"
            onClick={clearFilters}
            className="admin-employees-clear"
          >
            Clear filters
          </AdminButton>
        )}
      </div>

      <div className="admin-employees-summary">
        <p aria-live="polite">
          Showing {visibleEmployees.length}{' '}
          {visibleEmployees.length === 1 ? 'employee' : 'employees'}
        </p>

        <p>
          Preview role: <strong>{getEmployeeRoleLabel(previewRole)}</strong>
        </p>
      </div>

      <p id="employee-action-note" className="admin-employees-action-note">
        Password reset and account-status controls are displayed according to
        the role hierarchy. Their dialogs will be connected by the assigned
        account-action subtasks.
      </p>

      <AdminTable
        caption="Employee accounts"
        columns={columns}
        rows={visibleEmployees}
        emptyMessage="No employee accounts match the selected filters."
      />
    </section>
  )
}