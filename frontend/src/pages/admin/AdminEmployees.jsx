import { useRef, useState } from 'react'
import { KeyRound, UserRoundCheck, UserRoundX, Eye, EyeOff } from 'lucide-react'
import AdminButton from '../../components/admin/AdminButton.jsx'
import AdminFormField from '../../components/admin/AdminFormField.jsx'
import AdminTable from '../../components/admin/AdminTable.jsx'
import ResetEmployeePasswordDialog from '../../components/admin/ResetEmployeePasswordDialog.jsx'
import DeactivateEmployeeDialog from '../../components/admin/DeactivateEmployeeDialog.jsx'
import useAdminPermissions from '../../auth/useAdminPermissions.js'
import {
  canManageEmployee,
  employeeRoles,
  employeeStatuses,
  getEmployeeRoleLabel,
  mockEmployees,
  normalizeEmployeeRole,
} from '../../data/employees.js'
import { checkEmployeePassword, isEmployeePasswordValid } from '../../utils/employeePassword.js'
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

  // Store employee accounts and allow new accounts to be added
  const [employees, setEmployees] = useState([...mockEmployees])

  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Track whether the Create New Account form is open
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Store the new employee's account information
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  // Confirm the password to prevent typing mistakes
  const [confirmPassword, setConfirmPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('')

  // Control password visibility independently for each field
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Store account creation validation errors
  const [formError, setFormError] = useState('')

  // Store the successful account creation confirmation
  const [successMessage, setSuccessMessage] = useState('')

  // INST-396: employee whose password is being reset (dialog open when set),
  // and the button that opened it so focus can return there afterwards
  const [resetTarget, setResetTarget] = useState(null)
  const resetTriggerRef = useRef(null)

  // INST-397: employee whose account is being deactivated
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const deactivateTriggerRef = useRef(null)

  const previewRole = normalizeEmployeeRole(role)

  // Determine which employee roles the current user can create
  const availableRoles = employeeRoles.filter(
    (employeeRole) => canManageEmployee(previewRole, employeeRole.id)
  )

  const canCreateAccount = availableRoles.length > 0
  // Password security requirements (shared with password reset)
  const passwordRequirements = checkEmployeePassword(password)

  // Check whether all password requirements are satisfied
  const isPasswordValid = isEmployeePasswordValid(password)

  const visibleEmployees = employees.filter((employee) => {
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
              aria-label={`Reset password for ${employeeName(employee)}`}
              onClick={(event) => openResetPassword(employee, event.currentTarget)}
            >
              <KeyRound size={15} aria-hidden="true" />
              Reset password
            </AdminButton>

            <AdminButton
              variant={
                employee.status === 'active' ? 'danger' : 'secondary'
              }
              size="compact"
              disabled={employee.status !== 'active'}
              onClick={(event) => openDeactivateAccount(employee, event.currentTarget)}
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

  // INST-396: open the reset-password dialog for an employee
  function openResetPassword(employee, trigger) {
    resetTriggerRef.current = trigger
    setSuccessMessage('')
    setResetTarget(employee)
  }

  function closeResetPassword() {
    setResetTarget(null)
    resetTriggerRef.current?.focus()
  }

  // Save the new mock password. It is stored but never displayed.
  function handleResetPassword(employee, newPassword) {
    setEmployees((previousEmployees) =>
      previousEmployees.map((entry) =>
        entry.id === employee.id ? { ...entry, mockPassword: newPassword } : entry
      )
    )
    setSuccessMessage(`Password for ${employeeName(employee)} was reset.`)
    closeResetPassword()
  }

// INST-397: open the deactivation confirmation dialog
function openDeactivateAccount(employee, trigger) {
  if (
    employee.status !== 'active' ||
    employee.role === 'owner' ||
    !canManageEmployee(previewRole, employee.role)
  ) {
    return
  }

  deactivateTriggerRef.current = trigger
  setSuccessMessage('')
  setDeactivateTarget(employee)
}

// Close the deactivation dialog without making changes
function closeDeactivateAccount() {
  setDeactivateTarget(null)
  deactivateTriggerRef.current?.focus()
}

// Confirm employee account deactivation
function handleDeactivateAccount() {
  if (
    !deactivateTarget ||
    deactivateTarget.status !== 'active' ||
    deactivateTarget.role === 'owner' ||
    !canManageEmployee(previewRole, deactivateTarget.role)
  ) {
    return
  }

  setEmployees((previousEmployees) =>
    previousEmployees.map((employee) =>
      employee.id === deactivateTarget.id
        ? { ...employee, status: 'deactivated' }
        : employee
    )
  )

  setSuccessMessage(
    `Employee account for ${employeeName(deactivateTarget)} was successfully deactivated.`
  )

  closeDeactivateAccount()
}

  // Validate employee account information before creation
  function handleCreateAccount(event) {
    event.preventDefault()
    setFormError('')

    // Check that all required fields are completed
    if (!firstName.trim() || !lastName.trim() ||
      !username.trim() || !password ||
      !confirmPassword || !selectedRole) {
      setFormError('Please complete all required fields.')
      return
    }

    // Check whether the username already exists
    const usernameExists = employees.some(
      (employee) =>
        employee.username.toLowerCase() === username.trim().toLowerCase()
    )

    if (usernameExists) {
      setFormError('This username is already taken.')
      return
    }

    // Check password security requirements
    if (!isPasswordValid) {
      setFormError('Password must meet all security requirements.')
      return
    }

    // Check whether both passwords match
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    // Verify that the current user can create the selected role
    if (!canManageEmployee(previewRole, selectedRole)) {
      setFormError('You do not have permission to create this role.')
      return
    }

    // Create the new employee account
    const newEmployee = {
      id: `EMP-${Date.now()}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      role: selectedRole,
      status: 'active',
    }

    // Add the new employee to the existing employee list
    setEmployees((previousEmployees) => [
      ...previousEmployees,
      newEmployee,
    ])

    // Confirm that the employee account was successfully created
    setSuccessMessage(
      `Employee account for ${newEmployee.firstName} ${newEmployee.lastName} was successfully created.`
    )

    // Clear the form and close it after successful creation
    resetCreateForm()
    setShowCreateForm(false)
  }

  // Clear all employee account form fields
  function resetCreateForm() {
    setFirstName('')
    setLastName('')
    setUsername('')
    setPassword('')
    setConfirmPassword('')
    setSelectedRole('')
    setFormError('')
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  // Cancel account creation and discard entered information
  function cancelCreateAccount() {
    resetCreateForm()
    setShowCreateForm(false)
  }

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

        {/* Show the Create New Account button only when the form is closed */}
        {canCreateAccount && !showCreateForm && (
          <AdminButton
            onClick={() => setShowCreateForm(true)}
          >
            + Create New Account
          </AdminButton>
        )}

      </header>

      {/* Successful employee account action confirmation */}
      {successMessage && (
        <div className="admin-employee-success" role="status">
          <span>✓ {successMessage}</span>

          <button
            type="button"
            className="admin-employee-success-close"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss success message"
          >
            ×
          </button>
        </div>
      )}

      {/* Create New Employee Account form */}
      {canCreateAccount && showCreateForm && (
        <form
          className="admin-employee-create-form"
          onSubmit={handleCreateAccount}
        >

          <h2>Create New Employee Account</h2>

          <p>Enter the details for the new employee account.</p>

          {/* Employee personal information */}
          <AdminFormField
            label="First Name"
            type="text"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
          />

          <AdminFormField
            label="Last Name"
            type="text"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
          />

          {/* Employee username */}
          <AdminFormField
            label="Username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          {/* Password field with accessible visibility toggle */}
          <div className="admin-password-field">
            <AdminFormField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              required
            />

            {/* Toggle password visibility */}
            <button
              type="button"
              className="admin-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Confirm password with accessible visibility toggle */}
          <div className="admin-password-field">
            <AdminFormField
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />

            {/* Toggle confirm password visibility */}
            <button
              type="button"
              className="admin-password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword
                ? 'Hide confirm password'
                : 'Show confirm password'}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Live password requirements checklist */}
          <div className="admin-password-requirements">
            <p>Password must contain:</p>

            <ul>
              <li className={passwordRequirements.minLength ? 'valid' : 'invalid'}>
                {passwordRequirements.minLength ? '✓' : '○'} At least 12 characters
              </li>

              <li className={passwordRequirements.hasUppercase ? 'valid' : 'invalid'}>
                {passwordRequirements.hasUppercase ? '✓' : '○'} One uppercase letter
              </li>

              <li className={passwordRequirements.hasLowercase ? 'valid' : 'invalid'}>
                {passwordRequirements.hasLowercase ? '✓' : '○'} One lowercase letter
              </li>

              <li className={passwordRequirements.hasNumber ? 'valid' : 'invalid'}>
                {passwordRequirements.hasNumber ? '✓' : '○'} One number
              </li>

              <li className={passwordRequirements.hasSpecialCharacter ? 'valid' : 'invalid'}>
                {passwordRequirements.hasSpecialCharacter ? '✓' : '○'} One special character
              </li>
            </ul>
          </div>

          {/* Display only roles the current user can create */}
          <AdminFormField
            as="select"
            label="Role"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
            required
          >
            <option value="">Select a role</option>

            {availableRoles.map((employeeRole) => (
              <option key={employeeRole.id} value={employeeRole.id}>
                {employeeRole.label}
              </option>
            ))}
          </AdminFormField>

          {/* Display account creation validation errors */}
          {formError && (
            <p className="admin-employee-form-error" role="alert">
              {formError}
            </p>
          )}

          {/* Account creation form actions */}
          <div className="admin-employee-create-actions">
            <AdminButton type="submit">
              Create Account
            </AdminButton>

            <AdminButton
              type="button"
              variant="secondary"
              onClick={cancelCreateAccount}
            >
              Cancel
            </AdminButton>
          </div>
        </form>
      )}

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
        Password reset and account deactivation controls are available according to the role hierarchy.
      </p>

      <AdminTable
        caption="Employee accounts"
        columns={columns}
        rows={visibleEmployees}
        emptyMessage="No employee accounts match the selected filters."
      />

      {resetTarget && (
        <ResetEmployeePasswordDialog
          key={resetTarget.id}
          employee={resetTarget}
          actorRole={previewRole}
          onReset={handleResetPassword}
          onCancel={closeResetPassword}
        />
      )}

      {/* INST-397: employee deactivation confirmation dialog */}
      {deactivateTarget && (
        <DeactivateEmployeeDialog
          employee={deactivateTarget}
          onConfirm={handleDeactivateAccount}
          onCancel={closeDeactivateAccount}
        />
      )}
    </section>
  )
}