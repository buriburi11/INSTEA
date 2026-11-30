import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import AdminLayout from './AdminLayout.jsx'
import StaffLogin from '../pages/admin/StaffLogin.jsx'
import { readStaffSession, saveStaffSession, STAFF_SESSION_KEY } from '../services/staffSessionService.js'

const protectedPage = vi.fn()

function ProtectedPage() {
  protectedPage()
  return <h1>Protected customer records</h1>
}

function renderRoute(path = '/admin/customers') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/staff-portal" element={<StaffLogin />} />
        <Route path="/" element={<h1>Customer site</h1>} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<h1>Admin overview</h1>} />
          <Route path="customers" element={<ProtectedPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.restoreAllMocks()
  protectedPage.mockClear()
  sessionStorage.clear()
  localStorage.clear()
})

afterEach(() => vi.restoreAllMocks())

function signIn() {
  fireEvent.change(screen.getByRole('textbox', { name: 'Work email' }), { target: { value: 'staff@example.com' } })
  fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: 'Sample123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in', exact: true }))
}

describe('mock staff access', () => {
  it('redirects unsigned direct visits without mounting protected content', () => {
    renderRoute()
    expect(screen.getByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Please sign in')
    expect(protectedPage).not.toHaveBeenCalled()
  })

  it.each(['invalid json', '{"version":1,"role":"unknown"}'])('rejects invalid saved sessions: %s', (value) => {
    sessionStorage.setItem(STAFF_SESSION_KEY, value)
    renderRoute()
    expect(screen.getByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument()
    expect(protectedPage).not.toHaveBeenCalled()
  })

  it('does not treat a customer login as a staff session', () => {
    localStorage.setItem('instea.mockCustomer', JSON.stringify({ id: 'customer-1' }))
    renderRoute()
    expect(protectedPage).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument()
  })

  it('returns to the requested page after demo sign-in without saving credentials', () => {
    renderRoute()
    signIn()
    expect(screen.getByRole('heading', { name: 'Protected customer records' })).toBeInTheDocument()
    expect(readStaffSession()).toEqual({ version: 1, role: 'administrator' })
  })

  it('keeps restricted roles blocked after the layout remounts', () => {
    saveStaffSession()
    const view = renderRoute()
    fireEvent.change(screen.getByRole('combobox', { name: 'Preview role' }), { target: { value: 'staff' } })
    expect(screen.getByRole('heading', { name: 'Access restricted' })).toBeInTheDocument()
    view.unmount()
    protectedPage.mockClear()
    renderRoute()
    expect(screen.getByRole('heading', { name: 'Access restricted' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return to customer site' })).toHaveAttribute('href', '/')
    expect(protectedPage).not.toHaveBeenCalled()
  })

  it('clears the session on sign-out and blocks subsequent direct visits', () => {
    saveStaffSession()
    const view = renderRoute()
    fireEvent.click(screen.getByRole('button', { name: 'Sign out', exact: true }))
    expect(readStaffSession()).toBeNull()
    expect(screen.getByRole('heading', { name: 'Staff sign in' })).toBeInTheDocument()
    view.unmount()
    protectedPage.mockClear()
    renderRoute()
    expect(protectedPage).not.toHaveBeenCalled()
  })

  it('shows a friendly error if the browser cannot save a session', () => {
    renderRoute()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage denied') })
    signIn()
    expect(screen.getByRole('alert')).toHaveTextContent('Allow session storage')
    expect(protectedPage).not.toHaveBeenCalled()
  })
})
