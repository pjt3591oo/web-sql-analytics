export enum ScanType {
  SCAN = 'SCAN',
  SEARCH = 'SEARCH',
  COVERING = 'COVERING',
}

export enum PlanOperator {
  SeqScan = 'SeqScan',
  IndexScan = 'IndexScan',
  CoveringIndexScan = 'CoveringIndexScan',
  NestedLoopJoin = 'NestedLoopJoin',
  TempBTreeSort = 'TempBTreeSort',
  TempBTreeGroupBy = 'TempBTreeGroupBy',
  TempBTreeDistinct = 'TempBTreeDistinct',
  Materialize = 'Materialize',
  Compound = 'Compound',
  ScalarSubquery = 'ScalarSubquery',
  CorrelatedSubquery = 'CorrelatedSubquery',
}

export interface PlanNode {
  id: number
  parentId: number | null
  operator: PlanOperator
  scanType: ScanType | null
  tableName: string | null
  indexName: string | null
  detail: string
  children: PlanNode[]
}
