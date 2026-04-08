import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useSqlStore } from '../../store/sqlStore'
import { useSqlEngine } from '../../hooks/useSqlEngine'
import { parseExplainPlan } from '../../lib/planParser'
import {
  buildBTree,
  simulateIndexScan,
  simulateSequentialScan,
} from '../../lib/btreeSimulator'
import type { PlanNode } from '../../types/plan'
import type { ScanPath, TableRow } from '../../types/btree'
import { OPERATOR_CONFIG } from '../../constants/operators'

export function ComparisonPanel() {
  const { db, tables, query, comparisonRevision } = useSqlStore()
  const { explainQuery } = useSqlEngine()

  const [withIndexPlan, setWithIndexPlan] = useState<PlanNode | null>(null)
  const [withoutIndexPlan, setWithoutIndexPlan] = useState<PlanNode | null>(null)
  const [indexScanPath, setIndexScanPath] = useState<ScanPath | null>(null)
  const [seqScanPath, setSeqScanPath] = useState<ScanPath | null>(null)
  const [comparisonDone, setComparisonDone] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  const runComparison = useCallback(() => {
    if (!db || !query.trim()) return

    setAnalyzing(true)
    const cleanQuery = query
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
    if (!cleanQuery) return

    try {
      // Get plan with indexes
      const withRows = explainQuery(cleanQuery)
      const withPlan = withRows ? parseExplainPlan(withRows) : null
      setWithIndexPlan(withPlan)

      // Find which indexes are used
      const usedIndexes: { name: string; table: string }[] = []
      function findIndexes(node: PlanNode) {
        if (node.indexName && node.indexName !== 'PRIMARY KEY' && node.tableName) {
          usedIndexes.push({ name: node.indexName, table: node.tableName })
        }
        node.children.forEach(findIndexes)
      }
      if (withPlan) findIndexes(withPlan)

      // Temporarily drop indexes, explain, then recreate
      if (usedIndexes.length > 0) {
        const indexDefs: string[] = []
        for (const idx of usedIndexes) {
          const createResult = db.exec(
            `SELECT sql FROM sqlite_master WHERE type='index' AND name='${idx.name}'`,
          )
          if (createResult.length > 0 && createResult[0].values[0][0]) {
            indexDefs.push(createResult[0].values[0][0] as string)
          }
          db.exec(`DROP INDEX IF EXISTS "${idx.name}"`)
        }

        const withoutRows = explainQuery(cleanQuery)
        const withoutPlan = withoutRows ? parseExplainPlan(withoutRows) : null
        setWithoutIndexPlan(withoutPlan)

        // Recreate indexes
        for (const def of indexDefs) {
          db.exec(def)
        }

        // Simulate scan paths for first table found
        if (withPlan) {
          const firstTable = usedIndexes[0]?.table
          const table = tables.find((t) => t.name === firstTable)
          const index = table?.indexes.find(
            (i) => i.name === usedIndexes[0]?.name,
          )

          if (table && index && index.columns.length > 0) {
            const col = index.columns[0]
            const dataResult = db.exec(
              `SELECT rowid, "${col}" FROM "${firstTable}" ORDER BY "${col}"`,
            )
            if (dataResult.length > 0) {
              const data = dataResult[0].values.map((r) => ({
                rowid: r[0] as number,
                value: r[1] as number | string,
              }))
              const root = buildBTree(data, 4)

              // Extract search value from query (simple heuristic)
              const valueMatch = cleanQuery.match(
                /WHERE\s+\w+\s*=\s*'?(\w+)'?/i,
              )
              if (valueMatch) {
                const searchVal = isNaN(Number(valueMatch[1]))
                  ? valueMatch[1]
                  : Number(valueMatch[1])

                const idxPath = simulateIndexScan(root, searchVal)
                setIndexScanPath(idxPath)

                const allResult = db.exec(
                  `SELECT rowid, * FROM "${firstTable}"`,
                )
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
                  const seqPath = simulateSequentialScan(rows, (row) => {
                    return row.values[col] === searchVal
                  })
                  setSeqScanPath(seqPath)
                }
              }
            }
          }
        }
      } else {
        setWithoutIndexPlan(withPlan)
      }

      setComparisonDone(true)
    } catch (e) {
      console.error('Comparison failed:', e)
    } finally {
      setAnalyzing(false)
    }
  }, [db, query, tables, explainQuery])

  // Re-run comparison when revision bumps (triggered by Run/Explain/Compare buttons)
  useEffect(() => {
    if (comparisonRevision > 0 && query.trim()) {
      setComparisonDone(false)
      runComparison()
    }
  }, [comparisonRevision])

  // Auto-run on first mount if query exists
  useEffect(() => {
    if (query.trim() && !comparisonDone) {
      runComparison()
    }
  }, [query, comparisonDone, runComparison])

  if (!query.trim()) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <div className="text-center">
          <p className="text-4xl mb-2">&#x2696;</p>
          <p className="text-sm">
            Write a query and click "Compare" to see index vs full scan
          </p>
        </div>
      </div>
    )
  }

  if (analyzing) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Index Scan vs Full Scan Comparison</h2>
        <button
          onClick={() => {
            setComparisonDone(false)
            runComparison()
          }}
          className="px-3 py-1 bg-accent hover:bg-accent-hover text-white text-sm rounded"
        >
          Re-analyze
        </button>
      </div>

      {/* Side-by-side plans */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <PlanCard
          title="With Index"
          plan={withIndexPlan}
          color="text-index-scan"
          borderColor="border-index-scan"
        />
        <PlanCard
          title="Without Index (Full Scan)"
          plan={withoutIndexPlan}
          color="text-seq-scan"
          borderColor="border-seq-scan"
        />
      </div>

      {/* Scan path comparison */}
      {indexScanPath && seqScanPath && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-bg-secondary rounded-lg border border-border p-4">
            <h3 className="text-sm font-medium text-index-scan mb-3">
              Index Scan Path
            </h3>
            <div className="space-y-2">
              {indexScanPath.steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-xs"
                >
                  <span className="shrink-0 w-5 h-5 rounded-full bg-index-scan/20 text-index-scan flex items-center justify-center font-mono">
                    {i + 1}
                  </span>
                  <span className="text-text-secondary">{step.description}</span>
                </motion.div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border text-xs text-text-muted">
              <span className="text-index-scan font-medium">
                {indexScanPath.totalNodesVisited} nodes visited,{' '}
                {indexScanPath.totalRowsExamined} rows examined
              </span>
            </div>
          </div>

          <div className="bg-bg-secondary rounded-lg border border-border p-4">
            <h3 className="text-sm font-medium text-seq-scan mb-3">
              Sequential Scan Path
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {seqScanPath.steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-2 text-xs"
                >
                  <span className="shrink-0 w-5 h-5 rounded-full bg-seq-scan/20 text-seq-scan flex items-center justify-center font-mono">
                    {i + 1}
                  </span>
                  <span className="text-text-secondary">{step.description}</span>
                </motion.div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border text-xs text-text-muted">
              <span className="text-seq-scan font-medium">
                {seqScanPath.totalNodesVisited} nodes visited,{' '}
                {seqScanPath.totalRowsExamined} rows examined
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {indexScanPath && seqScanPath && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-4 bg-bg-secondary rounded-lg border border-accent/30 p-4"
        >
          <h3 className="text-sm font-medium text-accent mb-2">Analysis</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-index-scan">
                {indexScanPath.steps.length}
              </p>
              <p className="text-xs text-text-muted">Index Steps</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-seq-scan">
                {seqScanPath.steps.length}
              </p>
              <p className="text-xs text-text-muted">Seq Scan Steps</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-warning">
                {seqScanPath.steps.length > 0
                  ? `${((1 - indexScanPath.steps.length / seqScanPath.steps.length) * 100).toFixed(0)}%`
                  : 'N/A'}
              </p>
              <p className="text-xs text-text-muted">Fewer Steps</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function PlanCard({
  title,
  plan,
  color,
  borderColor,
}: {
  title: string
  plan: PlanNode | null
  color: string
  borderColor: string
}) {
  if (!plan) {
    return (
      <div className="bg-bg-secondary rounded-lg border border-border p-4">
        <h3 className={`text-sm font-medium ${color} mb-2`}>{title}</h3>
        <p className="text-xs text-text-muted">No plan available</p>
      </div>
    )
  }

  function renderNode(node: PlanNode, depth: number = 0): React.JSX.Element {
    const config = OPERATOR_CONFIG[node.operator]
    return (
      <div key={node.id} style={{ marginLeft: depth * 16 }}>
        <div className="flex items-center gap-2 py-1">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: config.color }}
          />
          <span className="text-xs font-medium" style={{ color: config.color }}>
            {config.label}
          </span>
          {node.tableName && (
            <span className="text-xs text-text-muted">{node.tableName}</span>
          )}
          {node.indexName && (
            <span className="text-xs text-index-scan">({node.indexName})</span>
          )}
        </div>
        {node.children.map((child) => renderNode(child, depth + 1))}
      </div>
    )
  }

  return (
    <div className={`bg-bg-secondary rounded-lg border ${borderColor} p-4`}>
      <h3 className={`text-sm font-medium ${color} mb-2`}>{title}</h3>
      {renderNode(plan)}
    </div>
  )
}
