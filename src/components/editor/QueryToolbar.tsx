import { useSqlEngine } from '../../hooks/useSqlEngine'
import { useSqlStore } from '../../store/sqlStore'
import { useUiStore } from '../../store/uiStore'
import { parseExplainPlan } from '../../lib/planParser'
import { SampleQueryPicker } from './SampleQueryPicker'

function getCleanQuery(query: string): string {
  return query
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .trim()
}

export function QueryToolbar() {
  const { executeQuery, explainQuery, refreshTables, setPlan } = useSqlEngine()
  const { query } = useSqlStore()
  const { setActiveTab } = useUiStore()

  const runAll = (switchTo?: 'results' | 'plan' | 'comparison') => {
    if (!query.trim()) return
    const cleanQuery = getCleanQuery(query)
    if (!cleanQuery) return

    // Always run query + explain together
    executeQuery(cleanQuery)
    refreshTables()

    const rows = explainQuery(cleanQuery)
    if (rows) {
      const planTree = parseExplainPlan(rows)
      setPlan(planTree)
    }

    // Bump comparison revision so ComparisonPanel re-analyzes
    useSqlStore.getState().bumpComparisonRevision()

    if (switchTo) setActiveTab(switchTo)
  }

  const handleRun = () => runAll('results')
  const handleExplain = () => runAll('plan')
  const handleCompare = () => runAll('comparison')

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-secondary border-b border-border shrink-0">
      <button
        onClick={handleRun}
        className="flex items-center gap-1.5 px-3 py-1 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded transition-colors"
        title="Run Query (Ctrl+Enter)"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path d="M3 2l8 5-8 5V2z" />
        </svg>
        Run
      </button>
      <button
        onClick={handleExplain}
        className="flex items-center gap-1.5 px-3 py-1 bg-bg-tertiary hover:bg-border text-text-primary text-sm font-medium rounded transition-colors"
        title="Explain Query Plan"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M7 1v4M7 9v4M1 7h4M9 7h4" />
        </svg>
        Explain
      </button>
      <button
        onClick={handleCompare}
        className="flex items-center gap-1.5 px-3 py-1 bg-bg-tertiary hover:bg-border text-text-primary text-sm font-medium rounded transition-colors"
        title="Compare Index vs Full Scan"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M7 1v12M2 4h3M9 4h3M2 7h3M9 7h3M2 10h3M9 10h3" />
        </svg>
        Compare
      </button>
      <div className="flex-1" />
      <SampleQueryPicker />
    </div>
  )
}
