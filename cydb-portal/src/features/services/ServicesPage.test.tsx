import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ExploreServicesPage } from './ServicesPage'
import { ServiceCard } from './ServiceCard'

describe('ExploreServicesPage', () => {
  it('shows the program information and future actions', () => {
    render(
      <MemoryRouter>
        <ExploreServicesPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Explore programs' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Home' }).getAttribute('href'),
    ).toBe('/login')
    expect(
      screen
        .getByRole('link', { name: 'Review eligibility requirements' })
        .getAttribute('href'),
    ).toContain('#eligibility-and-funding')
    expect(screen.getByText('(Requires signatory approval)').tagName).toBe(
      'STRONG',
    )
    for (const name of ['Apply', 'Request access']) {
      expect(screen.getByRole('button', { name }).hasAttribute('href')).toBe(
        false,
      )
    }
  })

  it('collapses and expands the actions with the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ExploreServicesPage />
      </MemoryRouter>,
    )

    const toggle = screen.getByRole('button', {
      name: 'Children and Youth Disability Benefit',
      expanded: true,
    })
    const expandedIcon = toggle.querySelector('svg')?.innerHTML
    toggle.focus()
    await user.keyboard('{Enter}')

    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.querySelector('svg')?.innerHTML).not.toBe(expandedIcon)
    expect(screen.queryByRole('button', { name: 'Apply' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Request access' })).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Review eligibility requirements' }),
    ).toBeTruthy()

    await user.keyboard(' ')
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.querySelector('svg')?.innerHTML).toBe(expandedIcon)
    expect(screen.getByRole('button', { name: 'Apply' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Request access' })).toBeTruthy()
  })
})

describe('ServiceCard', () => {
  it('keeps multiple cards independent', async () => {
    const user = userEvent.setup()
    render(
      <>
        <ServiceCard title="First service" description="First summary">
          First content
        </ServiceCard>
        <ServiceCard title="Second service" description="Second summary">
          Second content
        </ServiceCard>
      </>,
    )

    const first = screen.getByRole('region', { name: 'First service' })
    const second = screen.getByRole('region', { name: 'Second service' })
    await user.click(
      within(first).getByRole('button', { name: 'First service' }),
    )

    expect(
      within(first).getByText('First content').closest('[hidden]'),
    ).toBeTruthy()
    expect(within(first).getByText('First summary')).toBeTruthy()
    expect(within(second).getByRole('button', { expanded: true })).toBeTruthy()
    expect(
      within(second).getByText('Second content').closest('[hidden]'),
    ).toBeNull()
  })
})
