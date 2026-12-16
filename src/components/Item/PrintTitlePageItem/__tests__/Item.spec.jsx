import { render, screen } from '@testing-library/react'
import React from 'react'
import { Provider } from 'react-redux'
import { createStore } from 'redux'
import PrintTitlePageItem from '../Item.jsx'

const NIGERIA = { id: 'nigeria', name: 'Nigeria', path: '/g/afr/nigeria' }
const YEAR = { id: '2026', name: '2026' }

const renderWithFilters = (itemFilters) =>
    render(
        <Provider
            store={createStore(() => ({
                editDashboard: {},
                selected: { displayName: 'Case notifications' },
                showDescription: false,
                dimensions: [
                    { id: 'ou', name: 'Organisation unit' },
                    { id: 'pe', name: 'Period' },
                ],
                itemFilters,
            }))}
        >
            <PrintTitlePageItem />
        </Provider>
    )

test('shows the selected country under the dashboard name', () => {
    renderWithFilters({ ou: [NIGERIA] })

    expect(screen.getByTestId('print-title-page-org-unit')).toHaveTextContent(
        'Nigeria'
    )
    expect(screen.queryByText('Filters applied')).toBeNull()
})

test('lists the other filters, but not the country', () => {
    renderWithFilters({ ou: [NIGERIA], pe: [YEAR] })

    expect(screen.getByText('Filters applied')).toBeInTheDocument()
    expect(screen.getByText('Period: 2026')).toBeInTheDocument()
    expect(screen.queryByText(/Organisation unit/)).toBeNull()
})

test('shows no country when none is selected', () => {
    renderWithFilters({})

    expect(screen.queryByTestId('print-title-page-org-unit')).toBeNull()
})
