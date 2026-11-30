import { useEffect, useRef } from 'react'
import AdminButton from './AdminButton.jsx'
import { getEmployeeRoleLabel } from '../../data/employees.js'
import './DeactivateEmployeeDialog.css'

// ===========================
//    EMPLOYEE DEACTIVATION
// ===========================

export default function DeactivateEmployeeDialog({
  employee,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null)

  const employeeName = `${employee.firstName} ${employee.lastName}`.trim()

  // ------- OPEN DIALOG -------

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // ------- CONFIRMATION DIALOG -------

  return (
    <dialog
      ref={dialogRef}
      className="admin-deactivate-employee-dialog"
      aria-labelledby="admin-deactivate-employee-title"
      aria-describedby="admin-deactivate-employee-warning"
      onClose={onCancel}
    >
      <h2 id="admin-deactivate-employee-title">
        Deactivate Employee Account
      </h2>

      {/* ------- EMPLOYEE DETAILS ------- */}

      <p className="admin-deactivate-employee-details">
        <strong>{employeeName}</strong>
        <span>
          {employee.username} · {getEmployeeRoleLabel(employee.role)} · {employee.id}
        </span>
      </p>

      {/* ------- CONFIRMATION WARNING ------- */}

      <p id="admin-deactivate-employee-warning">
        Are you sure you want to deactivate this employee account?
        The account will be marked as deactivated and will remain
        in the employee list.
      </p>

      {/* ------- DIALOG ACTIONS ------- */}

      <div className="admin-deactivate-employee-actions">
        <AdminButton
          type="button"
          variant="secondary"
          onClick={onCancel}
          autoFocus
        >
          Cancel
        </AdminButton>

        <AdminButton
          type="button"
          variant="danger"
          onClick={onConfirm}
        >
          Deactivate
        </AdminButton>
      </div>
    </dialog>
  )
}
