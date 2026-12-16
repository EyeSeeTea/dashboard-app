import {
    getFilterMenuAllowedFilters,
    getFilterMenuDimensions,
} from '../filterUi.js'

const ORG_UNIT = { id: 'ou', name: 'Organisation unit' }
const PERIOD = { id: 'pe', name: 'Period' }
const AGE = { id: 'age', name: 'Age group' }
const DIMENSIONS = [AGE, ORG_UNIT, PERIOD]

describe('getFilterMenuAllowedFilters', () => {
    it('removes the org unit filter', () => {
        expect(getFilterMenuAllowedFilters(['pe', 'ou', 'age'])).toEqual([
            'pe',
            'age',
        ])
    })

    it('returns an empty list when no filters are given', () => {
        expect(getFilterMenuAllowedFilters(undefined)).toEqual([])
    })
})

describe('getFilterMenuDimensions', () => {
    it('shows all dimensions except the org unit when filters are not restricted', () => {
        expect(getFilterMenuDimensions(DIMENSIONS, false, [])).toEqual([
            AGE,
            PERIOD,
        ])
    })

    it('shows only the allowed dimensions when filters are restricted', () => {
        expect(getFilterMenuDimensions(DIMENSIONS, true, ['pe'])).toEqual([
            PERIOD,
        ])
    })

    it('hides the org unit even when a restricted dashboard allows it', () => {
        expect(getFilterMenuDimensions(DIMENSIONS, true, ['ou', 'pe'])).toEqual(
            [PERIOD]
        )
    })
})
