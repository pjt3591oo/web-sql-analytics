import type { BTreeNode, IndexStructure, ScanPath, ScanStep, TableRow } from '../types/btree'

let nextNodeId = 0

function createLeaf(keys: { value: number | string; rowid: number }[]): BTreeNode {
  return {
    id: nextNodeId++,
    keys,
    children: [],
    isLeaf: true,
    highlighted: false,
    visited: false,
  }
}

function createInternal(
  keys: { value: number | string; rowid: number }[],
  children: BTreeNode[],
): BTreeNode {
  return {
    id: nextNodeId++,
    keys,
    children,
    isLeaf: false,
    highlighted: false,
    visited: false,
  }
}

export function buildBTree(
  data: { value: number | string; rowid: number }[],
  order: number = 4,
): BTreeNode {
  nextNodeId = 0

  if (data.length === 0) {
    return createLeaf([])
  }

  // Sort data by value
  const sorted = [...data].sort((a, b) => {
    if (typeof a.value === 'number' && typeof b.value === 'number')
      return a.value - b.value
    return String(a.value).localeCompare(String(b.value))
  })

  // Build bottom-up: create leaves, then merge up
  const maxKeysPerNode = order - 1
  const leaves: BTreeNode[] = []

  for (let i = 0; i < sorted.length; i += maxKeysPerNode) {
    const chunk = sorted.slice(i, i + maxKeysPerNode)
    leaves.push(createLeaf(chunk))
  }

  if (leaves.length === 1) return leaves[0]

  let currentLevel = leaves

  while (currentLevel.length > 1) {
    const nextLevel: BTreeNode[] = []
    for (let i = 0; i < currentLevel.length; i += order) {
      const childGroup = currentLevel.slice(i, i + order)
      if (childGroup.length === 1) {
        nextLevel.push(childGroup[0])
      } else {
        // Take first key from each child (except first) as separator keys
        const separatorKeys = childGroup.slice(1).map((child) => child.keys[0])
        nextLevel.push(createInternal(separatorKeys, childGroup))
      }
    }
    currentLevel = nextLevel
  }

  return currentLevel[0]
}

export function buildIndexStructure(
  indexName: string,
  tableName: string,
  columns: string[],
  data: { value: number | string; rowid: number }[],
  order: number = 4,
): IndexStructure {
  return {
    indexName,
    tableName,
    columns,
    root: buildBTree(data, order),
    order,
  }
}

export function simulateIndexScan(
  root: BTreeNode,
  targetValue: number | string,
): ScanPath {
  const steps: ScanStep[] = []
  let stepNum = 0
  let nodesVisited = 0
  const visitedNodeIds: number[] = []
  const foundRowIds: number[] = []

  function traverse(node: BTreeNode): boolean {
    nodesVisited++
    visitedNodeIds.push(node.id)

    if (node.isLeaf) {
      steps.push({
        stepNumber: stepNum++,
        description: `Leaf node: searching keys [${node.keys.map((k) => k.value).join(', ')}]`,
        highlightedNodeIds: [...visitedNodeIds],
        highlightedRowIds: [],
        type: 'compare',
      })

      for (const key of node.keys) {
        if (key.value === targetValue) {
          foundRowIds.push(key.rowid)
          steps.push({
            stepNumber: stepNum++,
            description: `Found key ${targetValue} -> rowid ${key.rowid}`,
            highlightedNodeIds: [...visitedNodeIds],
            highlightedRowIds: [key.rowid],
            type: 'read',
          })
        }
      }
      return foundRowIds.length > 0
    }

    // Internal node: find correct child
    steps.push({
      stepNumber: stepNum++,
      description: `Internal node: comparing with separators [${node.keys.map((k) => k.value).join(', ')}]`,
      highlightedNodeIds: [...visitedNodeIds],
      highlightedRowIds: [],
      type: 'traverse',
    })

    let childIndex = 0
    for (let i = 0; i < node.keys.length; i++) {
      const cmp =
        typeof targetValue === 'number' && typeof node.keys[i].value === 'number'
          ? targetValue < (node.keys[i].value as number)
          : String(targetValue) < String(node.keys[i].value)
      if (cmp) break
      childIndex = i + 1
    }

    if (childIndex < node.children.length) {
      return traverse(node.children[childIndex])
    }
    return false
  }

  traverse(root)

  if (foundRowIds.length > 0) {
    steps.push({
      stepNumber: stepNum++,
      description: `Fetch row data from table (rowid=${foundRowIds.join(', ')})`,
      highlightedNodeIds: visitedNodeIds,
      highlightedRowIds: foundRowIds,
      type: 'output',
    })
  }

  return {
    type: 'index',
    steps,
    totalRowsExamined: foundRowIds.length,
    totalNodesVisited: nodesVisited,
  }
}

export function simulateSequentialScan(
  rows: TableRow[],
  predicate: (row: TableRow) => boolean,
): ScanPath {
  const steps: ScanStep[] = []
  let stepNum = 0
  const matchedRowIds: number[] = []

  for (const row of rows) {
    const matches = predicate(row)
    if (matches) matchedRowIds.push(row.rowid)

    steps.push({
      stepNumber: stepNum++,
      description: `Scanning rowid ${row.rowid}${matches ? ' -> MATCH' : ''}`,
      highlightedNodeIds: [],
      highlightedRowIds: [row.rowid],
      type: matches ? 'read' : 'compare',
    })
  }

  if (matchedRowIds.length > 0) {
    steps.push({
      stepNumber: stepNum++,
      description: `Sequential scan complete: ${matchedRowIds.length} rows matched out of ${rows.length} examined`,
      highlightedNodeIds: [],
      highlightedRowIds: matchedRowIds,
      type: 'output',
    })
  }

  return {
    type: 'sequential',
    steps,
    totalRowsExamined: rows.length,
    totalNodesVisited: 0,
  }
}
