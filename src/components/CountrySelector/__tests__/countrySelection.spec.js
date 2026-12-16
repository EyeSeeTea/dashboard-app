import {
    apiGetSavedOrgUnit,
    getInitialOrgUnit,
    parseSavedOrgUnit,
} from '../countrySelection.js'

const NIGERIA = { id: 'nigeria', name: 'Nigeria', path: '/global/afr/nigeria' }
const SPAIN = { id: 'spain', name: 'Spain', path: '/global/eur/spain' }

const GLOBAL_ROOT = { id: 'global', displayName: 'Global', path: '/global' }
const AFR_ROOT = { id: 'afr', displayName: 'AFR', path: '/global/afr' }
const EUR_ROOT = { id: 'eur', displayName: 'EUR', path: '/global/eur' }

describe('parseSavedOrgUnit', () => {
    it('reads a saved org unit', () => {
        expect(parseSavedOrgUnit(JSON.stringify(NIGERIA))).toEqual(NIGERIA)
    })

    it('ignores text that is not JSON', () => {
        expect(parseSavedOrgUnit('Nigeria')).toBeUndefined()
    })

    it('ignores JSON without a path', () => {
        expect(
            parseSavedOrgUnit(
                JSON.stringify({ id: 'nigeria', name: 'Nigeria' })
            )
        ).toBeUndefined()
    })

    it('reads an org unit that the server returns already parsed', () => {
        expect(parseSavedOrgUnit(NIGERIA)).toEqual(NIGERIA)
    })

    it('ignores a value that is not an org unit', () => {
        expect(parseSavedOrgUnit(42)).toBeUndefined()
    })

    it('ignores an empty value', () => {
        expect(parseSavedOrgUnit(undefined)).toBeUndefined()
    })
})

describe('getInitialOrgUnit', () => {
    it('uses the saved org unit when the user can access it', () => {
        expect(getInitialOrgUnit(NIGERIA, [AFR_ROOT, EUR_ROOT])).toEqual(
            NIGERIA
        )
    })

    it('uses the only root when nothing is saved', () => {
        expect(getInitialOrgUnit(undefined, [GLOBAL_ROOT])).toEqual({
            id: 'global',
            name: 'Global',
            path: '/global',
        })
    })

    it('uses the only root when the saved org unit is outside it', () => {
        expect(getInitialOrgUnit(SPAIN, [AFR_ROOT])).toEqual({
            id: 'afr',
            name: 'AFR',
            path: '/global/afr',
        })
    })

    it('selects nothing for several roots and nothing saved', () => {
        expect(
            getInitialOrgUnit(undefined, [AFR_ROOT, EUR_ROOT])
        ).toBeUndefined()
    })

    it('selects nothing for several roots and a saved org unit outside them', () => {
        const otherRoots = [
            { id: 'sear', displayName: 'SEAR', path: '/global/sear' },
            { id: 'wpr', displayName: 'WPR', path: '/global/wpr' },
        ]

        expect(getInitialOrgUnit(NIGERIA, otherRoots)).toBeUndefined()
    })

    it('selects nothing for a user without org units', () => {
        expect(getInitialOrgUnit(undefined, [])).toBeUndefined()
    })
})

describe('apiGetSavedOrgUnit', () => {
    const engineReturning = (query) => ({ query })

    it('returns the saved org unit', async () => {
        const dataEngine = engineReturning(async () => ({ saved: NIGERIA }))

        await expect(apiGetSavedOrgUnit(dataEngine)).resolves.toEqual(NIGERIA)
    })

    it('returns nothing when no value is saved yet', async () => {
        const notFound = Object.assign(new Error('Not found'), {
            details: { httpStatusCode: 404 },
        })
        const dataEngine = engineReturning(async () => {
            throw notFound
        })

        await expect(apiGetSavedOrgUnit(dataEngine)).resolves.toBeUndefined()
    })

    it('fails for other errors, so the user sees them', async () => {
        const serverError = Object.assign(new Error('Server error'), {
            details: { httpStatusCode: 500 },
        })
        const dataEngine = engineReturning(async () => {
            throw serverError
        })

        await expect(apiGetSavedOrgUnit(dataEngine)).rejects.toThrow(
            'Server error'
        )
    })
})
