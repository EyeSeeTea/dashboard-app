import {
    NAMESPACE,
    apiPostUserDataStoreValue,
} from '../../api/userDataStore.js'
import { isWithinRoots } from './orgUnitTree.js'

const COUNTRY_SELECTION_KEY = 'countrySelection'
const NOT_FOUND = 404

const isOrgUnit = (value) =>
    ['id', 'name', 'path'].every((key) => typeof value?.[key] === 'string')

const parseJson = (text) => {
    try {
        return JSON.parse(text)
    } catch {
        return undefined
    }
}

// The value is saved as a JSON string, but the server can return it already parsed
export const parseSavedOrgUnit = (value) => {
    const orgUnit = typeof value === 'string' ? parseJson(value) : value
    return isOrgUnit(orgUnit) ? orgUnit : undefined
}

export const getInitialOrgUnit = (savedOrgUnit, rootOrgUnits) => {
    const rootIds = rootOrgUnits.map(({ id }) => id)

    if (savedOrgUnit && isWithinRoots(savedOrgUnit.path, rootIds)) {
        return savedOrgUnit
    }
    if (rootOrgUnits.length === 1) {
        const [{ id, displayName, path }] = rootOrgUnits
        return { id, name: displayName, path }
    }
    return undefined
}

export const apiGetSavedOrgUnit = async (dataEngine) => {
    try {
        const { saved } = await dataEngine.query({
            saved: {
                resource: `userDataStore/${NAMESPACE}/${COUNTRY_SELECTION_KEY}`,
            },
        })
        return parseSavedOrgUnit(saved)
    } catch (error) {
        if (error.details?.httpStatusCode === NOT_FOUND) {
            return undefined
        }
        throw error
    }
}

// The helper turns the value into text, so the org unit is sent as a JSON string
export const apiSaveOrgUnit = (dataEngine, orgUnit) =>
    apiPostUserDataStoreValue(
        COUNTRY_SELECTION_KEY,
        JSON.stringify(orgUnit),
        dataEngine
    )
