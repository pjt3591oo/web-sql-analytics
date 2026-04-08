export interface QueryResult {
  columns: string[]
  values: (string | number | null | Uint8Array)[][]
  rowCount: number
  executionTimeMs: number
}

export interface ExplainRow {
  id: number
  parent: number
  notused: number
  detail: string
}

export interface ExplainOpcode {
  addr: number
  opcode: string
  p1: number
  p2: number
  p3: number
  p4: string
  p5: string
  comment: string
}

export interface TableInfo {
  name: string
  columns: ColumnInfo[]
  indexes: IndexInfo[]
  rowCount: number
}

export interface ColumnInfo {
  cid: number
  name: string
  type: string
  notnull: boolean
  dflt_value: string | null
  pk: boolean
}

export interface IndexInfo {
  name: string
  unique: boolean
  columns: string[]
}
