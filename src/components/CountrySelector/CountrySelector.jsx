import { useAlert, useDataEngine } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { DropdownButton } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FILTER_ORG_UNIT, acAddItemFilter } from '../../actions/itemFilters.js'
import { sGetItemFiltersRoot } from '../../reducers/itemFilters.js'
import { useRootOrgUnits } from '../AppDataProvider/AppDataProvider.jsx'
import { apiSaveOrgUnit } from './countrySelection.js'
import { CountrySelectorMenu } from './CountrySelectorMenu.jsx'
import { nodeToOrgUnit, toOrgUnitItemFilter } from './orgUnitTree.js'

const sGetSelectedOrgUnit = (state) =>
    sGetItemFiltersRoot(state)[FILTER_ORG_UNIT]?.[0]

export const CountrySelector = () => {
    const [open, setOpen] = useState(false)
    const dispatch = useDispatch()
    const dataEngine = useDataEngine()
    const selectedOrgUnit = useSelector(sGetSelectedOrgUnit)
    const rootOrgUnits = useRootOrgUnits()
    const rootIds = useMemo(
        () => rootOrgUnits.map(({ id }) => id),
        [rootOrgUnits]
    )
    const { show: showError } = useAlert(({ message }) => message, {
        critical: true,
    })

    const selectNode = (node) => {
        const orgUnit = nodeToOrgUnit(node)
        dispatch(acAddItemFilter(toOrgUnitItemFilter(orgUnit)))
        setOpen(false)
        apiSaveOrgUnit(dataEngine, orgUnit).catch((error) =>
            showError({
                message: i18n.t(
                    'Could not save your country or region for the next visit. {{error}}',
                    { error: error.message }
                ),
            })
        )
    }

    return (
        <DropdownButton
            dataTest="country-selector-button"
            secondary
            small
            open={open}
            onClick={() => setOpen((isOpen) => !isOpen)}
            component={
                <CountrySelectorMenu
                    rootIds={rootIds}
                    selectedPath={selectedOrgUnit?.path}
                    onSelect={selectNode}
                />
            }
        >
            {selectedOrgUnit?.name ?? i18n.t('Select a country or region')}
        </DropdownButton>
    )
}
