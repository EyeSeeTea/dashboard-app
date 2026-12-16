import { apiFetchDimensions } from '@dhis2/analytics'
import { useAlert, useDataEngine } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { acSetDimensions } from '../actions/dimensions.js'
import { useUserSettings } from '../components/AppDataProvider/AppDataProvider.jsx'
import getFilteredDimensions from './getFilteredDimensions.js'

const useDimensions = (doFetch) => {
    const dataEngine = useDataEngine()
    const userSettings = useUserSettings()
    const dimensions = useSelector((state) => state.dimensions)
    const dispatch = useDispatch()
    const { show: showFetchError } = useAlert(
        ({ message }) =>
            i18n.t('Could not load the dashboard filters. {{message}}', {
                message,
            }),
        { critical: true }
    )

    useEffect(() => {
        const fetchDimensions = async () => {
            try {
                const unfilteredDimensions = await apiFetchDimensions(
                    dataEngine,
                    userSettings.displayProperty
                )

                dispatch(
                    acSetDimensions(getFilteredDimensions(unfilteredDimensions))
                )
            } catch (error) {
                showFetchError({ message: error.message })
            }
        }

        if (!dimensions.length && doFetch && userSettings.displayProperty) {
            fetchDimensions()
        }
    }, [
        dimensions,
        doFetch,
        userSettings.displayProperty,
        dispatch,
        dataEngine,
        showFetchError,
    ])

    return dimensions
}

export default useDimensions
