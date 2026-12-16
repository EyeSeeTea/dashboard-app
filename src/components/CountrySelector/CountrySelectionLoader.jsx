import { useAlert, useDataEngine } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { CenteredContent, CircularLoader, Layer } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { acAddItemFilter } from '../../actions/itemFilters.js'
import useDimensions from '../../modules/useDimensions.js'
import { useRootOrgUnits } from '../AppDataProvider/AppDataProvider.jsx'
import { apiGetSavedOrgUnit, getInitialOrgUnit } from './countrySelection.js'
import { toOrgUnitItemFilter } from './orgUnitTree.js'

// Sets the country selection before the first dashboard renders, so the items load only once
export const CountrySelectionLoader = ({ children }) => {
    const dataEngine = useDataEngine()
    const dispatch = useDispatch()
    const rootOrgUnits = useRootOrgUnits()
    const [loaded, setLoaded] = useState(false)
    const { show: showError } = useAlert(({ message }) => message, {
        critical: true,
    })
    // Loads the names that the filter bar shows for each filter
    useDimensions(true)

    useEffect(() => {
        if (loaded) {
            return
        }
        // Ignores a stale result after a re-run, for example the double effect run in StrictMode
        let cancelled = false
        apiGetSavedOrgUnit(dataEngine)
            .catch((error) => {
                showError({
                    message: i18n.t(
                        'Could not load your saved country or region. {{error}}',
                        { error: error.message }
                    ),
                })
                return undefined
            })
            .then((savedOrgUnit) => {
                if (cancelled) {
                    return
                }
                const orgUnit = getInitialOrgUnit(savedOrgUnit, rootOrgUnits)
                if (orgUnit) {
                    dispatch(acAddItemFilter(toOrgUnitItemFilter(orgUnit)))
                }
                setLoaded(true)
            })
        return () => {
            cancelled = true
        }
    }, [loaded, dataEngine, dispatch, rootOrgUnits, showError])

    if (!loaded) {
        return (
            <Layer translucent>
                <CenteredContent>
                    <CircularLoader />
                </CenteredContent>
            </Layer>
        )
    }

    return children
}

CountrySelectionLoader.propTypes = {
    children: PropTypes.node.isRequired,
}
