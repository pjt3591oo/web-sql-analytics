import { PlanNode, PlanOperator, ScanType } from '../types/plan'
import type { ExplainRow } from '../types/sql'

function parseDetail(detail: string): {
  operator: PlanOperator
  scanType: ScanType | null
  tableName: string | null
  indexName: string | null
} {
  // SEARCH table USING COVERING INDEX idx (col=?)
  let m = detail.match(
    /^SEARCH\s+(\w+)\s+USING\s+COVERING\s+INDEX\s+(\w+)/,
  )
  if (m) {
    return {
      operator: PlanOperator.CoveringIndexScan,
      scanType: ScanType.COVERING,
      tableName: m[1],
      indexName: m[2],
    }
  }

  // SEARCH table USING INDEX idx (col=?)
  m = detail.match(/^SEARCH\s+(\w+)\s+USING\s+INDEX\s+(\w+)/)
  if (m) {
    return {
      operator: PlanOperator.IndexScan,
      scanType: ScanType.SEARCH,
      tableName: m[1],
      indexName: m[2],
    }
  }

  // SEARCH table USING INTEGER PRIMARY KEY (rowid=?)
  m = detail.match(/^SEARCH\s+(\w+)\s+USING\s+INTEGER\s+PRIMARY\s+KEY/)
  if (m) {
    return {
      operator: PlanOperator.IndexScan,
      scanType: ScanType.SEARCH,
      tableName: m[1],
      indexName: 'PRIMARY KEY',
    }
  }

  // SCAN table USING INDEX idx
  m = detail.match(/^SCAN\s+(\w+)\s+USING\s+INDEX\s+(\w+)/)
  if (m) {
    return {
      operator: PlanOperator.IndexScan,
      scanType: ScanType.SCAN,
      tableName: m[1],
      indexName: m[2],
    }
  }

  // SCAN table
  m = detail.match(/^SCAN\s+(\w+)/)
  if (m) {
    return {
      operator: PlanOperator.SeqScan,
      scanType: ScanType.SCAN,
      tableName: m[1],
      indexName: null,
    }
  }

  // USE TEMP B-TREE FOR ORDER BY / GROUP BY / DISTINCT
  m = detail.match(/^USE\s+TEMP\s+B-TREE\s+FOR\s+(.+)/)
  if (m) {
    const purpose = m[1].toUpperCase()
    if (purpose.includes('GROUP BY'))
      return {
        operator: PlanOperator.TempBTreeGroupBy,
        scanType: null,
        tableName: null,
        indexName: null,
      }
    if (purpose.includes('DISTINCT'))
      return {
        operator: PlanOperator.TempBTreeDistinct,
        scanType: null,
        tableName: null,
        indexName: null,
      }
    return {
      operator: PlanOperator.TempBTreeSort,
      scanType: null,
      tableName: null,
      indexName: null,
    }
  }

  // COMPOUND QUERY
  if (detail.match(/^COMPOUND/)) {
    return {
      operator: PlanOperator.Compound,
      scanType: null,
      tableName: null,
      indexName: null,
    }
  }

  // SCALAR SUBQUERY / CORRELATED SCALAR SUBQUERY
  if (detail.match(/^CORRELATED\s+SCALAR\s+SUBQUERY/)) {
    return {
      operator: PlanOperator.CorrelatedSubquery,
      scanType: null,
      tableName: null,
      indexName: null,
    }
  }
  if (detail.match(/^SCALAR\s+SUBQUERY/)) {
    return {
      operator: PlanOperator.ScalarSubquery,
      scanType: null,
      tableName: null,
      indexName: null,
    }
  }

  // MATERIALIZE
  if (detail.match(/^MATERIALIZE/)) {
    return {
      operator: PlanOperator.Materialize,
      scanType: null,
      tableName: null,
      indexName: null,
    }
  }

  // Fallback
  return {
    operator: PlanOperator.SeqScan,
    scanType: null,
    tableName: null,
    indexName: null,
  }
}

export function parseExplainPlan(rows: ExplainRow[]): PlanNode | null {
  if (rows.length === 0) return null

  const nodeMap = new Map<number, PlanNode>()

  for (const row of rows) {
    const parsed = parseDetail(row.detail)
    const node: PlanNode = {
      id: row.id,
      parentId: row.parent === 0 && row.id === 0 ? null : row.parent,
      operator: parsed.operator,
      scanType: parsed.scanType,
      tableName: parsed.tableName,
      indexName: parsed.indexName,
      detail: row.detail,
      children: [],
    }
    nodeMap.set(row.id, node)
  }

  let root: PlanNode | null = null

  for (const node of nodeMap.values()) {
    if (node.parentId === null || !nodeMap.has(node.parentId)) {
      if (!root) {
        root = node
      } else {
        // Multiple roots — wrap in a join node
        const joinRoot: PlanNode = {
          id: -1,
          parentId: null,
          operator: PlanOperator.NestedLoopJoin,
          scanType: null,
          tableName: null,
          indexName: null,
          detail: 'NESTED LOOP JOIN',
          children: [root, node],
        }
        root = joinRoot
      }
    } else {
      const parent = nodeMap.get(node.parentId)
      parent?.children.push(node)
    }
  }

  // Detect implicit nested loop joins (parent with multiple scan children)
  if (root) {
    injectJoinNodes(root)
  }

  return root
}

function injectJoinNodes(node: PlanNode) {
  const scanChildren = node.children.filter(
    (c) =>
      c.operator === PlanOperator.SeqScan ||
      c.operator === PlanOperator.IndexScan ||
      c.operator === PlanOperator.CoveringIndexScan,
  )

  if (scanChildren.length >= 2 && node.operator !== PlanOperator.NestedLoopJoin) {
    // Wrap scan children in a join node
    const joinNode: PlanNode = {
      id: -2 - node.id,
      parentId: node.id,
      operator: PlanOperator.NestedLoopJoin,
      scanType: null,
      tableName: null,
      indexName: null,
      detail: 'NESTED LOOP JOIN',
      children: scanChildren,
    }
    node.children = [
      ...node.children.filter((c) => !scanChildren.includes(c)),
      joinNode,
    ]
  }

  for (const child of node.children) {
    injectJoinNodes(child)
  }
}
