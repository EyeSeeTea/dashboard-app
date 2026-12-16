import groupBy from 'lodash/groupBy.js'
import { FILTER_ORG_UNIT } from '../../actions/itemFilters.js'

const PATH_SEPARATOR = '/'

const toIds = (path) => path.split(PATH_SEPARATOR).filter(Boolean)

const toPath = (ids) => `${PATH_SEPARATOR}${ids.join(PATH_SEPARATOR)}`

const getParentPath = (path) => toPath(toIds(path).slice(0, -1))

const byDisplayName = (a, b) => a.displayName.localeCompare(b.displayName)

export const getAncestorPaths = (path) => {
    const ids = toIds(path)
    return ids.slice(0, -1).map((_, index) => toPath(ids.slice(0, index + 1)))
}

export const getExpandedPaths = (paths) => [
    ...new Set(paths.flatMap(getAncestorPaths)),
]

// Only the subtrees of the user's root org units are built, so units outside them never show.
export const buildOrgUnitTree = (orgUnits, rootIds) => {
    const childrenByParentPath = groupBy(orgUnits, ({ path }) =>
        getParentPath(path)
    )
    const toNode = ({ id, displayName, path }) => ({
        id,
        displayName,
        path,
        children: (childrenByParentPath[path] ?? [])
            .map(toNode)
            .sort(byDisplayName),
    })

    return orgUnits
        .filter(({ id }) => rootIds.includes(id))
        .map(toNode)
        .sort(byDisplayName)
}

const matchesText = (node, text) =>
    node.displayName.toLowerCase().includes(text.toLowerCase())

// A matching node keeps all its children; a node that does not match keeps only the branches with a match.
export const filterOrgUnitTree = (nodes, text) =>
    nodes.flatMap((node) => {
        if (matchesText(node, text)) {
            return [node]
        }
        const children = filterOrgUnitTree(node.children, text)
        return children.length ? [{ ...node, children }] : []
    })

export const findMatchingPaths = (nodes, text) =>
    nodes.flatMap((node) => [
        ...(matchesText(node, text) ? [node.path] : []),
        ...findMatchingPaths(node.children, text),
    ])

export const isWithinRoots = (path, rootIds) =>
    toIds(path).some((id) => rootIds.includes(id))

// Same shape as the org unit values of the existing filter dialog
export const nodeToOrgUnit = ({ id, displayName, path }) => ({
    id,
    name: displayName,
    path,
})

export const toOrgUnitItemFilter = (orgUnit) => ({
    id: FILTER_ORG_UNIT,
    value: [orgUnit],
})
