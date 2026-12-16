import { isFilterUiDimension } from '../../reducers/itemFilters.js'

export const getFilterMenuAllowedFilters = (allowedFilters = []) =>
    allowedFilters.filter(isFilterUiDimension)

export const getFilterMenuDimensions = (
    dimensions,
    restrictFilters,
    allowedFilters
) =>
    dimensions.filter(
        ({ id }) =>
            isFilterUiDimension(id) &&
            (!restrictFilters || allowedFilters.includes(id))
    )
