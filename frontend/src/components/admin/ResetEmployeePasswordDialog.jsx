import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import AdminButton from './AdminButton.jsx'
import AdminFormField from './AdminFormField.jsx'
import { canManageEmployee, getEmployeeRoleLabel } from '../../data/employees.js'
import {
  checkEmployeePassword,
  employeePasswordRules,
  isEmployeePasswordValid,
} from '../../utils/employeePassword.js'
import './ResetEmployeePasswordDialog.css'

// INST-396: lets an authorized user set a new mock password for a lower-tier employee.
// The existing password is never read or shown. Uses a native <dialog> like StaffLogin,
// which provides the backdrop, Escape to close, and focus containment.

export default function ResetEmployeePasswordDialog({ employee, actorRole, onReset, onCancel }) {
  const dialogRef = useRef(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')

  const employeeName = `${employee.firstName} ${employee.lastName}`.trim()
  const requirements = checkEmployeePassword(newPassword)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleSubmit(event) {
    event.preventDefault()

    if (!newPassword || !confirmPassword) {
      setError('Please enter and re-enter the new password.')
      return
    }

    if (!isEmployeePasswordValid(newPassword)) {
      setError('Password must meet all security requirements.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    // Checked again on save, not only when the button is shown.
    if (!canManageEmployee(actorRole, employee.role)) {
      setError('You do not have permission to reset this employee’s password.')
      return
    }

    onReset(employee, newPassword)
  }

  return (
    <dialog
      ref={dialogRef}
      className="admin-reset-password-dialog"
      aria-labelledby="admin-reset-password-title"
      aria-describedby="admin-reset-password-employee"
      // Escape (or close()) ends the dialog; treat it as Cancel so nothing changes.
      onClose={onCancel}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="admin-reset-password-title">Reset password</h2>

        <p id="admin-reset-password-employee" className="admin-reset-password-employee">
          For <strong>{employeeName}</strong>
          <span>
            {employee.username} · {getEmployeeRoleLabel(employee.role)} · {employee.id}
          </span>
        </p>

        <div className="admin-password-field">
          <AdminFormField
            label="New password"
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value)
              setError('')
            }}
            autoComplete="new-password"
            autoFocus
            required
          />
          <button
            type="button"
            className="admin-password-toggle"
            onClick={() => setShowNewPassword((current) => !current)}
            aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
          >
            {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="admin-password-field">
          <AdminFormField
            label="Re-enter password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              setError('')
            }}
            autoComplete="new-password"
            required
          />
          <button
            type="button"
            className="admin-password-toggle"
            onClick={() => setShowConfirmPassword((current) => !current)}
            aria-label={showConfirmPassword ? 'Hide re-entered password' : 'Show re-entered password'}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="admin-password-requirements">
          <p>Password must contain:</p>
          <ul>
            {employeePasswordRules.map((rule) => (
              <li key={rule.id} className={requirements[rule.id] ? 'valid' : 'invalid'}>
                {requirements[rule.id] ? '✓' : '○'} {rule.label}
              </li>
            ))}
          </ul>
        </div>

        {error && (
          <p className="admin-employee-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-reset-password-actions">
          <AdminButton type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </AdminButton>
          <AdminButton type="submit">Reset password</AdminButton>
        </div>
      </form>
    </dialog>
  )
}
