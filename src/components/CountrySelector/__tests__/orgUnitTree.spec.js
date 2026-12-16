import {
    buildOrgUnitTree,
    filterOrgUnitTree,
    findMatchingPaths,
    getAncestorPaths,
    getExpandedPaths,
    isWithinRoots,
    nodeToOrgUnit,
    toOrgUnitItemFilter,
} from '../orgUnitTree.js'

const GLOBAL = { id: 'global', displayName: 'Global', path: '/global' }
const AFR = { id: 'afr', displayName: 'AFR', path: '/global/afr' }
const EUR = { id: 'eur', displayName: 'EUR', path: '/global/eur' }
const NIGERIA = {
    id: 'nigeria',
    displayName: 'Nigeria',
    path: '/global/afr/nigeria',
}
const NIGER = { id: 'niger', displayName: 'Niger', path: '/global/afr/niger' }
const BENIN = { id: 'benin', displayName: 'Benin', path: '/global/afr/benin' }
const SPAIN = { id: 'spain', displayName: 'Spain', path: '/global/eur/spain' }

// Unsorted on purpose: the tree must not depend on the API order
const ORG_UNITS = [SPAIN, NIGERIA, EUR, GLOBAL, BENIN, AFR, NIGER]

const leaf = (orgUnit) => ({ ...orgUnit, children: [] })

const FULL_TREE = [
    {
        ...GLOBAL,
        children: [
            { ...AFR, children: [leaf(BENIN), leaf(NIGER), leaf(NIGERIA)] },
            { ...EUR, children: [leaf(SPAIN)] },
        ],
    },
]

describe('getAncestorPaths', () => {
    it('returns no ancestors for a root', () => {
        expect(getAncestorPaths(GLOBAL.path)).toEqual([])
    })

    it('returns the root for a region', () => {
        expect(getAncestorPaths(AFR.path)).toEqual([GLOBAL.path])
    })

    it('returns every level above a country', () => {
        expect(getAncestorPaths(NIGERIA.path)).toEqual([GLOBAL.path, AFR.path])
    })
})

describe('getExpandedPaths', () => {
    it('returns no paths for no matches', () => {
        expect(getExpandedPaths([])).toEqual([])
    })

    it('returns each ancestor once for matches that share ancestors', () => {
        expect(
            getExpandedPaths([NIGERIA.path, NIGER.path, SPAIN.path])
        ).toEqual([GLOBAL.path, AFR.path, EUR.path])
    })
})

describe('buildOrgUnitTree', () => {
    it('builds every level and sorts each level by name', () => {
        expect(buildOrgUnitTree(ORG_UNITS, ['global'])).toEqual(FULL_TREE)
    })

    it('starts at a region for a user with access to one region', () => {
        expect(buildOrgUnitTree(ORG_UNITS, ['afr'])).toEqual([
            FULL_TREE[0].children[0],
        ])
    })

    it('shows each root for a user with access to two regions', () => {
        expect(buildOrgUnitTree(ORG_UNITS, ['eur', 'afr'])).toEqual(
            FULL_TREE[0].children
        )
    })

    it('returns no nodes when no root is in the list', () => {
        expect(buildOrgUnitTree(ORG_UNITS, ['unknown'])).toEqual([])
    })
})

describe('filterOrgUnitTree', () => {
    it('keeps the ancestors of a matching country', () => {
        expect(filterOrgUnitTree(FULL_TREE, 'spa')).toEqual([
            {
                ...GLOBAL,
                children: [{ ...EUR, children: [leaf(SPAIN)] }],
            },
        ])
    })

    it('keeps every matching country in a region', () => {
        expect(filterOrgUnitTree(FULL_TREE, 'nig')).toEqual([
            {
                ...GLOBAL,
                children: [{ ...AFR, children: [leaf(NIGER), leaf(NIGERIA)] }],
            },
        ])
    })

    it('keeps all the countries of a matching region', () => {
        expect(filterOrgUnitTree(FULL_TREE, 'afr')).toEqual([
            { ...GLOBAL, children: [FULL_TREE[0].children[0]] },
        ])
    })

    it('ignores the letter case', () => {
        expect(filterOrgUnitTree(FULL_TREE, 'SPAIN')).toEqual(
            filterOrgUnitTree(FULL_TREE, 'spain')
        )
    })

    it('returns no nodes when nothing matches', () => {
        expect(filterOrgUnitTree(FULL_TREE, 'xyz')).toEqual([])
    })
})

describe('findMatchingPaths', () => {
    it('finds matches at every level', () => {
        expect(findMatchingPaths(FULL_TREE, 'e')).toEqual([
            BENIN.path,
            NIGER.path,
            NIGERIA.path,
            EUR.path,
        ])
    })

    it('returns no paths when nothing matches', () => {
        expect(findMatchingPaths(FULL_TREE, 'xyz')).toEqual([])
    })
})

describe('isWithinRoots', () => {
    it('is true for the root itself', () => {
        expect(isWithinRoots(AFR.path, ['afr'])).toBe(true)
    })

    it('is true for a country below the root', () => {
        expect(isWithinRoots(NIGERIA.path, ['afr'])).toBe(true)
    })

    it('is false for a country in another region', () => {
        expect(isWithinRoots(SPAIN.path, ['afr'])).toBe(false)
    })

    it('is false for a unit above the root', () => {
        expect(isWithinRoots(GLOBAL.path, ['afr'])).toBe(false)
    })
})

describe('nodeToOrgUnit', () => {
    it('keeps id, name and path, and drops the children', () => {
        expect(nodeToOrgUnit(leaf(NIGERIA))).toEqual({
            id: 'nigeria',
            name: 'Nigeria',
            path: NIGERIA.path,
        })
    })
})

describe('toOrgUnitItemFilter', () => {
    it('makes an org unit filter with one value', () => {
        const orgUnit = { id: 'nigeria', name: 'Nigeria', path: NIGERIA.path }

        expect(toOrgUnitItemFilter(orgUnit)).toEqual({
            id: 'ou',
            value: [orgUnit],
        })
    })
})
