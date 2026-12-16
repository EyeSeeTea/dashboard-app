import i18n from '@dhis2/d2-i18n'
import { DropdownButton } from '@dhis2/ui'
import React, { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FILTER_ORG_UNIT, acAddItemFilter } from '../../actions/itemFilters.js'
import useDimensions from '../../modules/useDimensions.js'
import { sGetItemFiltersRoot } from '../../reducers/itemFilters.js'
import { useRootOrgUnits } from '../AppDataProvider/AppDataProvider.jsx'
import { CountrySelectorMenu } from './CountrySelectorMenu.jsx'
import { toOrgUnitItemFilter } from './orgUnitTree.js'

const sGetSelectedOrgUnit = (state) =>
    sGetItemFiltersRoot(state)[FILTER_ORG_UNIT]?.[0]

export const CountrySelector = () => {
    const [open, setOpen] = useState(false)
    const dispatch = useDispatch()
    const selectedOrgUnit = useSelector(sGetSelectedOrgUnit)
    // The filter bar looks up each filter's dimension name, so the dimensions must load first
    const dimensions = useDimensions(true)
    const rootOrgUnits = useRootOrgUnits()
    const rootIds = useMemo(
        () => rootOrgUnits.map(({ id }) => id),
        [rootOrgUnits]
    )

    const selectOrgUnit = (orgUnit) => {
        dispatch(acAddItemFilter(toOrgUnitItemFilter(orgUnit)))
        setOpen(false)
    }

    return (
        <DropdownButton
            dataTest="country-selector-button"
            secondary
            small
            disabled={dimensions.length === 0}
            open={open}
            onClick={() => setOpen((isOpen) => !isOpen)}
            component={
                <CountrySelectorMenu
                    rootIds={rootIds}
                    selectedPath={selectedOrgUnit?.path}
                    onSelect={selectOrgUnit}
                />
            }
        >
            {selectedOrgUnit?.name ?? i18n.t('Select a country or region')}
        </DropdownButton>
    )
}
