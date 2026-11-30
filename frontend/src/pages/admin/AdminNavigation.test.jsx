import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../../App.jsx'
import { saveStaffSession } from '../../services/staffSessionService.js'

// Keep the real application routes and pages; avoid network requests and delays.
vi.mock('../../services/orderService.js', async (importOriginal) => ({
  ...await importOriginal(), getOrders: vi.fn().mockResolvedValue([]),
}))
vi.mock('../../services/productService.js', async (importOriginal) => ({
  ...await importOriginal(), getProducts: vi.fn().mockResolvedValue([]),
}))
vi.mock('../../services/customerService.js', async (importOriginal) => ({
  ...await importOriginal(), getCustomers: vi.fn().mockResolvedValue([]),
}))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  saveStaffSession()
})

describe('admin sidebar destinations', () => {
  it.each([
    ['Overview', '/admin', 'Overview'],
    ['Orders', '/admin/orders', 'Orders'],
    ['Menu', '/admin/products', 'Menu'],
    ['Customers', '/admin/customers', 'Customers'],
    ['Loyalty', '/admin/loyalty', 'Loyalty program'],
    ['Community', '/admin/community', 'Community'],
    ['Roles & access', '/admin/roles', 'Roles & permissions'],
    ['Employee Management', '/admin/employees', 'Employee Management'],
  ])('opens the expected page from %s', async (label, path, heading) => {
    const user = userEvent.setup()
    const start = path === '/admin/roles' ? '/admin/customers' : '/admin/roles'
    render(<MemoryRouter initialEntries={[start]}><App /></MemoryRouter>)

    expect(screen.queryByRole('heading', { level: 1, name: heading })).not.toBeInTheDocument()
    const navigation = within(screen.getByRole('navigation', { name: 'Administrator navigation' }))
    const link = navigation.getByRole('link', { name: label, exact: true })
    expect(link).toHaveAttribute('href', path)
    expect(link).not.toHaveAttribute('aria-current')

    await user.click(link)

    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('main')).toHaveFocus()
    expect(navigation.getAllByRole('link').filter((item) => item.getAttribute('aria-current') === 'page'))
      .toEqual([link])
  })
})
