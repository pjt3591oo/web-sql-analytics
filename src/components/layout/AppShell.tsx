import { useUiStore } from '../../store/uiStore'
import { useSqlStore } from '../../store/sqlStore'
import { SchemaPanel } from '../schema/SchemaPanel'
import { SqlEditor } from '../editor/SqlEditor'
import { QueryToolbar } from '../editor/QueryToolbar'
import { TabBar } from './TabBar'
import { ResultsPanel } from '../results/ResultsPanel'
import { PlanTreeView } from '../plan/PlanTreeView'
import { BTreeDiagram } from '../btree/BTreeDiagram'
import { ComparisonPanel } from '../comparison/ComparisonPanel'

export function AppShell() {
  const { activeTab, sidebarOpen, toggleSidebar } = useUiStore()
  const { tables } = useSqlStore()

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-2 border-b border-border bg-bg-secondary shrink-0">
        <button
          onClick={toggleSidebar}
          className="text-text-secondary hover:text-text-primary p-1"
          title="Toggle Schema Panel"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="4" width="16" height="2" rx="1" fill="currentColor" />
            <rect x="2" y="9" width="16" height="2" rx="1" fill="currentColor" />
            <rect x="2" y="14" width="16" height="2" rx="1" fill="currentColor" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold tracking-tight">
          <span className="text-accent">SQL</span> Playground
        </h1>
        <span className="text-xs text-text-muted bg-bg-tertiary px-2 py-0.5 rounded">
          SQLite (WASM)
        </span>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 border-r border-border bg-bg-secondary overflow-y-auto shrink-0">
            <SchemaPanel />
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Editor */}
          <div className="h-[240px] flex flex-col border-b border-border shrink-0">
            <QueryToolbar />
            <div className="flex-1 min-h-0">
              <SqlEditor />
            </div>
          </div>

          {/* Results Area */}
          <div className="flex-1 flex flex-col min-h-0">
            <TabBar />
            <div className="flex-1 min-h-0 overflow-auto">
              {activeTab === 'results' && <ResultsPanel />}
              {activeTab === 'plan' && <PlanTreeView />}
              {activeTab === 'btree' && <BTreeDiagram />}
              {activeTab === 'comparison' && <ComparisonPanel />}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
