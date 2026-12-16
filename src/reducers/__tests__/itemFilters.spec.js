import reducer, {
    DEFAULT_STATE_ITEM_FILTERS,
    REMOVE_ITEM_FILTER,
    CLEAR_ITEM_FILTERS,
    msGetNamedItemFilters,
    sGetFiltersWithoutOrgUnit,
    sGetSelectedOrgUnit,
} from '../itemFilters.js'

const testKey = 'ou'
const testValue = [{ id: 'ou1', name: 'OU test' }]

const testState = {
    [testKey]: testValue,
}

describe('item filter reducer', () => {
    describe('reducer', () => {
        it('should return the default state', () => {
            const actualState = reducer(DEFAULT_STATE_ITEM_FILTERS, {})

            expect(actualState).toEqual(DEFAULT_STATE_ITEM_FILTERS)
        })

        it('should remove a filter', () => {
            const action = {
                type: REMOVE_ITEM_FILTER,
                id: testKey,
            }

            const expectedState = DEFAULT_STATE_ITEM_FILTERS

            const actualState = reducer(testState, action)

            expect(actualState).toEqual(expectedState)
        })

        it('should clear all filters', () => {
            const action = {
                type: CLEAR_ITEM_FILTERS,
            }

            const expectedState = DEFAULT_STATE_ITEM_FILTERS

            const actualState = reducer(testState, action)

            expect(actualState).toEqual(expectedState)
        })

        it('should keep the filters in keepIds when it clears', () => {
            const periodFilter = [{ id: '2019', name: '2019' }]
            const action = { type: CLEAR_ITEM_FILTERS, keepIds: ['ou'] }

            const actualState = reducer(
                { ...testState, pe: periodFilter },
                action
            )

            expect(actualState).toEqual(testState)
        })

        it('should clear all filters when keepIds is empty', () => {
            const action = { type: CLEAR_ITEM_FILTERS, keepIds: [] }

            expect(reducer(testState, action)).toEqual(
                DEFAULT_STATE_ITEM_FILTERS
            )
        })

        it('should return no filters when a kept filter is not set', () => {
            const action = { type: CLEAR_ITEM_FILTERS, keepIds: ['ou'] }

            expect(
                reducer({ pe: [{ id: '2019', name: '2019' }] }, action)
            ).toEqual(DEFAULT_STATE_ITEM_FILTERS)
        })
    })
})

describe('msGetNamedItemFilters', () => {
    const dimensions = [
        { id: 'pe', name: 'Period' },
        { id: 'ou', name: 'Organisation unit' },
    ]

    it('uses the predefined name before the dimensions load', () => {
        const state = {
            itemFilters: { ou: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone' }] },
            dimensions: [],
        }
        expect(msGetNamedItemFilters(state)).toEqual([
            {
                id: 'ou',
                name: 'Organisation unit',
                values: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone' }],
            },
        ])
    })

    it('returns an empty array when filters is DEFAULT_STATE_ITEM_FILTERS', () => {
        const state = {
            itemFilters: DEFAULT_STATE_ITEM_FILTERS,
            dimensions,
        }
        expect(msGetNamedItemFilters(state)).toEqual([])
    })

    it('maps filters to named filters structure', () => {
        const filters = {
            pe: [
                { id: '2019', name: '2019' },
                { id: 'LAST_MONTH', displayName: 'Last month' },
            ],
            ou: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone' }],
        }
        const state = {
            itemFilters: filters,
            dimensions,
        }
        expect(msGetNamedItemFilters(state)).toEqual([
            {
                id: 'pe',
                name: 'Period',
                values: [
                    { id: '2019', name: '2019' },
                    { id: 'LAST_MONTH', name: 'Last month' },
                ],
            },
            {
                id: 'ou',
                name: 'Organisation unit',
                values: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone' }],
            },
        ])
    })

    it('handles missing dimension gracefully', () => {
        const filters = {
            xx: [{ id: 'foo', name: 'Foo' }],
        }
        const state = {
            itemFilters: filters,
            dimensions,
        }
        expect(msGetNamedItemFilters(state)).toEqual([
            { id: 'xx', name: 'xx', values: [{ id: 'foo', name: 'Foo' }] },
        ])
    })
})

describe('sGetFiltersWithoutOrgUnit', () => {
    it('leaves out the org unit filter and keeps the others', () => {
        const state = {
            itemFilters: {
                ou: [{ id: 'ImspTQPwCqd', name: 'Sierra Leone' }],
                pe: [{ id: '2026', name: '2026' }],
            },
            dimensions: [
                { id: 'pe', name: 'Period' },
                { id: 'ou', name: 'Organisation unit' },
            ],
        }

        expect(sGetFiltersWithoutOrgUnit(state)).toEqual([
            {
                id: 'pe',
                name: 'Period',
                values: [{ id: '2026', name: '2026' }],
            },
        ])
    })
})

describe('sGetSelectedOrgUnit', () => {
    it('returns the selected org unit', () => {
        const nigeria = {
            id: 'nigeria',
            name: 'Nigeria',
            path: '/g/afr/nigeria',
        }

        expect(sGetSelectedOrgUnit({ itemFilters: { ou: [nigeria] } })).toEqual(
            nigeria
        )
    })

    it('returns undefined when no org unit is selected', () => {
        expect(
            sGetSelectedOrgUnit({ itemFilters: { pe: [{ id: '2026' }] } })
        ).toBeUndefined()
    })
})
