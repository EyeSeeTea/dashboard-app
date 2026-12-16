import { useDataQuery } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { CircularLoader, Input, Node } from '@dhis2/ui'
import cx from 'classnames'
import PropTypes from 'prop-types'
import React, { useMemo, useState } from 'react'
import {
    buildOrgUnitTree,
    filterOrgUnitTree,
    findMatchingPaths,
    getAncestorPaths,
    getExpandedPaths,
} from './orgUnitTree.js'
import styles from './styles/CountrySelector.module.css'

// Global (1), WHO region (2), country (3). Users pick one of these, not a sub-national unit.
const COUNTRY_LEVEL = 3

const orgUnitsQuery = {
    orgUnits: {
        resource: 'organisationUnits',
        params: {
            filter: `level:le:${COUNTRY_LEVEL}`,
            fields: 'id,displayName,path',
            paging: false,
        },
    },
}

const getInitialExpandedPaths = (tree, text, selectedPath) => {
    if (text) {
        return getExpandedPaths(findMatchingPaths(tree, text))
    }
    return selectedPath ? getAncestorPaths(selectedPath) : []
}

const OrgUnitNode = ({
    node,
    selectedPath,
    expandedPaths,
    onToggle,
    onSelect,
}) => (
    <Node
        open={expandedPaths.includes(node.path)}
        onOpen={() => onToggle(node.path)}
        onClose={() => onToggle(node.path)}
        component={
            <button
                type="button"
                className={cx(styles.nodeLabel, {
                    [styles.selected]: node.path === selectedPath,
                })}
                onClick={() => onSelect(node)}
            >
                {node.displayName}
            </button>
        }
    >
        {node.children.map((child) => (
            <OrgUnitNode
                key={child.id}
                node={child}
                selectedPath={selectedPath}
                expandedPaths={expandedPaths}
                onToggle={onToggle}
                onSelect={onSelect}
            />
        ))}
    </Node>
)

OrgUnitNode.propTypes = {
    expandedPaths: PropTypes.arrayOf(PropTypes.string).isRequired,
    node: PropTypes.shape({
        children: PropTypes.array.isRequired,
        displayName: PropTypes.string.isRequired,
        id: PropTypes.string.isRequired,
        path: PropTypes.string.isRequired,
    }).isRequired,
    onSelect: PropTypes.func.isRequired,
    onToggle: PropTypes.func.isRequired,
    selectedPath: PropTypes.string,
}

export const CountrySelectorMenu = ({ rootIds, selectedPath, onSelect }) => {
    const { data, loading, error } = useDataQuery(orgUnitsQuery)
    const [searchText, setSearchText] = useState('')
    const [expandedPaths, setExpandedPaths] = useState(() =>
        getInitialExpandedPaths([], '', selectedPath)
    )

    const tree = useMemo(
        () => buildOrgUnitTree(data?.orgUnits.organisationUnits ?? [], rootIds),
        [data, rootIds]
    )
    const trimmedText = searchText.trim()
    const visibleTree = trimmedText
        ? filterOrgUnitTree(tree, trimmedText)
        : tree

    const changeSearchText = ({ value }) => {
        setSearchText(value)
        setExpandedPaths(
            getInitialExpandedPaths(tree, value.trim(), selectedPath)
        )
    }

    const togglePath = (path) =>
        setExpandedPaths((paths) =>
            paths.includes(path)
                ? paths.filter((expandedPath) => expandedPath !== path)
                : [...paths, path]
        )

    const renderContent = () => {
        if (error) {
            return (
                <p className={styles.message}>
                    {i18n.t('Could not load organisation units. {{error}}', {
                        error: error.message,
                    })}
                </p>
            )
        }
        if (loading) {
            return (
                <div className={styles.message}>
                    <CircularLoader small />
                </div>
            )
        }
        if (tree.length === 0) {
            return (
                <p className={styles.message}>
                    {i18n.t('You do not have access to a country or region')}
                </p>
            )
        }
        if (visibleTree.length === 0) {
            return (
                <p className={styles.message}>
                    {i18n.t('No organisation units found for "{{- text}}"', {
                        text: trimmedText,
                    })}
                </p>
            )
        }
        return visibleTree.map((node) => (
            <OrgUnitNode
                key={node.id}
                node={node}
                selectedPath={selectedPath}
                expandedPaths={expandedPaths}
                onToggle={togglePath}
                onSelect={onSelect}
            />
        ))
    }

    return (
        <div className={styles.container}>
            <div className={styles.searchWrap}>
                <Input
                    dense
                    type="search"
                    placeholder={i18n.t('Search for a country or region')}
                    value={searchText}
                    onChange={changeSearchText}
                    initialFocus
                />
            </div>
            <div className={styles.scrollbox}>{renderContent()}</div>
        </div>
    )
}

CountrySelectorMenu.propTypes = {
    rootIds: PropTypes.arrayOf(PropTypes.string).isRequired,
    onSelect: PropTypes.func.isRequired,
    selectedPath: PropTypes.string,
}
