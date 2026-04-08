export interface BTreeNode {
  id: number
  keys: { value: number | string; rowid: number }[]
  children: BTreeNode[]
  isLeaf: boolean
  highlighted: boolean
  visited: boolean
}

export interface IndexStructure {
  indexName: string
  tableName: string
  columns: string[]
  root: BTreeNode
  order: number
}

export interface TableRow {
  rowid: number
  values: Record<string, unknown>
  highlighted: boolean
  visited: boolean
}

export interface ScanStep {
  stepNumber: number
  description: string
  highlightedNodeIds: number[]
  highlightedRowIds: number[]
  type: 'traverse' | 'read' | 'compare' | 'output'
}

export interface ScanPath {
  type: 'sequential' | 'index'
  steps: ScanStep[]
  totalRowsExamined: number
  totalNodesVisited: number
}
