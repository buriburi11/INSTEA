import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminEmployees from './AdminEmployees.jsx'

// INST-396: resetting a lower-tier employee's mock password.

const preview = vi.hoisted(() => ({ role: 'administrator' }))

vi.mock('../../auth/useAdminPermissions.js', () => ({
  default: () => ({ role: preview.role }),
}))

// jsdom has no native dialog methods. Stub only the open/close lifecycle, like StaffLogin.test.jsx.
beforeEach(() => {
  preview.role = 'administrator'
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: vi.fn(function () { this.setAttribute('open', '') }),
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: vi.fn(function () {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    }),
  })
})

afterEach(() => {
  delete HTMLDialogElement.prototype.showModal
  delete HTMLDialogElement.prototype.close
})

const VALID_PASSWORD = 'NewTeaLeaf#2026'

const resetButton = (name) => screen.queryByRole('button', { name: `Reset password for ${name}` })

function openReset(name) {
  fireEvent.click(resetButton(name))
  return within(screen.getByRole('dialog', { name: 'Reset password' }))
}

function fillAndSubmit(dialog, newPassword, confirmPassword = newPassword) {
  fireEvent.change(dialog.getByLabelText(/^New password/), { target: { value: newPassword } })
  fireEvent.change(dialog.getByLabelText(/^Re-enter password/), { target: { value: confirmPassword } })
  fireEvent.click(dialog.getByRole('button', { name: 'Reset password' }))
}

describe('Reset employee password', () => {
  it('opens a dialog that identifies the selected employee', () => {
    render(<AdminEmployees />)
    const dialog = openReset('Priya Shah')

    expect(dialog.getByText('Priya Shah')).toBeInTheDocument()
    expect(dialog.getByText(/priya\.manager · Manager · EMP-1003/)).toBeInTheDocument()
    expect(dialog.getByLabelText(/^New password/)).toBeInTheDocument()
    expect(dialog.getByLabelText(/^Re-enter password/)).toBeInTheDocument()
  })

  it('never displays the existing password', () => {
    render(<AdminEmployees />)
    openReset('Priya Shah')

    expect(screen.queryByText('DemoManager!2026')).not.toBeInTheDocument()
    expect(screen.queryByDisplayValue('DemoManager!2026')).not.toBeInTheDocument()
  })

  it('requires both fields', () => {
    render(<AdminEmployees />)
    const dialog = openReset('Priya Shah')
    fillAndSubmit(dialog, '', '')

    expect(dialog.getByRole('alert')).toHaveTextContent('Please enter and re-enter the new password.')
  })

  it('requires the password requirements to be met', () => {
    render(<AdminEmployees />)
    const dialog = openReset('Priya Shah')
    fillAndSubmit(dialog, 'short')

    expect(dialog.getByRole('alert')).toHaveTextContent('Password must meet all security requirements.')
    expect(dialog.getByText(/At least 12 characters/)).toHaveClass('invalid')
  })

  it('requires both passwords to match', () => {
    render(<AdminEmployees />)
    const dialog = openReset('Priya Shah')
    fillAndSubmit(dialog, VALID_PASSWORD, `${VALID_PASSWORD}x`)

    expect(dialog.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  })

  it('shows a confirmation after a successful reset', () => {
    render(<AdminEmployees />)
    fillAndSubmit(openReset('Priya Shah'), VALID_PASSWORD)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Password for Priya Shah was reset.')
    expect(screen.queryByText(VALID_PASSWORD)).not.toBeInTheDocument()
  })

  it('closes without changes when cancelled', () => {
    render(<AdminEmployees />)
    const dialog = openReset('Priya Shah')
    fireEvent.change(dialog.getByLabelText(/^New password/), { target: { value: VALID_PASSWORD } })
    fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText(/was reset/)).not.toBeInTheDocument()
    expect(resetButton('Priya Shah')).toHaveFocus()
  })

  it('closes without changes when Escape closes the dialog', () => {
    render(<AdminEmployees />)
    openReset('Priya Shah')
    screen.getByRole('dialog').close()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText(/was reset/)).not.toBeInTheDocument()
  })

  // Who can reset whom (rows: Camille = Owner, Jordan = Admin, Priya = Manager, Elias = Staff)
  it.each([
    ['owner', ['Jordan Lee', 'Priya Shah', 'Elias Brooks'], ['Camille Laurent']],
    ['administrator', ['Priya Shah', 'Elias Brooks'], ['Camille Laurent', 'Jordan Lee']],
    ['manager', ['Elias Brooks'], ['Camille Laurent', 'Jordan Lee', 'Priya Shah']],
    ['staff', [], ['Camille Laurent', 'Jordan Lee', 'Priya Shah', 'Elias Brooks']],
  ])('%s can reset only lower-tier accounts', (role, allowed, notAllowed) => {
    preview.role = role
    render(<AdminEmployees />)

    for (const name of allowed) expect(resetButton(name)).toBeInTheDocument()
    for (const name of notAllowed) expect(resetButton(name)).not.toBeInTheDocument()
  })

  it('lets an Owner reset an Admin password', () => {
    preview.role = 'owner'
    render(<AdminEmployees />)
    fillAndSubmit(openReset('Jordan Lee'), VALID_PASSWORD)

    expect(screen.getByRole('status')).toHaveTextContent('Password for Jordan Lee was reset.')
  })
})
