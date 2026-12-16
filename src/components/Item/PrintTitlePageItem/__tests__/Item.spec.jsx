import { render, screen } from '@testing-library/react'
import React from 'react'
import { Provider } from 'react-redux'
import { createStore } from 'redux'
import PrintTitlePageItem from '../Item.jsx'

const NIGERIA = { id: 'nigeria', name: 'Nigeria', path: '/g/afr/nigeria' }

const renderWithFilters = (itemFilters) =>
    render(
        <Provider
            store={createStore(() => ({
                editDashboard: {},
                selected: { displayName: 'Case notifications' },
                showDescription: false,
                dimensions: [{ id: 'ou', name: 'Organisation unit' }],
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
})

test('shows no country when none is selected', () => {
    renderWithFilters({})

    expect(screen.queryByTestId('print-title-page-org-unit')).toBeNull()
})
