import {
    DIMENSION_ID_ORGUNIT,
    getPredefinedDimensionProp,
} from '@dhis2/analytics'
import pick from 'lodash/pick.js'
import { createSelector } from 'reselect'
import { sGetDimensions } from './dimensions.js'

export const CLEAR_ITEM_FILTERS = 'CLEAR_ITEM_FILTERS'
export const ADD_ITEM_FILTER = 'ADD_ITEM_FILTER'
export const REMOVE_ITEM_FILTER = 'REMOVE_ITEM_FILTER'

export const DEFAULT_STATE_ITEM_FILTERS = {}

export default (state = DEFAULT_STATE_ITEM_FILTERS, action) => {
    switch (action.type) {
        case ADD_ITEM_FILTER: {
            return {
                ...state,
                [action.filter.id]: action.filter.value,
            }
        }
        case REMOVE_ITEM_FILTER: {
            const newState = { ...state }

            delete newState[action.id]

            return newState
        }
        case CLEAR_ITEM_FILTERS: {
            return action.keepIds?.length
                ? pick(state, action.keepIds)
                : DEFAULT_STATE_ITEM_FILTERS
        }
        default:
            return state
    }
}

// selectors

export const sGetItemFiltersRoot = (state) => state.itemFilters

// The country selector sets one org unit at a time
export const sGetSelectedOrgUnit = (state) =>
    sGetItemFiltersRoot(state)[DIMENSION_ID_ORGUNIT]?.[0]

// simplify the filters structure to:
// [{ id: 'pe', name: 'Period', values: [{ id: 2019: name: '2019' }, {id: 'LAST_MONTH', name: 'Last month' }]}, ...]
export const msGetNamedItemFilters = createSelector(
    [sGetItemFiltersRoot, sGetDimensions],
    (filters, dimensions) =>
        Object.keys(filters).reduce((arr, id) => {
            arr.push({
                id: id,
                // The dimensions can load after a filter is set, for example a restored country selection
                name:
                    dimensions.find((dimension) => dimension.id === id)?.name ??
                    getPredefinedDimensionProp(id, 'name') ??
                    id,
                values: filters[id].map((value) => ({
                    id: value.id,
                    name: value.displayName || value.name,
                })),
            })

            return arr
        }, [])
)

// The country selector controls the org unit filter, so the Filter menu, the filter bar and the print filter list leave it out
export const isFilterUiDimension = (id) => id !== DIMENSION_ID_ORGUNIT

export const sGetFiltersWithoutOrgUnit = createSelector(
    [msGetNamedItemFilters],
    (filters) => filters.filter(({ id }) => isFilterUiDimension(id))
)
