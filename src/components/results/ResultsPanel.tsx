import { useSqlStore } from '../../store/sqlStore'
import { ResultsTable } from './ResultsTable'

export function ResultsPanel() {
  const { results, error } = useSqlStore()

  if (error) {
    return (
      <div className="p-4">
        <div className="bg-error/10 border border-error/30 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-error text-lg">!</span>
            <div>
              <p className="text-sm font-medium text-error">Query Error</p>
              <p className="text-sm text-text-secondary mt-1 font-mono">{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <div className="text-center">
          <p className="text-4xl mb-2">&#x1F4DD;</p>
          <p className="text-sm">Run a query to see results</p>
          <p className="text-xs mt-1">Press Run or Ctrl+Enter</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-1.5 bg-bg-secondary border-b border-border text-xs text-text-muted shrink-0">
        <span>
          {results.rowCount} row{results.rowCount !== 1 ? 's' : ''}
        </span>
        <span>{results.executionTimeMs.toFixed(2)}ms</span>
        <span>{results.columns.length} columns</span>
      </div>
      <div className="flex-1 overflow-auto">
        <ResultsTable columns={results.columns} values={results.values} />
      </div>
    </div>
  )
}
