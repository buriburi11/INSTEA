import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminEmployees from './AdminEmployees.jsx'

const preview = vi.hoisted(() => ({
  role: 'administrator',
}))

vi.mock('../../auth/useAdminPermissions.js', () => ({
  default: () => ({
    role: preview.role,
  }),
}))

describe('AdminEmployees', () => {
  beforeEach(() => {
    preview.role = 'administrator'
  })

  it('displays employee account information', () => {
    render(<AdminEmployees />)

    expect(screen.getByText('Camille Laurent')).toBeInTheDocument()
    expect(screen.getByText('camille.owner')).toBeInTheDocument()
    expect(screen.getByText('EMP-1001')).toBeInTheDocument()

    expect(screen.getAllByText('Owner').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Manager').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Staff').length).toBeGreaterThan(0)
  })

  it('does not display mock passwords', () => {
    render(<AdminEmployees />)

    expect(screen.queryByText('DemoOwner!2026')).not.toBeInTheDocument()
    expect(screen.queryByText('DemoAdmin!2026')).not.toBeInTheDocument()
  })

  it('filters employee accounts by role', () => {
    render(<AdminEmployees />)

    fireEvent.change(
      screen.getByLabelText('Filter employees by role'),
      { target: { value: 'manager' } },
    )

    expect(screen.getByText('Priya Shah')).toBeInTheDocument()
    expect(screen.queryByText('Camille Laurent')).not.toBeInTheDocument()
    expect(screen.queryByText('Jordan Lee')).not.toBeInTheDocument()
  })

  it('filters employee accounts by status', () => {
    render(<AdminEmployees />)

    fireEvent.change(
      screen.getByLabelText('Filter employees by status'),
      { target: { value: 'deactivated' } },
    )

    expect(screen.getByText('Noelle Martin')).toBeInTheDocument()
    expect(screen.queryByText('Elias Brooks')).not.toBeInTheDocument()
  })

  it('displays an empty state when filters have no matches', () => {
    render(<AdminEmployees />)

    fireEvent.change(
      screen.getByLabelText('Filter employees by role'),
      { target: { value: 'owner' } },
    )

    fireEvent.change(
      screen.getByLabelText('Filter employees by status'),
      { target: { value: 'deactivated' } },
    )

    expect(
      screen.getByText(
        'No employee accounts match the selected filters.',
      ),
    ).toBeInTheDocument()
  })

  it('clears active filters', () => {
    render(<AdminEmployees />)

    fireEvent.change(
      screen.getByLabelText('Filter employees by role'),
      { target: { value: 'staff' } },
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Clear filters' }),
    )

    expect(
      screen.getByLabelText('Filter employees by role'),
    ).toHaveValue('all')

    expect(screen.getByText('Camille Laurent')).toBeInTheDocument()
  })

  it('follows the employee role hierarchy', () => {
    render(<AdminEmployees />)

    expect(
      screen.queryByRole('button', {
        name: 'Reset password for Camille Laurent',
      }),
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: 'Reset password for Jordan Lee',
      }),
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Reset password for Priya Shah',
      }),
    ).toBeDisabled()

    expect(
      screen.getByRole('button', {
        name: 'Reset password for Elias Brooks',
      }),
    ).toBeDisabled()
  })
})