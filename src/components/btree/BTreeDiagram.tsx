import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSqlStore } from '../../store/sqlStore'
import { useUiStore } from '../../store/uiStore'
import {
  buildIndexStructure,
  simulateIndexScan,
  simulateSequentialScan,
} from '../../lib/btreeSimulator'
import type { IndexStructure, ScanPath, ScanStep, BTreeNode, TableRow } from '../../types/btree'
import { AnimationControls } from '../animation/AnimationControls'

export function BTreeDiagram() {
  const { db, tables, plan, query } = useSqlStore()
  const { animation, setAnimation, resetAnimation } = useUiStore()

  const [selectedTable, setSelectedTable] = useState<string>('')
  const [selectedIndex, setSelectedIndex] = useState<string>('')
  const [searchValue, setSearchValue] = useState<string>('')
  const [indexStructure, setIndexStructure] = useState<IndexStructure | null>(null)
  const [tableRows, setTableRows] = useState<TableRow[]>([])
  const [scanPath, setScanPath] = useState<ScanPath | null>(null)
  const [scanType, setScanType] = useState<'index' | 'sequential'>('index')

  // Build index structure when selection changes
  useEffect(() => {
    if (!db || !selectedTable || !selectedIndex) {
      setIndexStructure(null)
      return
    }

    const table = tables.find((t) => t.name === selectedTable)
    const index = table?.indexes.find((i) => i.name === selectedIndex)
    if (!table || !index || index.columns.length === 0) return

    try {
      const col = index.columns[0]
      const result = db.exec(
        `SELECT rowid, "${col}" FROM "${selectedTable}" ORDER BY "${col}"`,
      )
      if (result.length === 0) return

      const data = result[0].values.map((row) => ({
        rowid: row[0] as number,
        value: row[1] as number | string,
      }))

      const structure = buildIndexStructure(
        selectedIndex,
        selectedTable,
        index.columns,
        data,
        4,
      )
      setIndexStructure(structure)

      // Also load all rows for seq scan visualization
      const allResult = db.exec(`SELECT rowid, * FROM "${selectedTable}"`)
      if (allResult.length > 0) {
        const cols = allResult[0].columns
        const rows: TableRow[] = allResult[0].values.map((r) => {
          const values: Record<string, unknown> = {}
          cols.forEach((c, i) => {
            values[c] = r[i]
          })
          return {
            rowid: r[0] as number,
            values,
            highlighted: false,
            visited: false,
          }
        })
        setTableRows(rows)
      }
    } catch (e) {
      console.error('Failed to build index structure:', e)
    }
  }, [db, selectedTable, selectedIndex, tables])

  // Auto-select first table/index
  useEffect(() => {
    if (tables.length > 0 && !selectedTable) {
      const t = tables.find((t) => t.indexes.length > 0) || tables[0]
      setSelectedTable(t.name)
      if (t.indexes.length > 0) {
        setSelectedIndex(t.indexes[0].name)
      }
    }
  }, [tables, selectedTable])

  // Auto-select table/index from execution plan and extract search value
  useEffect(() => {
    if (!plan) return
    // Find first scan node with an index
    function findScanNode(node: any): any {
      if (node.indexName && node.indexName !== 'PRIMARY KEY' && node.tableName) return node
      for (const child of node.children || []) {
        const found = findScanNode(child)
        if (found) return found
      }
      return null
    }
    const scanNode = findScanNode(plan)
    if (scanNode) {
      setSelectedTable(scanNode.tableName)
      setSelectedIndex(scanNode.indexName)
      setScanPath(null)
      resetAnimation()

      // Extract search value from query
      const valueMatch = query.match(/WHERE\s+\w+\s*=\s*'([^']+)'/i)
        || query.match(/WHERE\s+\w+\s*=\s*(\d+)/i)
      if (valueMatch) {
        setSearchValue(valueMatch[1])
      }
    }
  }, [plan])

  const handleSearch = useCallback(() => {
    if (!indexStructure || !searchValue) return
    resetAnimation()

    const val = isNaN(Number(searchValue)) ? searchValue : Number(searchValue)

    if (scanType === 'index') {
      const path = simulateIndexScan(indexStructure.root, val)
      setScanPath(path)
      setAnimation({ totalSteps: path.steps.length, mode: 'btree-scan' })
    } else {
      const path = simulateSequentialScan(tableRows, (row) => {
        const col = indexStructure.columns[0]
        return row.values[col] === val
      })
      setScanPath(path)
      setAnimation({ totalSteps: path.steps.length, mode: 'btree-scan' })
    }
  }, [indexStructure, searchValue, scanType, tableRows, resetAnimation, setAnimation])

  const currentStep: ScanStep | null =
    scanPath && animation.currentStep < scanPath.steps.length
      ? scanPath.steps[animation.currentStep]
      : null

  // Auto-play animation
  useEffect(() => {
    if (!animation.isPlaying || !scanPath) return
    if (animation.currentStep >= scanPath.steps.length) {
      setAnimation({ isPlaying: false })
      return
    }
    const timer = setTimeout(() => {
      setAnimation({ currentStep: animation.currentStep + 1 })
    }, 800 / animation.speed)
    return () => clearTimeout(timer)
  }, [animation.isPlaying, animation.currentStep, animation.speed, scanPath, setAnimation])

  if (tables.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <p className="text-sm">No tables available</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-2 bg-bg-secondary border-b border-border shrink-0">
        <select
          value={selectedTable}
          onChange={(e) => {
            setSelectedTable(e.target.value)
            setSelectedIndex('')
            setScanPath(null)
            resetAnimation()
          }}
          className="bg-bg-tertiary text-text-primary text-sm rounded px-2 py-1 border border-border"
        >
          <option value="">Select Table</option>
          {tables.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={selectedIndex}
          onChange={(e) => {
            setSelectedIndex(e.target.value)
            setScanPath(null)
            resetAnimation()
          }}
          className="bg-bg-tertiary text-text-primary text-sm rounded px-2 py-1 border border-border"
        >
          <option value="">Select Index</option>
          {tables
            .find((t) => t.name === selectedTable)
            ?.indexes.map((idx) => (
              <option key={idx.name} value={idx.name}>
                {idx.name} ({idx.columns.join(', ')})
              </option>
            ))}
        </select>

        <div className="flex items-center gap-1">
          <label className="flex items-center gap-1 text-xs cursor-pointer">
            <input
              type="radio"
              name="scanType"
              checked={scanType === 'index'}
              onChange={() => setScanType('index')}
              className="accent-index-scan"
            />
            <span className="text-index-scan">Index Scan</span>
          </label>
          <label className="flex items-center gap-1 text-xs cursor-pointer ml-2">
            <input
              type="radio"
              name="scanType"
              checked={scanType === 'sequential'}
              onChange={() => setScanType('sequential')}
              className="accent-seq-scan"
            />
            <span className="text-seq-scan">Seq Scan</span>
          </label>
        </div>

        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search value..."
          className="bg-bg-tertiary text-text-primary text-sm rounded px-2 py-1 border border-border w-32"
        />
        <button
          onClick={handleSearch}
          className="px-3 py-1 bg-accent hover:bg-accent-hover text-white text-sm rounded transition-colors"
        >
          Search
        </button>
      </div>

      {/* Animation controls */}
      {scanPath && (
        <AnimationControls
          scanPath={scanPath}
          currentStep={currentStep}
        />
      )}

      {/* Visualization area */}
      <div className="flex-1 overflow-auto p-4">
        {indexStructure && scanType === 'index' ? (
          <div className="flex flex-col items-center">
            <h3 className="text-sm font-medium text-text-secondary mb-4">
              B-Tree Index: {indexStructure.indexName}
            </h3>
            <BTreeNodeView
              node={indexStructure.root}
              highlightedIds={currentStep?.highlightedNodeIds || []}
            />
            {/* Table rows below */}
            <div className="mt-6 w-full">
              <h4 className="text-xs text-text-muted mb-2">Table Rows</h4>
              <div className="flex flex-wrap gap-1">
                {tableRows.slice(0, 30).map((row) => {
                  const isHighlighted =
                    currentStep?.highlightedRowIds.includes(row.rowid) || false
                  return (
                    <motion.div
                      key={row.rowid}
                      className="px-2 py-1 rounded text-xs font-mono border"
                      animate={{
                        backgroundColor: isHighlighted ? '#fbbf24' : '#1e293b',
                        borderColor: isHighlighted ? '#f59e0b' : '#334155',
                        color: isHighlighted ? '#0f172a' : '#94a3b8',
                        scale: isHighlighted ? 1.1 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      {row.rowid}
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : indexStructure && scanType === 'sequential' ? (
          <div>
            <h3 className="text-sm font-medium text-text-secondary mb-4">
              Sequential Scan: {selectedTable}
            </h3>
            <div className="grid grid-cols-10 gap-1.5">
              {tableRows.map((row) => {
                const isHighlighted =
                  currentStep?.highlightedRowIds.includes(row.rowid) || false
                const isVisited =
                  scanPath?.steps
                    .slice(0, animation.currentStep)
                    .some((s) => s.highlightedRowIds.includes(row.rowid)) ||
                  false
                return (
                  <motion.div
                    key={row.rowid}
                    className="flex flex-col items-center p-2 rounded border text-xs font-mono"
                    animate={{
                      backgroundColor: isHighlighted
                        ? '#fbbf24'
                        : isVisited
                          ? '#334155'
                          : '#1e293b',
                      borderColor: isHighlighted
                        ? '#f59e0b'
                        : isVisited
                          ? '#475569'
                          : '#334155',
                      color: isHighlighted ? '#0f172a' : '#94a3b8',
                      scale: isHighlighted ? 1.05 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-[10px] text-text-muted">#{row.rowid}</span>
                    <span className="truncate max-w-full">
                      {String(Object.values(row.values)[1] ?? '')}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-text-muted">
            <div className="text-center">
              <p className="text-4xl mb-2">&#x1F333;</p>
              <p className="text-sm">Select a table and index to visualize B-Tree structure</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function BTreeNodeView({
  node,
  highlightedIds,
  depth = 0,
}: {
  node: BTreeNode
  highlightedIds: number[]
  depth?: number
}) {
  const isHighlighted = highlightedIds.includes(node.id)

  return (
    <div className="flex flex-col items-center">
      <motion.div
        className="flex items-center gap-0.5 border-2 rounded-lg px-1 py-1 mb-2"
        animate={{
          borderColor: isHighlighted ? '#3b82f6' : '#475569',
          backgroundColor: isHighlighted ? 'rgba(59,130,246,0.15)' : '#1e293b',
          scale: isHighlighted ? 1.05 : 1,
          boxShadow: isHighlighted
            ? '0 0 15px rgba(59,130,246,0.4)'
            : '0 0 0 rgba(0,0,0,0)',
        }}
        transition={{ duration: 0.3 }}
      >
        {node.keys.map((key, i) => (
          <div
            key={i}
            className="px-2 py-1 text-xs font-mono text-text-primary bg-bg-tertiary rounded min-w-[32px] text-center"
          >
            {String(key.value)}
          </div>
        ))}
        {node.keys.length === 0 && (
          <div className="px-2 py-1 text-xs text-text-muted italic">empty</div>
        )}
      </motion.div>

      {node.children.length > 0 && (
        <div className="flex gap-4 relative">
          {/* Connecting lines */}
          <svg
            className="absolute top-0 left-0 w-full overflow-visible pointer-events-none"
            style={{ height: 20, transform: 'translateY(-20px)' }}
          >
            {node.children.map((_, i) => {
              const total = node.children.length
              const spacing = 100 / total
              const x = spacing * i + spacing / 2
              return (
                <line
                  key={i}
                  x1="50%"
                  y1="0"
                  x2={`${x}%`}
                  y2="20"
                  stroke={
                    highlightedIds.includes(node.children[i].id)
                      ? '#3b82f6'
                      : '#475569'
                  }
                  strokeWidth="2"
                />
              )
            })}
          </svg>

          {node.children.map((child) => (
            <BTreeNodeView
              key={child.id}
              node={child}
              highlightedIds={highlightedIds}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
